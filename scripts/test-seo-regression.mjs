import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { baselinePath, snapshot } from './seo-baseline.mjs';
import { extractPages, origin, readSiteFiles, schemaNodes, schemaType, validateArticles, validateSite } from './lib/site-audit.mjs';

function publishedArticles(dir) {
  return fs.readdirSync(dir).filter(file => file.endsWith('.json')).sort().flatMap(file => {
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    return data.published === true ? [{ slug: file.slice(0, -5), data }] : [];
  });
}

function itemRoute(entry) {
  const url = entry?.item?.url ?? entry?.item?.['@id'] ?? entry?.item ?? entry?.url;
  if (typeof url !== 'string') return null;
  try {
    const resolved = new URL(url, origin);
    return resolved.origin === origin ? resolved.pathname : null;
  } catch {
    return null;
  }
}

function tally(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

// CMS entries have their own editorial checks. Keep the surrounding list structure
// and the full static entries available for exact comparison.
function blogSchema(schema, cmsRoutes) {
  const counts = [];
  const stripped = structuredClone(schema);
  for (const node of schemaNodes(stripped)) {
    if (!schemaType(node, 'ItemList') || !Array.isArray(node.itemListElement)) continue;
    const cmsItems = node.itemListElement.filter(item => cmsRoutes.has(itemRoute(item)));
    counts.push(tally(cmsItems.map(itemRoute)));
    const sequential = node.itemListElement.every((item, index) => item?.position === index + 1);
    node.itemListElement = node.itemListElement.filter(item => !cmsRoutes.has(itemRoute(item)));
    if (sequential) node.itemListElement = node.itemListElement.map((item, index) => ({ ...item, position: index + 1 }));
    if (node.numberOfItems === node.itemListElement.length + cmsItems.length) {
      node.numberOfItems = node.itemListElement.length;
    }
  }
  return { stripped, counts };
}

function short(value) {
  const json = JSON.stringify(value) ?? 'ausente';
  return json.length > 220 ? json.slice(0, 217) + '…' : json;
}

function run() {
  const args = process.argv.slice(2);
  const articleArgs = args.filter(arg => arg.startsWith('--articles='));
  const positional = args.filter(arg => !arg.startsWith('--articles='));
  if (articleArgs.length > 1 || positional.length > 1 || positional.some(arg => arg.startsWith('--'))) {
    throw new Error('Uso: node scripts/test-seo-regression.mjs [dist] [--articles=content/artigos]');
  }
  const dist = positional[0] ?? 'dist';
  const articles = publishedArticles(articleArgs[0]?.slice('--articles='.length) ?? 'content/artigos');
  const cmsRoutes = new Set(articles.map(({ slug }) => '/blog/' + slug + '/'));
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  const newBlogRoutes = new Set([...cmsRoutes].filter(route => !Object.hasOwn(baseline.pages, route)));
  const pages = extractPages(dist, { newBlogRoutes });
  const siteFiles = readSiteFiles(dist);
  const current = snapshot(pages, siteFiles);
  const differences = [];
  const used = [];
  const approvals = new Map();
  for (const approval of baseline.approvedChanges) {
    const { page, field, expected, reason } = approval;
    const key = JSON.stringify([page, field]);
    if (typeof page !== 'string' || typeof field !== 'string' || !Object.hasOwn(approval, 'expected') ||
        typeof reason !== 'string' || !reason.trim() || approvals.has(key)) {
      throw new Error('Aprovação inválida ou duplicada: ' + key);
    }
    approvals.set(key, { expected, reason });
  }

  let checks = 0;
  function compare(page, field, before, after) {
    checks++;
    if (isDeepStrictEqual(before, after)) return;
    const approval = approvals.get(JSON.stringify([page, field]));
    if (approval && isDeepStrictEqual(approval.expected, after)) {
      used.push(page + ' ' + field + ' (' + approval.reason + ')');
    } else {
      const missing = Array.isArray(before) && Array.isArray(after)
        ? before.filter((value, index) => before.slice(0, index + 1).filter(item => isDeepStrictEqual(item, value)).length >
          after.filter(item => isDeepStrictEqual(item, value)).length)
        : [];
      const detail = missing.length ? ' Itens removidos: ' + missing.map(short).join(', ') : '';
      differences.push(page + ' ' + field + ': esperado ' + short(before) + ', encontrado ' + short(after) + '.' + detail);
    }
  }

  for (const route of new Set([...Object.keys(baseline.pages), ...Object.keys(current.pages), ...cmsRoutes])) {
    const before = baseline.pages[route];
    const after = current.pages[route];
    compare(route, 'exists', true, Boolean(after) && (Boolean(before) || cmsRoutes.has(route)));
    if (!before || !after || cmsRoutes.has(route)) continue;
    if (route !== '/blog/') {
      for (const field of Object.keys(before)) compare(route, field, before[field], after[field]);
      continue;
    }
    for (const field of ['title', 'description', 'robots', 'canonical', 'h1', 'og', 'twitter', 'waLinks']) {
      compare(route, field, before[field], after[field]);
    }
    for (const field of ['mainText', 'headings', 'internalLinks', 'externalLinks']) {
      compare(route, 'blogOutsideCards.' + field, before.blogOutsideCards[field], after.blogOutsideCards[field]);
    }
    compare(route, 'cards', before.cards.filter(card => !cmsRoutes.has(card.route)),
      after.cards.filter(card => !cmsRoutes.has(card.route)));

    for (const cmsRoute of cmsRoutes) {
      const oldCards = before.cards.filter(card => card.route === cmsRoute);
      const newCards = after.cards.filter(card => card.route === cmsRoute);
      const minimum = Math.max(oldCards.length, 1);
      compare(route, 'cards:' + cmsRoute, minimum, newCards.length < minimum ? newCards.length : minimum);
      const oldLinks = tally(oldCards.flatMap(card => card.internalLinks.map(link => link.href)));
      const newLinks = tally(newCards.flatMap(card => card.internalLinks.map(link => link.href)));
      for (const [href, count] of oldLinks) {
        compare(route, 'cardLinks:' + cmsRoute + ':' + href, count, Math.min(count, newLinks.get(href) ?? 0));
      }
    }

    const oldSchema = blogSchema(before.jsonLd, cmsRoutes);
    const newSchema = blogSchema(after.jsonLd, cmsRoutes);
    compare(route, 'jsonLd', oldSchema.stripped, newSchema.stripped);
    for (const cmsRoute of cmsRoutes) {
      const count = oldSchema.counts.reduce((sum, list) => sum + (list.get(cmsRoute) ?? 0), 0);
      const minimum = count;
      const actual = newSchema.counts.reduce((sum, list) => sum + (list.get(cmsRoute) ?? 0), 0);
      compare(route, 'itemList:' + cmsRoute, minimum, Math.min(minimum, actual));
    }
  }

  const oldSitemap = new Set(baseline.sitemap);
  const comparableSitemap = current.sitemap.filter(url => oldSitemap.has(url) ||
    ![...cmsRoutes].some(route => url === origin + route));
  compare('/sitemap.xml', 'urls', baseline.sitemap, comparableSitemap);
  for (const [url, count] of tally(current.sitemap)) {
    if (count > 1 && !oldSitemap.has(url)) compare('/sitemap.xml', 'occurrences:' + url, 1, count);
  }
  compare('/robots.txt', 'content', baseline.robots, current.robots);
  for (const page of pages.filter(item => item.url !== '/404.html')) {
    compare(page.url, 'invalidJsonLd', [], page.invalidJsonLd);
  }
  const audit = validateSite(dist, { cmsArticles: articles }).errors;
  differences.push(...new Set([...validateArticles(pages, siteFiles.entries, articles), ...audit]));
  // Nos artigos do CMS o texto pode mudar, mas estes campos vêm do gerador.
  for (const route of cmsRoutes) {
    if (!baseline.pages[route] || !current.pages[route]) continue;
    for (const field of ['robots', 'canonical', 'twitter']) compare(route, field, baseline.pages[route][field], current.pages[route][field]);
  }

  console.log(Object.keys(current.pages).length + ' páginas no build, ' + Object.keys(baseline.pages).length +
    ' na baseline, ' + checks + ' verificações de campos e ' + articles.length + ' artigos conferidos com o CMS.');
  console.log(differences.length + ' diferença(s), ' + used.length + ' aprovação(ões) aplicada(s).');
  for (const approval of used) console.log('Aprovado: ' + approval);
  for (const difference of differences) console.error('- ' + difference);
  if (differences.length) process.exitCode = 1;
}

try {
  run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import fs from 'node:fs';
import path from 'node:path';
import { dimensions } from './imagens.mjs';

export const origin = 'https://narcisomaterial.com.br';
const phone = '5527999259494';
const whatsapp = 'https://wa.me/' + phone;
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const own = (object, key) => Object.hasOwn(object, key);
const entities = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0',
  ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘',
  ldquo: '“', rdquo: '”', copy: '©', reg: '®', trade: '™', middot: '·',
  bull: '•', rarr: '→', laquo: '«', raquo: '»', deg: '°', sup2: '²', sup3: '³',
  ordm: 'º', ordf: 'ª', times: '×', divide: '÷', plusmn: '±', minus: '−',
  frac12: '½', frac14: '¼', frac34: '¾', euro: '€', pound: '£', cent: '¢',
  ensp: '\u2002', emsp: '\u2003', thinsp: '\u2009', shy: '\u00ad',
};
for (const [suffix, mark, letters] of [
  ['acute', '\u0301', 'aeiouy'], ['grave', '\u0300', 'aeiou'],
  ['circ', '\u0302', 'aeiou'], ['tilde', '\u0303', 'ano'],
  ['uml', '\u0308', 'aeiouy'], ['cedil', '\u0327', 'c'],
]) {
  for (const letter of letters + letters.toUpperCase()) {
    entities[letter + suffix] = (letter + mark).normalize('NFC');
  }
}

function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][\da-z]*);/gi, (match, entity) => {
    if (entity[0] !== '#') return own(entities, entity) ? entities[entity] : match;
    const code = /^#x/i.test(entity) ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
      ? String.fromCodePoint(code) : '\ufffd';
  });
}

const space = text => typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const blocks = new Set('address article aside blockquote br dd div dl dt figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section table td th tr ul'.split(' '));
const hidden = new Set(['script', 'style', 'template', 'svg']);

function parse(html) {
  const root = { tag: '', attrs: {}, children: [] };
  const stack = [root];
  const tokens = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/?[a-z][\w:-]*(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>|[^<]+|</gi;
  let match;
  while ((match = tokens.exec(html))) {
    const token = match[0];
    const parent = stack.at(-1);
    if (token.startsWith('<!')) continue;
    const tagMatch = /^<(\/?)([a-z][\w:-]*)(?=[\s/>])/i.exec(token);
    if (!tagMatch || !token.endsWith('>')) {
      parent.children.push(decode(token));
      continue;
    }
    const tag = tagMatch[2].toLowerCase();
    if (tagMatch[1]) {
      let index = stack.length - 1;
      while (index > 0 && stack[index].tag !== tag) index--;
      if (index > 0) stack.length = index;
      continue;
    }
    const attrs = Object.create(null);
    const attribute = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g;
    for (const [, key, double, single, bare] of token.slice(tagMatch[0].length, -1).matchAll(attribute)) {
      const name = key.toLowerCase();
      if (!own(attrs, name)) attrs[name] = decode(double ?? single ?? bare ?? '');
    }
    const node = { tag, attrs, children: [] };
    parent.children.push(node);
    if (['script', 'style', 'textarea', 'title'].includes(tag)) {
      const end = new RegExp('</' + tag + '\\s*>', 'ig');
      end.lastIndex = match.index + token.length;
      const close = end.exec(html);
      const raw = html.slice(match.index + token.length, close?.index);
      node.children.push(tag === 'title' || tag === 'textarea' ? decode(raw) : raw);
      tokens.lastIndex = close ? end.lastIndex : html.length;
    } else if (!voidTags.has(tag) && !(token.endsWith('/>') && (tag === 'svg' || stack.some(item => item.tag === 'svg')))) {
      stack.push(node);
    }
  }
  return root;
}

function* elements(node, omit = new Set()) {
  for (const child of node.children) {
    if (typeof child === 'string' || omit.has(child)) continue;
    yield child;
    // O conteúdo de <template> é inerte: não aparece, não tem links nem dados estruturados até um script usá-lo.
    if (child.tag !== 'template') yield* elements(child, omit);
  }
}

function visible(node, omit = new Set()) {
  if (typeof node === 'string') return node;
  if (hidden.has(node.tag) || omit.has(node)) return '';
  const body = node.children.map(child => visible(child, omit)).join('');
  return blocks.has(node.tag) ? ' ' + body + ' ' : body;
}

function resolve(value, route) {
  try { return new URL(value, origin + route); } catch { return null; }
}

function isWhatsApp(url) {
  return url?.hostname === 'wa.me';
}

function links(nodes, route) {
  const internalLinks = [];
  const externalLinks = [];
  for (const node of nodes) {
    if (!['a', 'area'].includes(node.tag) || !own(node.attrs, 'href')) continue;
    const link = { href: node.attrs.href, text: space(visible(node)) };
    const url = resolve(link.href, route);
    if (url?.origin === origin || !url) internalLinks.push(link);
    else externalLinks.push(link);
  }
  return { internalLinks, externalLinks };
}

const headingList = nodes => nodes.filter(node => /^h[1-6]$/.test(node.tag))
  .map(node => ({ level: Number(node.tag[1]), text: space(visible(node)) }));

function pageFromHtml(html, url, newBlogRoutes) {
  const root = parse(html);
  const nodes = [...elements(root)];
  const metas = nodes.filter(node => node.tag === 'meta').map(node => ({
    key: (node.attrs.property ?? node.attrs.name ?? '').toLowerCase(),
    content: node.attrs.content ?? '',
  }));
  const meta = key => metas.find(item => item.key === key)?.content ?? '';
  const social = prefix => metas.filter(item => item.key.startsWith(prefix));
  const headings = headingList(nodes);
  const main = nodes.find(node => node.tag === 'main');
  const jsonLd = [];
  const invalidJsonLd = [];
  for (const node of nodes.filter(node => node.tag === 'script' && node.attrs.type?.trim().toLowerCase() === 'application/ld+json')) {
    try {
      const value = JSON.parse(node.children.join(''));
      if (!value || typeof value !== 'object') throw new Error('JSON-LD deve ser objeto ou array');
      jsonLd.push(value);
    } catch {
      invalidJsonLd.push(jsonLd.length + invalidJsonLd.length + 1);
    }
  }
  const ids = new Set();
  const anchors = new Set();
  const duplicates = new Set();
  const forms = [];
  const formActionOverrides = [];
  const assets = [];
  const images = [];
  for (const { tag, attrs } of nodes) {
    if (attrs.id) {
      if (ids.has(attrs.id)) duplicates.add(attrs.id);
      ids.add(attrs.id);
      anchors.add(attrs.id);
    }
    if (tag === 'a' && attrs.name) anchors.add(attrs.name);
    if (tag === 'img') images.push({
      src: attrs.src ?? '', srcset: attrs.srcset ?? '', alt: attrs.alt ?? null,
      width: attrs.width ?? null, height: attrs.height ?? null,
    });
    if (tag === 'script' && own(attrs, 'src')) assets.push(attrs.src);
    if (tag === 'img' && own(attrs, 'src')) assets.push(attrs.src);
    if (['img', 'source'].includes(tag)) assets.push(...srcsetUrls(attrs.srcset));
    if (tag === 'link' && attrs.rel?.toLowerCase().split(/\s+/).some(rel => ['stylesheet', 'preload', 'modulepreload', 'icon', 'apple-touch-icon'].includes(rel))) {
      assets.push(attrs.href ?? '', ...srcsetUrls(attrs.imagesrcset));
    }
    if (tag === 'form') forms.push({
      id: attrs.id ?? '', action: attrs.action ?? '', method: (attrs.method || 'get').toLowerCase(),
      dataCalc: attrs['data-calc'] ?? null, fields: [],
    });
    if (['button', 'input'].includes(tag) && own(attrs, 'formaction')) formActionOverrides.push(attrs.formaction);
  }
  const formNodes = nodes.filter(node => node.tag === 'form');
  const fieldTags = new Set(['button', 'fieldset', 'input', 'object', 'output', 'select', 'textarea']);
  formNodes.forEach((form, index) => {
    const local = new Set(elements(form));
    forms[index].fields = nodes.filter(node => fieldTags.has(node.tag) && own(node.attrs, 'name') &&
      (own(node.attrs, 'form') ? Boolean(form.attrs.id) && node.attrs.form === form.attrs.id : local.has(node)))
      .map(node => node.attrs.name);
  });
  assets.push(...social('og:').filter(item => ['og:image', 'og:image:url', 'og:image:secure_url'].includes(item.key)).map(item => item.content));
  const cardNodes = url === '/blog/' ? nodes.filter(node => node.tag === 'article' &&
    /(?:^|\s)(?:guia|hub-guide-card)(?:\s|$)/.test(node.attrs.class ?? '')) : [];
  const cards = cardNodes.map(node => {
    const descendants = [...elements(node)];
    const cardLinks = links(descendants, url);
    return {
      route: resolve(cardLinks.internalLinks[0]?.href ?? '', url)?.pathname,
      headings: headingList(descendants),
      text: space(visible(node)),
      ...cardLinks,
      dates: descendants.filter(child => child.tag === 'time').map(child => child.attrs.datetime),
    };
  });
  const omitCards = new Set(cardNodes);
  if (url === '/blog/' && newBlogRoutes.size) {
    for (const node of elements(root, omitCards)) {
      if (!['a', 'area'].includes(node.tag) || !own(node.attrs, 'href')) continue;
      const target = resolve(node.attrs.href, url);
      if (target?.origin === origin && newBlogRoutes.has(target.pathname)) omitCards.add(node);
    }
  }
  const outsideCards = [...elements(root, omitCards)];
  const pageLinks = links(nodes, url);
  return {
    url, title: space(visible(nodes.find(node => node.tag === 'title') ?? rootEmpty)),
    description: space(meta('description')),
    robots: metas.filter(item => item.key === 'robots').map(item => item.content).join(', '),
    canonical: nodes.find(node => node.tag === 'link' && node.attrs.rel?.toLowerCase().split(/\s+/).includes('canonical'))?.attrs.href ?? '',
    h1: headings.filter(item => item.level === 1).map(item => item.text), headings,
    og: social('og:'), twitter: social('twitter:'), jsonLd, invalidJsonLd,
    mainText: main ? space(visible(main)) : '',
    ...pageLinks,
    waLinks: pageLinks.externalLinks.filter(link => isWhatsApp(resolve(link.href, url))),
    images, forms, formActionOverrides, duplicateIds: [...duplicates], anchors, assets, cards,
    blogOutsideCards: url === '/blog/' ? {
      mainText: main ? space(visible(main, omitCards)) : '',
      headings: headingList(outsideCards),
      ...links(outsideCards, url),
    } : null,
    noindex: metas.some(item => ['robots', 'googlebot', 'bingbot'].includes(item.key) && /(?:^|[,\s])(?:noindex|none)(?:$|[,\s])/i.test(item.content)),
  };
}

const rootEmpty = { tag: '', children: [] };

function srcsetUrls(value = '') {
  // Commas in URLs (especially data URLs) are distinct from descriptor separators.
  const urls = [];
  let rest = value;
  while ((rest = rest.replace(/^[\s,]+/, ''))) {
    const url = /^\S+/.exec(rest)[0];
    urls.push(url.replace(/,+$/, ''));
    rest = rest.slice(url.length);
    if (!url.endsWith(',')) rest = rest.replace(/^(?:[^,(]|\([^)]*\))*,?/, '');
  }
  return urls;
}

function htmlFiles(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = prefix + entry.name;
    if (entry.isDirectory()) return htmlFiles(path.join(dir, entry.name), file + '/');
    return entry.isFile() && /\.html$/i.test(entry.name) ? [file] : [];
  });
}

export function extractPages(distDir, { newBlogRoutes = new Set() } = {}) {
  return htmlFiles(distDir).sort().map(file => {
    const route = '/' + file.replace(/(^|\/)index\.html$/i, '$1').split('/').map(encodeURIComponent).join('/');
    return pageFromHtml(read(path.join(distDir, file)), route, newBlogRoutes);
  });
}

function readOptional(file) {
  try { return read(file); } catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  }
}

export function readSiteFiles(distDir) {
  const robots = readOptional(path.join(distDir, 'robots.txt'));
  const xml = readOptional(path.join(distDir, 'sitemap.xml')).replace(/<!--[\s\S]*?-->/g, '');
  const entries = [...xml.matchAll(/<url(?:\s[^>]*)?\s*>([\s\S]*?)<\/url\s*>/gi)].map(([, block]) => {
    const locations = [...block.matchAll(/<loc\s*>([\s\S]*?)<\/loc\s*>/gi)];
    const dates = [...block.matchAll(/<lastmod\s*>([\s\S]*?)<\/lastmod\s*>/gi)];
    return {
      url: decode(locations[0]?.[1].trim() ?? ''),
      lastmod: dates[0]?.[1].trim() ?? null,
      malformed: locations.length !== 1 || dates.length > 1 || /<lastmod\s*\/>/i.test(block),
    };
  });
  return { robots, entries, hasSitemap: /<urlset(?:\s|>)[\s\S]*<\/urlset\s*>/i.test(xml) };
}

export function* schemaNodes(value) {
  if (Array.isArray(value)) {
    for (const item of value) yield* schemaNodes(item);
  } else if (value && typeof value === 'object') {
    yield value;
    for (const child of Object.values(value)) yield* schemaNodes(child);
  }
}

export function schemaType(node, type) {
  return [node['@type']].flat().some(value => [type, 'https://schema.org/' + type, 'http://schema.org/' + type].includes(value));
}

export function validateArticles(pages, entries, cmsArticles) {
  const errors = [];
  const routes = new Map(pages.map(page => [page.url, page]));
  const locations = new Set(entries.map(entry => entry.url));
  for (const { slug, data } of cmsArticles) {
    const route = '/blog/' + slug + '/';
    const canonical = origin + route;
    const page = routes.get(route);
    const error = message => errors.push(route + ': ' + message);
    if (data.slug && data.slug !== slug) error('slug do JSON divergente do nome do arquivo');
    if (!page) error('página do artigo publicado ausente');
    if (!locations.has(canonical)) error('artigo publicado ausente do sitemap');
    const card = routes.get('/blog/')?.cards.find(item => item.route === route && item.headings.some(heading => heading.text === space(data.title)) &&
      item.text.includes(space(data.excerpt || data.description)) && item.dates.includes(data.date));
    if (!card) error('card em /blog/ ausente ou divergente do JSON (link, título, resumo ou data)');
    const listed = [...schemaNodes(routes.get('/blog/')?.jsonLd ?? [])].filter(node => schemaType(node, 'ItemList'))
      .flatMap(node => node.itemListElement ?? []).some(item => (item?.item?.url ?? item?.url) === canonical);
    if (!listed) error('artigo ausente da lista (ItemList) do JSON-LD de /blog/');
    if (!page) continue;
    if (page.h1.length !== 1 || page.h1[0] !== space(data.title)) error('H1 divergente do JSON');
    if (page.title !== space(data.meta_title)) error('título SEO divergente do JSON');
    if (page.description !== space(data.description)) error('descrição divergente do JSON');
    if (page.canonical !== canonical) error('canonical divergente do slug do artigo');
    const posts = [...schemaNodes(page.jsonLd)].filter(node => schemaType(node, 'BlogPosting'));
    if (posts.length !== 1) {
      error('esperado exatamente um BlogPosting no JSON-LD');
      continue;
    }
    const [post] = posts;
    const entity = post.mainEntityOfPage?.['@id'] ?? post.mainEntityOfPage ?? post.url;
    if (post.headline !== data.title || post.description !== data.description ||
        entity !== canonical || (post.url !== undefined && post.url !== canonical)) {
      error('BlogPosting divergente do JSON (título, descrição ou URL)');
    }
    if (post.datePublished !== data.date) error('datePublished divergente do JSON');
    if (post.dateModified !== (data.updated || data.date)) error('dateModified divergente do JSON');
  }
  return errors;
}

function validLastmod(value) {
  if (value === null) return true;
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value);
  if (!match || !Number.isFinite(Date.parse(value))) return false;
  const day = new Date(match[1]);
  return Number.isFinite(+day) && day.toISOString().slice(0, 10) === match[1];
}

// Windows ignora maiúsculas; o servidor da Netlify (Linux) não. Confere a grafia real de cada pasta e arquivo.
function exactCase(dist, segments) {
  let dir = dist;
  for (const segment of segments) {
    try { if (!fs.readdirSync(dir).includes(segment)) return false; } catch { return false; }
    dir = path.join(dir, segment);
  }
  return true;
}

function localFile(dist, pathname) {
  let segments;
  try { segments = pathname.split('/').filter(Boolean).map(decodeURIComponent); } catch { return null; }
  if (segments.some(segment => segment === '.' || segment === '..' || /[/\\:\0]/.test(segment))) return null;
  if (!exactCase(dist, segments)) return null;
  const file = path.join(dist, ...segments);
  try {
    const info = fs.statSync(file);
    if (info.isFile() && !pathname.endsWith('/')) return { file, info };
    if (info.isDirectory()) {
      const index = path.join(file, 'index.html');
      const indexInfo = fs.statSync(index);
      if (indexInfo.isFile()) return { file: index, info: indexInfo };
    }
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
  }
  return null;
}

function blocksRoot(robots) {
  const groups = [];
  let group;
  for (const line of robots.split('\n')) {
    const [, name, value] = /^\s*([\w-]+)\s*:\s*(.*?)\s*(?:#.*)?$/.exec(line) ?? [];
    if (name?.toLowerCase() === 'user-agent') {
      if (!group || group.rules.length) groups.push(group = { agents: [], rules: [] });
      group.agents.push(value.toLowerCase());
    } else if (/^(allow|disallow)$/i.test(name ?? '') && group) {
      group.rules.push({ allow: name.toLowerCase() === 'allow', value });
    }
  }
  for (const bot of ['*', 'googlebot', 'bingbot']) {
    const specific = groups.filter(item => item.agents.includes(bot));
    const matching = (specific.length ? specific : groups.filter(item => item.agents.includes('*')))
      .flatMap(item => item.rules).filter(rule => {
        if (!rule.value) return false;
        const anchored = rule.value.endsWith('$');
        const pattern = anchored ? rule.value.slice(0, -1) : rule.value;
        const escaped = pattern.replace(/[.+?^$\\{}()|[\]]/g, '\\$&').replace(/\*/g, '.*');
        return new RegExp('^' + escaped + (anchored ? '$' : '')).test('/');
      });
    matching.sort((a, b) => b.value.length - a.value.length || Number(b.allow) - Number(a.allow));
    if (matching[0]?.allow === false) return true;
  }
  return false;
}

const quotePages = {
  '/': 'quoteForm', '/materiais/tintas/': 'pt-quote-form',
  '/materiais/hidraulica/': 'hydQuoteForm', '/material-construcao-vale-encantado/': 've-quote-form',
};

export function validateSite(distDir, { cmsArticles = [] } = {}) {
  const pages = extractPages(distDir);
  const routes = new Map(pages.map(page => [page.url, page]));
  const { robots, entries, hasSitemap } = readSiteFiles(distDir);
  const errors = [];
  const warnings = [];
  const report = (list, page, message) => list.push(page + ': ' + message);
  const error = (page, message) => report(errors, page, message);
  const warn = (page, message) => report(warnings, page, message);
  const titles = new Map();
  const sitemap = new Set();

  if (!hasSitemap) error('/sitemap.xml', 'sitemap ausente ou inválido');
  for (const entry of entries) {
    const route = resolve(entry.url, '/')?.pathname;
    if (entry.malformed || !entry.url) error('/sitemap.xml', 'entrada malformada para ' + (entry.url || 'URL vazia'));
    if (sitemap.has(entry.url)) error(route ?? '/sitemap.xml', 'URL duplicada no sitemap: ' + entry.url);
    sitemap.add(entry.url);
    if (!validLastmod(entry.lastmod)) error(route ?? '/sitemap.xml', 'lastmod inválido: ' + entry.lastmod);
    const page = routes.get(route);
    if (!page || entry.url !== origin + route) error('/sitemap.xml', 'URL sem página indexável correspondente: ' + entry.url);
    else if (page.noindex || route === '/404.html') error(route, 'página não indexável presente no sitemap');
  }
  if (!robots.split('\n').some(line => /^\s*Sitemap\s*:\s*https:\/\/narcisomaterial\.com\.br\/sitemap\.xml\s*(?:#.*)?$/i.test(line))) {
    error('/robots.txt', 'linha Sitemap ausente ou incorreta');
  }
  if (blocksRoot(robots)) error('/robots.txt', 'bloqueia a página inicial do site');
  if (!routes.has('/404.html')) error('/404.html', 'página obrigatória ausente');

  for (const page of pages) {
    const route = page.url;
    const special = route === '/404.html';
    if (page.h1.length !== 1 || !page.h1[0]) error(route, 'esperado exatamente um H1 com texto');
    if (!page.title) error(route, 'título ausente');
    if (!page.description) error(route, 'descrição ausente');
    if ((!special || page.canonical) && page.canonical !== origin + route) error(route, 'canonical deve ser ' + origin + route);
    if (special && !page.noindex) error(route, 'a página 404 deve declarar noindex');
    if (!special && !page.noindex && !sitemap.has(origin + route)) error(route, 'página indexável ausente do sitemap');
    for (const block of page.invalidJsonLd) error(route, 'JSON-LD inválido no bloco ' + block);
    for (const id of page.duplicateIds) error(route, 'ID duplicado: ' + id);
    if (page.title) {
      if (titles.has(page.title)) error(route, 'título duplicado com ' + titles.get(page.title));
      else titles.set(page.title, route);
      if ([...page.title].length > 65) warn(route, 'título com mais de 65 caracteres');
    }
    if (page.description && ([...page.description].length < 50 || [...page.description].length > 165)) {
      warn(route, 'descrição fora do intervalo de 50 a 165 caracteres');
    }
    for (const image of page.images) {
      if (!image.width || !image.height) warn(route, 'imagem sem width ou height: ' + (image.src || image.srcset));
    }
    const assetCache = new Map();
    function checkAsset(ref) {
      if (assetCache.has(ref)) return assetCache.get(ref);
      const url = resolve(ref, route);
      let result = null;
      if (!ref.trim() || !url) error(route, 'URL de recurso inválida: ' + ref);
      else if (url.origin === origin) {
        const cdn = url.pathname === '/.netlify/images';
        const source = cdn ? resolve(url.searchParams.get('url') || 'invalid:', route) : url;
        if (source?.origin === origin) result = localFile(distDir, source.pathname);
        if (!result) error(route, 'recurso local ausente: ' + ref);
        else if (!cdn && /\.(?:webp|png|jpe?g|gif|avif|bmp|ico|tiff?)$/i.test(result.file) && result.info.size > 300 * 1024) {
          warn(route, 'imagem raster acima de 300 KB: ' + ref);
        }
      }
      assetCache.set(ref, result);
      return result;
    }

    for (const ref of page.assets) checkAsset(ref);
    // Structured OG properties belong to the preceding og:image declaration.
    let ogImage;
    for (const { key, content } of page.og) {
      if (key === 'og:image' || key === 'og:image:url' || (key === 'og:image:secure_url' && !ogImage)) {
        ogImage = checkAsset(content);
      } else if (ogImage && ['og:image:width', 'og:image:height'].includes(key)) {
        const actual = dimensions(ogImage.file);
        const size = actual?.[key.endsWith(':width') ? 0 : 1];
        if (size !== undefined && (!/^\d+$/.test(content) || Number(content) !== size)) {
          error(route, key + ' declara ' + content + ', mas o arquivo mede ' + size + ' px em ' + path.basename(ogImage.file));
        }
      }
    }

    for (const { href } of page.internalLinks) {
      const url = resolve(href, route);
      const file = url && localFile(distDir, url.pathname);
      if (!file) {
        error(route, 'link interno quebrado: ' + href);
        continue;
      }
      if (!url.hash) continue;
      const targetRoute = '/' + path.relative(distDir, file.file).split(path.sep).map(encodeURIComponent).join('/')
        .replace(/(^|\/)index\.html$/i, '$1');
      const target = routes.get(targetRoute);
      if (!target) continue;
      let anchor;
      try { anchor = decodeURIComponent(url.hash.slice(1).split(':~:')[0]); } catch { anchor = url.hash.slice(1); }
      if (anchor && anchor.toLowerCase() !== 'top' && !target.anchors.has(anchor)) error(route, 'âncora interna quebrada: ' + href);
    }
    if (special) {
      const references = [...page.assets, ...page.internalLinks.map(link => link.href),
        ...page.forms.map(form => form.action).filter(Boolean), ...page.formActionOverrides];
      for (const ref of new Set(references)) {
        const url = resolve(ref, route);
        if (url?.origin === origin && !ref.startsWith('#') && !/^\/(?!\/)/.test(ref) && !/^[a-z]+:\/\//i.test(ref)) {
          error(route, 'referência deve usar caminho absoluto a partir da raiz: ' + ref);
        }
      }
    }
    for (const ref of [...page.waLinks.map(link => link.href), ...page.forms.map(form => form.action), ...page.formActionOverrides]) {
      const url = resolve(ref, route);
      if (isWhatsApp(url) && !new RegExp('^/' + phone + '/?$').test(url.pathname)) error(route, 'número de WhatsApp incorreto: ' + ref);
    }
  }
  for (const [route, id] of Object.entries(quotePages)) {
    const form = routes.get(route)?.forms.find(item => item.id === id);
    if (!form) error(route, 'formulário #' + id + ' ausente');
    else {
      if (form.action !== whatsapp) error(route, 'action incorreta no formulário #' + id);
      if (form.fields.length !== 1 || form.fields[0] !== 'text') error(route, 'formulário #' + id + ' deve ter somente o campo nomeado text');
    }
  }
  for (const calc of ['argamassa', 'concreto', 'pisos', 'tijolos', 'tinta']) {
    const route = '/calculadoras/' + calc + '/';
    if (!routes.get(route)?.forms.some(form => form.dataCalc === calc)) error(route, 'formulário data-calc="' + calc + '" ausente');
  }
  errors.push(...validateArticles(pages, entries, cmsArticles));
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
}

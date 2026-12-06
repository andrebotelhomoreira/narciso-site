import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { extractPages, readSiteFiles } from './lib/site-audit.mjs';

export const baselinePath = fileURLToPath(new URL('../tests/seo-baseline.json', import.meta.url));

export function snapshot(pages, siteFiles) {
  return {
    pages: Object.fromEntries(pages.filter(page => page.url !== '/404.html').map(page => {
      const {
        url, title, description, robots, canonical, h1, headings, og, twitter,
        jsonLd, mainText, internalLinks, waLinks, cards, blogOutsideCards,
      } = page;
      return [url, {
        title, description, robots, canonical, h1, headings, og, twitter,
        jsonLd, mainText, internalLinks, waLinks,
        ...(blogOutsideCards ? { cards, blogOutsideCards } : {}),
      }];
    })),
    sitemap: siteFiles.entries.map(entry => entry.url).sort(),
    robots: siteFiles.robots,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    const positionals = args.filter(arg => arg !== '--update' && !arg.startsWith('--source-commit='));
    const sourceArg = args.find(arg => arg.startsWith('--source-commit='));
    if (positionals.length < 1 || positionals.length > 2 || positionals.some(arg => arg.startsWith('--'))) {
      throw new Error('Uso: node scripts/seo-baseline.mjs <dist> [out] [--update] [--source-commit=<commit>]');
    }
    const [dist, out = baselinePath] = positionals;
    const update = args.includes('--update');
    const exists = fs.existsSync(out);
    if (exists && !update) throw new Error('Baseline existente. Passe --update para sobrescrever: ' + out);
    const previous = exists ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
    const sourceCommit = sourceArg?.slice('--source-commit='.length) ?? previous?.sourceCommit ?? 'ca05a2f';
    if (!/^[a-f\d]{7,40}$/i.test(sourceCommit)) throw new Error('Commit de origem inválido: ' + sourceCommit);
    const pages = extractPages(dist);
    const siteFiles = readSiteFiles(dist);
    if (!pages.length || !siteFiles.hasSitemap || !siteFiles.robots) throw new Error('Build incompleto: esperado HTML, sitemap.xml e robots.txt');
    const invalid = pages.filter(page => page.invalidJsonLd.length);
    if (invalid.length) throw new Error('JSON-LD inválido em: ' + invalid.map(page => page.url).join(', '));
    const baseline = { sourceCommit, ...snapshot(pages, siteFiles), approvedChanges: previous?.approvedChanges ?? [] };
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(baseline, null, 2) + '\n', { flag: update ? 'w' : 'wx' });
    console.log('Baseline gravado com ' + Object.keys(baseline.pages).length + ' páginas: ' + out);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

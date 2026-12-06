// Fase 2 (redesign da home): a home pode ganhar seções, títulos e links, mas não pode perder o que já existia.
// Compara o build com tests/seo-baseline.json (estado publicado antes do redesign):
// - metadados, canonical, robots, Open Graph, Twitter e JSON-LD idênticos;
// - o mesmo H1; todos os títulos antigos (nível + texto) continuam presentes;
// - todos os destinos internos antigos (caminho + fragmento, sem depender do texto ou da ordem) continuam linkados;
// - todos os links de WhatsApp antigos (mesmo destino e mensagem) continuam presentes;
// - as âncoras públicas da home continuam existindo, mesmo que nenhum link aponte para elas.
// Uso: node scripts/test-home-preservacao.mjs [dist]
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { baselinePath } from './seo-baseline.mjs';
import { extractPages, origin } from './lib/site-audit.mjs';

const dist = process.argv[2] ?? 'dist';
const before = JSON.parse(fs.readFileSync(baselinePath, 'utf8')).pages['/'];
const page = extractPages(dist).find(p => p.url === '/');
const errors = [];
if (!page) errors.push('home ausente no build');
else {
  for (const field of ['title', 'description', 'robots', 'canonical', 'h1', 'og', 'twitter', 'jsonLd']) {
    if (!isDeepStrictEqual(before[field], page[field])) errors.push(field + ' mudou');
  }
  const key = h => h.level + ' ' + h.text;
  const headings = new Set(page.headings.map(key));
  for (const h of before.headings) if (!headings.has(key(h))) errors.push('título removido: ' + key(h));

  const dest = href => {
    const url = new URL(href, origin + '/');
    return url.pathname + url.hash;
  };
  const links = new Set(page.internalLinks.map(l => dest(l.href)));
  for (const l of before.internalLinks) if (!links.has(dest(l.href))) errors.push('link interno removido: ' + l.href + ' (' + l.text + ')');

  const wa = new Set(page.waLinks.map(l => l.href));
  for (const l of before.waLinks) if (!wa.has(l.href)) errors.push('link de WhatsApp removido: ' + l.href);

  for (const id of ['conteudo', 'inicio', 'produtos', 'sobre', 'materiais-vila-velha', 'orcamento', 'duvidas', 'contato', 'quoteForm']) {
    if (!page.anchors.has(id)) errors.push('âncora removida: #' + id);
  }
  if (page.h1.length !== 1) errors.push('a home deve ter exatamente um H1');
}
if (errors.length) {
  for (const e of errors) console.error('- ' + e);
  process.exitCode = 1;
} else {
  console.log('Home: metadados, JSON-LD, H1, ' + before.headings.length + ' títulos, ' + before.internalLinks.length +
    ' links internos, ' + before.waLinks.length + ' links de WhatsApp e 9 âncoras preservados.');
}

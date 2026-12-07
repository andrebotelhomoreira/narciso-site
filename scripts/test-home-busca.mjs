// Testa a busca do cabeçalho (assets/componentes.js, usada pela home e pelas categorias) sem navegador: sinônimos, plurais, acentos, maiúsculas e termos curtos.
// Uso: node scripts/test-home-busca.mjs
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../assets/componentes.js', import.meta.url), 'utf8');
const start = src.indexOf('const pages = [');
const pagesSrc = src.slice(start, src.indexOf('];', start) + 2);
const fnSrc = src.slice(src.indexOf('const accents'), src.indexOf('const summary'));
const search = new Function(pagesSrc + fnSrc + 'return search;')();

// [consulta, endereço esperado como primeiro resultado; null = sem resultado (a busca oferece o orçamento)]
const cases = [
  ['cimento', '/materiais/construcao-alvenaria/'],
  ['CIMENTOS', '/materiais/construcao-alvenaria/'],
  ['Cimentos Nassau', '/materiais/construcao-alvenaria/'],
  ['areia e brita', '/materiais/construcao-alvenaria/'],
  ['cal', '/materiais/construcao-alvenaria/'],
  ['tijolos', '/materiais/construcao-alvenaria/'],
  ['argamassa', '/materiais/revestimentos/'],
  ['calculadora de tijolos', '/calculadoras/tijolos/'],
  ['hidráulica', '/materiais/hidraulica/'],
  ['hidraulica', '/materiais/hidraulica/'],
  ['canos', '/materiais/hidraulica/'],
  ['conexões', '/materiais/hidraulica/'],
  ["caixa d'água", '/materiais/hidraulica/'],
  ['torneiras', '/materiais/hidraulica/'],
  ['vaso sanitário', '/materiais/hidraulica/'],
  ['fios', '/materiais/eletrica/'],
  ['elétrica', '/materiais/eletrica/'],
  ['disjuntores', '/materiais/eletrica/'],
  ['lâmpadas', '/materiais/eletrica/'],
  ['porcelanatos', '/materiais/revestimentos/'],
  ['azulejos', '/materiais/revestimentos/'],
  ['tintas', '/materiais/tintas/'],
  ['furadeiras', '/materiais/ferramentas/'],
  ['fer', '/materiais/ferramentas/'],
  ['churrasqueiras', '/churrasqueiras-vila-velha/'],
  ['guias', '/blog/'],
  ['infiltracao', '/blog/infiltracao-na-parede/'],
  ['parafuso', null],
  ['parafuso 10 mm', null],
  ['vergalhão 10 mm', null],
  ['cano 25 mm', '/materiais/hidraulica/'],
  ['de', null],
  ['', null]
];

let fail = 0;
for (const [query, expected] of cases) {
  const first = (search(query)[0] || {}).href || null;
  if (first !== expected) { fail++; console.error(`FALHA: "${query}" -> ${first} (esperado ${expected})`); }
}
if (fail) { console.error(`Busca da home: ${fail} de ${cases.length} casos falharam.`); process.exit(1); }
console.log(`Busca da home: ${cases.length} casos (sinônimos, plurais, acentos, maiúsculas, termos curtos e sem resultado) aprovados.`);

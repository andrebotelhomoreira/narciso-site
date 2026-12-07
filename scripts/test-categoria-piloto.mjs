// Fase 3 (categoria piloto: Construção e alvenaria). A página pode ganhar seções, títulos e links, mas não pode
// perder o que já existia nem ampliar promessas comerciais. Compara o build com tests/seo-baseline.json:
// - title, description, robots, canonical, H1, Open Graph e Twitter idênticos;
// - JSON-LD: os nós antigos (CollectionPage e BreadcrumbList) idênticos; o único nó novo é o FAQPage, igual às
//   perguntas visíveis;
// - todos os títulos, destinos internos, links de WhatsApp e textos antigos continuam presentes;
// - calculadoras, guia do cimento, formulário contextual e origem dos botões (data-cta) dentro da lista permitida;
// - nenhum preço, avaliação, horário, estoque ou condição de entrega nova.
// Uso: node scripts/test-categoria-piloto.mjs [dist]
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { baselinePath } from './seo-baseline.mjs';
import { extractPages, origin } from './lib/site-audit.mjs';

const dist = process.argv[2] ?? 'dist';
const route = '/materiais/construcao-alvenaria/';
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const before = baseline.pages[route];
const approved = field => baseline.approvedChanges.find(a => a.page === route && a.field === field && /^Fase 1/.test(a.reason));
const page = extractPages(dist).find(p => p.url === route);
const html = fs.readFileSync(path.join(dist, 'materiais/construcao-alvenaria/index.html'), 'utf8');
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const norm = s => s.replace(/\s+/g, ' ').trim();

// Textos da página antes da fase 3 que precisam continuar visíveis (conteúdo relevante).
const keptText = [
  'Da base à primeira parede, encontre opções de cimento, areia, brita, blocos, tijolos e argamassas na Narciso Material de Construção. Mande sua lista pelo WhatsApp e confirme preços e disponibilidade.',
  'A Narciso é uma loja completa para construção e reforma. Consulte modelos, medidas, preços e disponibilidade diretamente com a equipe. As opções variam conforme o estoque.',
  'Consulte tipos, marcas e embalagens adequadas à etapa da obra. Informe quantidade em sacos e aplicação desejada.',
  'Para preparo de argamassa, concreto ou assentamento, informe finalidade e volume. O tipo e a granulometria dependem da aplicação.',
  'A escolha da brita depende do serviço e das características do projeto. Consulte a quantidade e as opções disponíveis.',
  'Confira modelo, dimensões, quantidade e especificações antes de fechar a compra.',
  'Consulte opções para assentamento, regularização e acabamento conforme o sistema indicado.',
  'Envie sua lista completa de materiais para fundação, alvenaria e execução da obra; nossa equipe confere os itens.',
  'Informe se é fundação, estrutura, levantamento, contrapiso ou acabamento. Siga o projeto e a orientação técnica.',
  'Sacos, peças, metros cúbicos e medidas ajudam a realizar uma cotação mais precisa.',
  'Preços, marcas e volumes disponíveis são confirmados no orçamento. A entrega não tem cobrança de frete nos bairros atendidos; informe o bairro da obra para verificar cobertura e prazo.',
  'Para dimensionamento, escolha de materiais e cálculo de volumes, siga as orientações de um profissional habilitado. O conteúdo desta página não substitui um projeto técnico.',
  'Solicite preços para cimento, areia, brita, blocos e outros materiais de construção em Vila Velha. A equipe confirma as opções de acordo com a sua lista.',
  'Orientações rápidas para organizar a compra dos materiais básicos da sua obra.',
  'Sim. A Narciso trabalha com esses materiais básicos e produtos de alvenaria. Consulte no WhatsApp os tipos, as marcas e a disponibilidade atual.',
  'Envie sua lista com itens, quantidades, unidades e especificações. Assim a equipe poderá conferir preços e disponibilidade.',
  'Sim. Encaminhe todos os itens necessários em uma única mensagem; a equipe confirma as opções disponíveis.',
  'A Narciso fica na Rua Barra Nova, 195, no Vale Encantado, em Vila Velha – ES.',
  'Consulte as campanhas da Narciso e os valores anunciados por data.',
  'Ver todas as categorias →', 'Rua Barra Nova, 195 · Vale Encantado, Vila Velha', 'Abrir rota no Maps'
];

if (!page) errors.push('página ausente no build');
else {
  for (const field of ['title', 'description', 'robots', 'canonical', 'h1', 'twitter']) check(isDeepStrictEqual(before[field], page[field]), field + ' mudou');
  check(isDeepStrictEqual(approved('og')?.expected ?? before.og, page.og), 'og mudou');
  check(page.h1.length === 1, 'deve haver exatamente um H1');

  // JSON-LD: nós antigos intactos e só um FAQPage a mais, idêntico às perguntas visíveis.
  const graph = list => list.flatMap(block => block['@graph'] ?? [block]);
  const oldNodes = graph(before.jsonLd), newNodes = graph(page.jsonLd);
  for (const node of oldNodes) check(newNodes.some(n => isDeepStrictEqual(n, node)), 'nó JSON-LD alterado ou removido: ' + node['@type']);
  const extra = newNodes.filter(n => !oldNodes.some(o => isDeepStrictEqual(o, n)));
  check(extra.length === 1 && extra[0]['@type'] === 'FAQPage', 'nós JSON-LD novos inesperados: ' + extra.map(n => n['@type']).join(', '));
  const visibleFaq = [...html.matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><div>([\s\S]*?)<\/div><\/details>/g)]
    .map(m => [norm(m[1].replace(/<[^>]+>/g, '')), norm(m[2].replace(/<[^>]+>/g, ''))]);
  const schemaFaq = (extra[0]?.mainEntity ?? []).map(q => [q.name, q.acceptedAnswer?.text]);
  check(visibleFaq.length >= 4 && isDeepStrictEqual(visibleFaq, schemaFaq), 'FAQPage diferente das perguntas visíveis');

  const key = h => h.level + ' ' + h.text;
  const headings = new Set(page.headings.map(key));
  for (const h of before.headings) check(headings.has(key(h)), 'título removido: ' + key(h));

  const dest = href => { const u = new URL(href, origin + route); return u.pathname + u.hash; };
  const links = new Set(page.internalLinks.map(l => dest(l.href)));
  for (const l of before.internalLinks) check(links.has(dest(l.href)), 'destino interno removido: ' + l.href + ' (' + l.text + ')');
  for (const need of ['/calculadoras/tijolos/', '/calculadoras/concreto/', '/calculadoras/argamassa/', '/blog/onde-comprar-cimento-vila-velha/',
    '/blog/lista-de-materiais-para-reforma/', '/ofertas/', '/materiais/']) check(links.has(need), 'link obrigatório ausente: ' + need);

  const wa = new Set(page.waLinks.map(l => l.href));
  for (const l of before.waLinks) check(wa.has(l.href), 'link de WhatsApp removido: ' + l.href);
  for (const l of page.waLinks) check(/^https:\/\/wa\.me\/5527999259494(\?text=[^&#]+)?$/.test(l.href), 'link de WhatsApp fora do padrão: ' + l.href);

  const text = norm(page.mainText);
  for (const t of keptText) check(text.includes(norm(t)), 'texto removido: ' + t.slice(0, 70));

  for (const id of ['conteudo', 'materiais', 'cimento', 'areia', 'brita', 'blocos', 'argamassas', 'calcular', 'orcamento', 'duvidas', 'guias', 'alv-quote-form']) {
    check(page.anchors.has(id), 'âncora ausente: #' + id);
  }
}

// Origem dos botões: só valores da lista de site.js; todo WhatsApp do conteúdo e da barra fixa tem posição declarada.
const places = new Set(['topo', 'produto', 'secao', 'barra_mobile', 'formulario']);
for (const m of html.matchAll(/data-cta="([^"]*)"/g)) check(places.has(m[1]), 'data-cta fora da lista: ' + m[1]);
check(/<body[^>]*data-page-category="construcao_alvenaria"/.test(html), 'categoria da página ausente no <body>');
// Cada link de WhatsApp do <main> e da barra fixa precisa ter o próprio ancestral [data-cta] (como closest() no navegador).
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'use', 'circle', 'rect', 'line', 'polyline', 'polygon']);
const stack = [];
const waLinks = [];
const body = html.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
  const [, closing, tag, attrs, selfClose] = m;
  const name = tag.toLowerCase();
  if (closing) { const i = stack.map(e => e.name).lastIndexOf(name); if (i !== -1) stack.length = i; continue; }
  const el = { name, cta: (attrs.match(/\sdata-cta="([^"]*)"/) || [])[1], item: (attrs.match(/\sdata-cta-item="([^"]*)"/) || [])[1], cls: (attrs.match(/\sclass="([^"]*)"/) || [])[1] || '' };
  const href = (attrs.match(/\shref="([^"]*)"/) || [])[1] || '';
  if (name === 'a' && /^https:\/\/wa\.me\//.test(href)) {
    const chain = [...stack, el];
    const inScope = chain.some(e => e.name === 'main' || /\bmobile-cta\b/.test(e.cls));
    // Posição esperada pela região da página: hero = topo, cartões = produto, bloco direto = secao, barra = barra_mobile.
    const has = re => chain.some(e => re.test(e.cls));
    const expected = has(/\bhx-hero\b/) ? 'topo' : has(/\b(cx-subcat|cx-product)\b/) ? 'produto' : has(/\bcx-quote-direct\b/) ? 'secao'
      : has(/\bmobile-cta\b/) ? 'barra_mobile' : 'desconhecida';
    const box = [...chain].reverse().find(e => e.cta);
    if (inScope) waLinks.push({ href, place: box?.cta, item: box?.item, expected });
  }
  if (!selfClose && !voidTags.has(name)) stack.push(el);
}
const unplaced = waLinks.filter(l => !places.has(l.place));
const siteJs = fs.readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');
const jsList = name => ((siteJs.match(new RegExp('const ' + name + ' = \\[([^\\]]*)\\]')) || [, ''])[1].match(/'[^']*'/g) ?? []).map(v => v.slice(1, -1));
const ctaItemsJs = jsList('ctaItems');
for (const l of waLinks) {
  check(l.place === l.expected, `WhatsApp com posição trocada: ${l.place} (esperado ${l.expected}) em ${decodeURIComponent(l.href).slice(25, 85)}`);
  if (l.expected === 'produto') check(ctaItemsJs.includes(l.item), 'cta_item ausente ou fora da lista ctaItems de site.js: ' + l.item);
  else check(!l.item, 'cta_item fora de cartão de produto: ' + l.item);
}
check(jsList('pageCategories').includes('construcao_alvenaria'), 'construcao_alvenaria fora da lista pageCategories de site.js');
check(waLinks.length >= 10 && unplaced.length === 0, `WhatsApp sem posição declarada: ${unplaced.length} de ${waLinks.length}`);
check(waLinks.filter(l => l.place === 'barra_mobile').length === 1, 'a barra fixa deve ter exatamente um WhatsApp com data-cta="barra_mobile"');
check(/<div[^>]*class="mobile-cta"[^>]*data-cta="barra_mobile"/.test(html), 'barra fixa sem data-cta="barra_mobile"');

// Formulário: só a lista leva "name" (abre o WhatsApp sem JavaScript); os demais campos nunca vão para a URL.
const form = (html.match(/<form[^>]*id="alv-quote-form"[\s\S]*?<\/form>/) ?? [''])[0];
check(/action="https:\/\/wa\.me\/5527999259494"/.test(form) && /method="get"/.test(form), 'formulário sem envio ao WhatsApp da loja');
check((form.match(/\sname="/g) ?? []).length === 1 && /<textarea[^>]*name="text"/.test(form), 'somente a lista pode ter name="text"');
for (const id of ['alv-material', 'alv-stage', 'alv-items', 'alv-district']) {
  check(new RegExp('<label for="' + id + '"').test(form), 'campo sem rótulo: ' + id);
  check(new RegExp('<(input|select|textarea)[^>]*\\sid="' + id + '"').test(form), 'rótulo sem campo correspondente: ' + id);
}
for (const m of form.matchAll(/<label for="([^"]+)"/g)) check(new RegExp('<(input|select|textarea)[^>]*\\sid="' + m[1] + '"').test(form), 'rótulo aponta para campo inexistente: ' + m[1]);
check(/<textarea[^>]*id="alv-items"[^>]*aria-describedby="[^"]*\balv-form-error\b/.test(form) && /<p[^>]*id="alv-form-error"[^>]*role="alert"[^>]*hidden/.test(form), 'mensagem de erro da lista ausente ou não associada ao campo');

// Contrato com os scripts: ids que home.js (busca) e site.js (menu, tema, ano) exigem, e âncoras usadas como destino.
// Os ids são lidos das tags reais (sem scripts e comentários) e precisam ser únicos.
const ids = [...body.matchAll(/<[a-zA-Z][^>]*?\sid="([^"]+)"/g)].map(m => m[1]);
const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
check(dupIds.length === 0, 'id duplicado: ' + [...new Set(dupIds)].join(', '));
for (const id of ['siteSearch', 'searchInput', 'searchPanel', 'searchResults', 'searchStatus', 'menuButton', 'mainNav', 'themeButton', 'currentYear', 'orcamento', 'calcular', 'conteudo']) {
  check(ids.includes(id), 'id exigido pelos scripts ausente: #' + id);
}
check(/<script[^>]*src="\/assets\/site\.js[^"]*"[^>]*defer/.test(html) && /<script[^>]*src="\/assets\/home\.js[^"]*"[^>]*defer/.test(html), 'site.js e home.js precisam ser carregados com defer');

// Nada de preço, avaliação, horário, estoque garantido ou nova condição comercial.
const visible = norm(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' '));
for (const [re, why] of [[/R\$\s?\d/, 'preço'], [/avalia(ção|ções)|estrelas|nota \d/i, 'avaliação'], [/horário|segunda a|sábado|abre às|fecha às/i, 'horário'],
  [/pronta entrega|em estoque|estoque garantido|sempre disponível/i, 'estoque'], [/frete grátis|entrega grátis|parcel|cartão|pix|boleto|desconto/i, 'condição comercial']]) {
  check(!re.test(visible), 'promessa não confirmada (' + why + '): ' + (visible.match(re) ?? [''])[0]);
}
// Entrega: só a frase autorizada, exatamente uma vez; nenhuma outra menção a frete ou entrega sem custo.
const freightSentence = 'A entrega não tem cobrança de frete nos bairros atendidos; informe o bairro da obra para verificar cobertura e prazo.';
check(visible.split(freightSentence).length - 1 === 1, 'a frase autorizada sobre entrega deve aparecer exatamente uma vez');
// Qualquer termo de entrega, transporte ou gratuidade fora da frase autorizada precisa estar na lista abaixo
// (hoje só "Calculadoras gratuitas" e "Estimativas gratuitas"). Texto novo com esses termos exige revisão e entrada aqui.
const outside = visible.split(freightSentence).join(' ');
const allowedNear = [/Calculadoras gratuitas/, /Estimativas gratuitas/];
for (const m of outside.matchAll(/entreg|frete|transport|\blev(o|a|amos)\b|sem cobr|sem custo|grát|gratuit|cortesia|brinde|de graça/gi)) {
  const near = outside.slice(Math.max(0, m.index - 40), m.index + 40);
  check(allowedNear.some(re => re.test(near)), 'menção nova a entrega, transporte ou gratuidade: ' + near);
}

if (errors.length) {
  for (const e of errors) console.error('- ' + e);
  process.exitCode = 1;
} else {
  console.log('Categoria piloto: metadados, JSON-LD (+FAQPage igual ao visível), H1, ' + before.headings.length + ' títulos, ' +
    before.internalLinks.length + ' links internos, ' + before.waLinks.length + ' links de WhatsApp e ' + keptText.length +
    ' textos preservados; calculadoras, guias, formulário, origem dos botões e promessas comerciais conferidos.');
}

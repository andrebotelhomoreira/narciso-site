// Campanhas: nenhuma página pode anunciar uma oferta vencida, com ou sem novo deploy.
// Monta o site duas vezes numa pasta temporária (véspera e dia seguinte ao fim) e confere todas as páginas.
// Uso: node scripts/test-campanhas.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { extractPages, schemaNodes, schemaType } from './lib/site-audit.mjs';
import { aplicar, foraDosMarcadores, lerCampanhas } from './lib/campanhas.mjs';

const raiz = process.cwd();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'narciso-campanhas-'));
const fora = new Set(['.git', '.netlify', 'node_modules', 'dist', 'docs', '.env', 'tests']);
const montar = async (nome, quando) => {
  const pasta = path.join(temp, nome);
  fs.mkdirSync(pasta);
  for (const item of fs.readdirSync(raiz)) if (!fora.has(item)) fs.cpSync(path.join(raiz, item), path.join(pasta, item), { recursive: true });
  await promisify(execFile)(process.execPath, ['scripts/build-blog.mjs'], { cwd: pasta, env: { ...process.env, NARCISO_AGORA: quando } });
  return path.join(pasta, 'dist');
};
const montarDeNovo = (pasta, quando) => promisify(execFile)(process.execPath, ['scripts/build-blog.mjs'], { cwd: pasta, env: { ...process.env, NARCISO_AGORA: quando } });
const semInerte = html => html.replace(/<template[\s\S]*?<\/template>/g, '');
const ler = (dist, url) => fs.readFileSync(path.join(dist, url, 'index.html'), 'utf8');

try {
  const id = 'cimento-fim-de-ano-2026';
  const dados = JSON.parse(fs.readFileSync(`content/campanhas/${id}.json`, 'utf8'));
  const preco = 'R$ ' + dados.preco.toFixed(2).replace('.', ',');
  const fim = Date.parse(dados.fim + 'T23:59:59-03:00');
  const [antes, depois] = await Promise.all([montar('vigente', dados.fim + 'T23:59:58-03:00'), montar('encerrada', new Date(fim + 1000).toISOString())]);
  const pa = extractPages(antes), pd = extractPages(depois);

  assert.deepEqual(pd.map(p => p.url), pa.map(p => p.url), 'as URLs não podem mudar com o fim da campanha');

  // Vigente: toda menção ao preço fica num trecho com prazo, trocado pelo navegador sem novo deploy.
  const citam = pa.filter(p => semInerte(fs.readFileSync(path.join(antes, p.url, p.url.endsWith('.html') ? '' : 'index.html'), 'utf8')).includes(preco));
  assert.ok(citam.length >= 4, 'esperadas ao menos quatro páginas com a oferta vigente, achei ' + citam.length);
  for (const { url } of citam) {
    const html = ler(antes, url);
    assert.ok(html.includes(`data-ate="${fim + 999}"`), url + ': falta o prazo no trecho da oferta');
    const cabeca = html.slice(0, html.indexOf('<body'));
    if (semInerte(cabeca).includes(preco)) assert.match(cabeca, /<template data-campanha=/, url + ': título ou descrição sem troca no fim do prazo');
    // Retira os trechos com troca própria: não pode sobrar preço.
    const corpo = html.slice(html.indexOf('<body')).replace(/<(div|span) data-campanha=[\s\S]*?<\/template><\/\1>/g, '');
    assert.ok(!corpo.includes(preco), url + ': preço fora de um trecho com prazo');
  }

  // Encerrada: só menção histórica, sem oferta nos dados estruturados e sem nada que troque de volta.
  const anuncio = /oferta vigente|promo[çc][aã]o vigente|v[aá]lida at[eé] 24|quero aproveitar|est[aá] por|est[aá] em oferta|confirmar oferta|ou enquanto durar o estoque|por apenas/i;
  for (const p of pd) {
    const html = fs.readFileSync(path.join(depois, p.url, p.url.endsWith('.html') ? '' : 'index.html'), 'utf8');
    assert.ok(!html.includes('data-ate='), p.url + ': trecho de oferta vencida publicado');
    if (!html.includes(preco)) continue;
    assert.doesNotMatch(p.mainText, anuncio, p.url + ': ainda anuncia a oferta');
    assert.match(p.mainText, /encerrada/i, p.url + ': cita o preço sem dizer que a promoção acabou');
    for (const campo of [p.title, p.description, ...p.og.map(o => o.content)]) assert.ok(!campo.includes(preco) || /encerrada|esteve/i.test(campo), p.url + ': metadado anuncia oferta vencida: ' + campo);
    assert.ok(!p.waLinks.some(l => decodeURIComponent(l.href).includes(preco)), p.url + ': mensagem do WhatsApp cita a oferta vencida');
  }
  assert.ok(!pd.some(p => [...schemaNodes(p.jsonLd)].some(n => schemaType(n, 'Offer') && n.priceValidUntil === dados.fim)), 'Offer vencida nos dados estruturados');
  assert.ok(!semInerte(ler(depois, '/')).includes(preco), 'a home não pode citar a oferta vencida');
  // O valor histórico continua na página da campanha.
  const registro = pd.find(p => p.url === dados.pagina);
  assert.ok(registro.mainText.includes(preco) && registro.h1[0].includes('encerrada'), 'o registro histórico do preço sumiu');
  assert.match(fs.readFileSync(path.join(depois, 'sitemap.xml'), 'utf8'), new RegExp(dados.pagina + '</loc><lastmod>' + new Date(fim + 864e5 / 2).toISOString().slice(0, 10)));

  // Regras da fonte única.
  const pasta = path.join(temp, 'fonte');
  fs.mkdirSync(path.join(pasta, 'content/campanhas'), { recursive: true });
  fs.mkdirSync(path.join(pasta, 'ofertas'), { recursive: true });
  fs.writeFileSync(path.join(pasta, 'ofertas/index.html'), '');
  const base = { nome: 'Teste', status: 'automatico', inicio: '2027-01-10', fim: '2027-01-12', destaque_home: true, produto: 'Areia', preco: 1234.5, pagamento: 'Pix', pagina: '/ofertas/' };
  const com = (troca, quando) => {
    fs.writeFileSync(path.join(pasta, 'content/campanhas/teste.json'), JSON.stringify({ ...base, ...troca }));
    return lerCampanhas(pasta, Date.parse(quando ?? '2027-01-11T12:00:00-03:00'));
  };
  assert.equal(com({})[0].fase, 'ativa');
  assert.equal(com({}, '2027-01-09T23:59:59-03:00')[0].fase, 'agendada');
  assert.equal(com({}, '2027-01-12T23:59:59-03:00')[0].fase, 'ativa');
  assert.equal(com({}, '2027-01-13T00:00:00-03:00')[0].fase, 'encerrada');
  assert.equal(com({ status: 'encerrada' })[0].fase, 'encerrada', 'encerrar à mão (estoque acabou) vale antes do prazo');
  assert.equal(com({ status: 'rascunho' })[0].fase, 'rascunho');
  for (const ruim of [{ status: 'ativa' }, { preco: '29,90' }, { preco: 0 }, { fim: '2027-02-31' }, { fim: '2027-01-01' }, { inicio: '' }, { pagina: '/nao-existe/' }, { produto: '' }]) {
    assert.throws(() => com(ruim), /Campanhas:/, 'deveria recusar ' + JSON.stringify(ruim));
  }
  const destaque = '<head></head><body><!--destaque-->{{produto}} R$ {{preco}}<!--sem-destaque-->Fale com a loja<!--/destaque--></body>';
  assert.match(aplicar(destaque, com({}), '/').html, /Areia R\$ 1\.?234,50/);
  assert.ok(!aplicar(destaque, com({ status: 'encerrada' }), '/').html.includes('Areia'));
  assert.ok(!aplicar(destaque, com({ destaque_home: false }), '/').html.includes('Areia'));
  assert.match(aplicar('<head></head><body><!--campanhas:novas--></body>', com({ nome: 'A <b>', condicoes: '<script>x</script>' }), '/ofertas/').html, /OFERTA VIGENTE · ATÉ 12\/01\/2027[\s\S]*&lt;script&gt;/);
  assert.throws(() => aplicar('<body><!--campanha:nada-->a<!--encerrada-->b<!--/campanha--></body>', com({}), '/'), /não existe/);
  assert.throws(() => aplicar('<body><!--campanha:teste-->a<!--/campanha--></body>', com({}), '/'), /falta o texto/);
  assert.throws(() => aplicar('<body><!--campanha:teste-->a<!--encerrada-->b', com({}), '/'), /incompleto/);
  for (const texto of ['Areia por R$ 1.234,50', 'Areia: <b>R$1234,50</b>', 'areia a 1.234,50 reais', 'Areia por R$&nbsp;1.234,50', '<a href="https://wa.me/1?text=Areia%20R%24%201.234%2C50">x</a>', '<meta name="description" content="Areia por R$ 1.234,50">']) {
    assert.equal(foraDosMarcadores(texto, '/x/', com({ inicio: '2026-12-08', fim: '2026-12-24' })).length, 1, 'deveria recusar: ' + texto);
  }
  for (const texto of ['A promoção nunca foi encerrada: areia por R$ 1.234,50', 'A promoção de 24/12/2026 nunca foi encerrada: areia por R$ 1.234,50', 'Areia custou R$ 1.234,50', 'Black Friday encerrada. Agora, areia por R$ 1.234,50.', '<p>Campanha encerrada</p><p>Areia por R$ 1.234,50</p>', 'A promoção não foi encerrada: areia por R$ 1.234,50', 'Preço histórico, aproveite: areia por R$ 1.234,50', 'Promoção encerrada em 24/12/2026, mas areia custa R$ 1.234,50 atualmente.', 'A areia, atualmente em promoção, foi anunciada por R$ 1.234,50 em 20/12/2026.', 'A areia hoje em oferta custou R$ 1.234,50 até 24/12/2026.', 'A areia foi anunciada por R$ 1.234,50 em 20/12/2026.', 'A areia custou R$ 1.234,50 até 20/12/2026.', 'A areia custou R$ 1.234,50 na promoção encerrada em 24/12/2026', 'A areia nunca custou R$ 1.234,50 até 24/12/2026', 'A areia custou R$ 1.234,50 até 24/12/2026 e segue assim', 'A areia custou R$ 1.234,50 até 24/12/2027', 'Em dezembro de 2026 a areia esteve por R$ 1.234,50', 'Areia por R$ 1.234,50. Promoção encerrada em 24/12/2026.']) {
    assert.equal(foraDosMarcadores(texto, '/x/', com({ inicio: '2026-12-08', fim: '2026-12-24' })).length, 1, 'histórico falso, deveria recusar: ' + texto);
  }
  for (const texto of ['A areia custou R$ 1.234,50 até 24/12/2026', 'A areia foi anunciada por R$ 1.234,50 até 24/12/2026.', '<p>A areia esteve por <b>R$ 1.234,50</b> no Pix ou dinheiro até 24/12/2026.</p><p>Consulte o preço.</p>', '<meta name="description" content="Areia custou R$ 1.234,50 até 24/12/2026."><meta name="x" content="y">', 'Tinta por R$ 1.234,50', 'Areia por R$ 11.234,50', 'Areia por R$ 1.234,501']) {
    assert.equal(foraDosMarcadores(texto, '/x/', com({ inicio: '2026-12-08', fim: '2026-12-24' })).length, 0, 'não deveria recusar: ' + texto);
  }
  // Campanha nova, sem página própria: o cartão automático também leva prazo e troca no navegador.
  const novo = aplicar('<head></head><body><!--campanhas:novas--></body>', com({ pagina: '' }), '/ofertas/').html;
  assert.match(novo, /<div data-campanha="teste" data-ate="\d+"[^>]*>[\s\S]*1\.234,50[\s\S]*<template>[\s\S]*PROMOÇÃO ENCERRADA[\s\S]*<\/template><\/div><script>nzCamp\(/);
  assert.match(novo, /window\.nzCamp=/);
  const ld = aplicar('<head><!--campanha:teste--><script type="application/ld+json">{"n":"{{produto}}"}</script><!--encerrada--><script type="application/ld+json">{}</script><!--/campanha--></head><body></body>', com({ produto: 'Areia "A" & B' }), '/').html;
  assert.equal(JSON.parse(ld.match(/json">(.*?)<\/script>/)[1]).n, 'Areia "A" & B');
  // Encerrada antes do prazo pelo painel: o site inteiro passa ao histórico no mesmo deploy.
  const cedo = path.join(temp, 'encerrada'), arqCedo = path.join(cedo, `content/campanhas/${id}.json`);
  fs.writeFileSync(arqCedo, JSON.stringify({ ...dados, status: 'encerrada', atualizado: dados.inicio }));
  await montarDeNovo(cedo, dados.inicio + 'T12:00:00-03:00');
  for (const p of extractPages(path.join(cedo, 'dist'))) {
    const html = fs.readFileSync(path.join(cedo, 'dist', p.url, p.url.endsWith('.html') ? '' : 'index.html'), 'utf8');
    assert.ok(!html.includes('data-ate='), p.url + ': campanha encerrada antes do prazo ainda anunciada');
    if (html.includes(preco)) assert.doesNotMatch(p.mainText, anuncio, p.url + ': campanha encerrada antes do prazo ainda anunciada');
  }
  // Virada: o aviso de atraso compara o carimbo do build com o estado correto na data.
  const servir = html => new Promise(ok => { const s = http.createServer((_q, r) => r.end(html)); s.listen(0, '127.0.0.1', () => ok(s)); });
  const virou = async (html, quando) => { const s = await servir(html); try { return (await promisify(execFile)(process.execPath, ['scripts/campanha-virou.mjs', 'http://127.0.0.1:' + s.address().port + '/'], { cwd: raiz, env: { ...process.env, NARCISO_AGORA: quando } })).stdout.trim(); } finally { s.close(); } };
  const vigente = ler(antes, '/ofertas/'), diaSeguinte = new Date(fim + 6e4).toISOString();
  assert.equal(await virou(vigente, dados.fim + 'T12:00:00-03:00'), 'nao', 'no prazo não há virada');
  assert.equal(await virou(vigente, diaSeguinte), 'sim', 'página vencida no ar deve pedir deploy');
  assert.equal(await virou('<p>Cimento por ' + preco + '</p>', diaSeguinte), 'sim', 'página anterior às campanhas, sem carimbo, deve pedir deploy');
  assert.equal(await virou(ler(depois, '/ofertas/'), diaSeguinte), 'nao', 'depois do deploy não repete o pedido');
  assert.equal(await virou(vigente, new Date(fim + 5 * 864e5).toISOString()), 'nao', 'viradas antigas não geram pedidos');
  // Artigo do CMS com o preço escrito à mão interrompe o build, e a versão anterior do site continua no ar.
  const artigo = path.join(temp, 'vigente/content/artigos/teste-preco-solto.json');
  fs.writeFileSync(artigo, JSON.stringify({ title: 'Artigo de teste', slug: 'teste-preco-solto', published: true, date: '2026-12-10', meta_title: 'Artigo de teste', description: 'Descrição de teste com tamanho suficiente para passar na validação.', excerpt: 'Resumo', body: 'O cimento está por ' + preco + ' na loja. ' + 'Texto de teste. '.repeat(12) }));
  await assert.rejects(montarDeNovo(path.join(temp, 'vigente'), dados.fim + 'T12:00:00-03:00'), /fora dos marcadores/);
  // Tabela com linha incompleta também interrompe o build, em vez de publicar colunas trocadas.
  fs.writeFileSync(artigo, JSON.stringify({ ...JSON.parse(fs.readFileSync(artigo, 'utf8')), body: 'Texto de teste. '.repeat(12) + '\n\n| Serviço | Areia |\n| --- | --- |\n| Reboco |' }));
  await assert.rejects(montarDeNovo(path.join(temp, 'vigente'), dados.fim + 'T12:00:00-03:00'), /número de colunas/);
  // Nenhuma página do repositório tem preço de campanha escrito fora dos marcadores.
  const reais = lerCampanhas(raiz, Date.now());
  const soltas = pa.filter(p => p.url.endsWith('/')).flatMap(p => { const f = path.join(raiz, p.url, 'index.html'); return fs.existsSync(f) ? foraDosMarcadores(fs.readFileSync(f, 'utf8'), p.url, reais) : []; });
  assert.deepEqual(soltas, []);
  console.log(`Campanhas: ${pa.length} páginas conferidas antes e depois do prazo; ${citam.length} citam a oferta vigente e nenhuma a anuncia depois.`);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

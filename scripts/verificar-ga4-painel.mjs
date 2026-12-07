// Confere, sem enviar nenhum evento, as configurações do GA4 que a política de privacidade exige
// (docs/politica-campanhas-ga4.md, seção 10). O gtag.js publicado pelo Google embute a configuração EFETIVA da tag
// (a que roda no navegador do visitante); este script só baixa esse arquivo público e lê campos exatos.
// Não usa credenciais, não lê a API de administração e não altera nada.
//
// Uso: node scripts/verificar-ga4-painel.mjs
//   saída 0 = tudo OK; 1 = algo PENDENTE; 3 = nada pendente, mas algo INCONCLUSIVO; 2 = arquivo não baixado/lido.
// O Google guarda o arquivo em cache por até 15 minutos: rode de novo se acabou de mudar o painel.
//
// Regras de leitura (para não aprovar o que não foi comprovado):
//  - Cada verificação lê um campo exato de uma tag exata. Nada é aprovado por busca de texto solto.
//  - Tag desconhecida, tag repetida, campo com tipo inesperado ou formato não reconhecido = INCONCLUSIVO.
//  - Medição otimizada: quem emite cada evento automático é uma tag própria (__ccd_em_<recurso>). Evidência:
//    em 07/12/2026, ao desligar no painel as páginas por mudança no histórico, __ccd_em_page_view saiu do arquivo,
//    enquanto o campo genérico vtp_enableHistoryEvents de __ogt_auto_events continuou true. Os campos genéricos
//    são mostrados só como informação. Se o arquivo não usar emissores (__ccd_em_*), vale o campo genérico.
//  - A configuração da PROPRIEDADE (por exemplo, a coleta de dados fornecidos pelo usuário em Administrador ›
//    Coleta de dados) não aparece aqui. Este script mostra a configuração da TAG; as duas não se confundem.
import {pathToFileURL} from 'node:url';

export const ID = 'G-QGH5GMDCHL';
const KNOWN = new Set(['__ogt_auto_events', '__ogt_1p_data_v2', '__ccd_ga_first', '__set_product_settings', '__ccd_ga_regscope',
  '__ccd_em_download', '__ccd_em_scroll', '__ccd_em_video', '__ccd_em_page_view', '__ccd_em_outbound_click', '__ccd_em_form',
  '__ccd_em_site_search', '__ccd_conversion_marking', '__ccd_auto_redact', '__dest_ga', '__gct', '__ccd_ga_last']);

export function lerDados(js) {
  const start = js.indexOf('var data = ');
  const end = start < 0 ? -1 : js.indexOf('\n};', start);
  if (start < 0 || end < 0) return null;
  try { return JSON.parse(js.slice(start + 'var data = '.length, end + 2)); } catch (e) { return null; }
}

// Saída antecipada do modelo __ogt_1p_data_v2, como servido em 07/12/2026 (versão 2 da tag):
//   [50,"__ogt_1p_data_v2",[46,"a"], <declarações de função [50,...]>, [22,[28,[17,[15,"a"],"isEnabled"]],[46,[53,[2,[15,"a"],"gtmOnSuccess",[7]],[36]]]], ...]
// = function(a){ function o(){...} function p(){...} if (!a.isEnabled) { a.gtmOnSuccess(); return; } ... }
// O modelo é lido na ESTRUTURA do bloco "var data" (data.runtime, onde a tag procura a função pelo nome), nunca por
// busca de texto: modelo em outro campo, ausente ou repetido em data.runtime = não comprovado.
// Devolve true só se o modelo existir uma única vez e essa for a primeira instrução executável; senão, o motivo.
// Forma do arquivo servido: data.runtime só com declarações de primeiro nível ([50, nome, ...] funções e
// [52, nome, ...] módulos), nomes de texto e únicos. Qualquer outra instrução (por exemplo, um bloco que execute
// uma segunda declaração e a substitua) não é interpretada. Devolve true ou o motivo.
export function runtimeFormat(data) {
  const runtime = data && Array.isArray(data.runtime) ? data.runtime : null;
  if (!runtime) return 'data.runtime ausente ou ilegível';
  const decl = x => Array.isArray(x) && (x[0] === 50 || x[0] === 52) && typeof x[1] === 'string';
  if (!runtime.every(decl)) return 'data.runtime com instrução que não é declaração';
  const names = runtime.map(x => x[1]);
  if (new Set(names).size !== names.length) return 'data.runtime com nomes repetidos';
  return true;
}
const EARLY_EXIT = JSON.stringify([22, [28, [17, [15, 'a'], 'isEnabled']], [46, [53, [2, [15, 'a'], 'gtmOnSuccess', [7]], [36]]]]);
export function earlyExit(js) {
  const data = lerDados(js);
  const form = runtimeFormat(data);
  if (form !== true) return form;
  const runtime = data.runtime;
  // O nome do modelo só pode aparecer uma vez em todo o runtime, na própria declaração: nenhuma outra parte pode reatribuí-lo.
  if (JSON.stringify(runtime).split('"__ogt_1p_data_v2"').length - 1 !== 1) return 'nome do modelo citado fora da declaração';
  const found = runtime.filter(x => x[1] === '__ogt_1p_data_v2');
  if (!found.length) return 'modelo ausente de data.runtime';
  if (found.length > 1) return 'modelo repetido em data.runtime';
  const tpl = found[0];
  if (tpl[0] !== 50) return 'modelo com forma inesperada';
  if (JSON.stringify(tpl[2]) !== '[46,"a"]') return 'parâmetros do modelo inesperados';
  const first = tpl.slice(3).find(st => !(Array.isArray(st) && st[0] === 50));
  return JSON.stringify(first) === EARLY_EXIT ? true : 'primeira instrução não é a saída antecipada';
}

// Devolve [{nome, estado: 'OK'|'PENDENTE'|'INCONCLUSIVO', obrigatorio, evidencia, onde}].
export function avaliar(js) {
  const out = [];
  const add = (nome, estado, evidencia, onde, obrigatorio = true) => out.push({nome, estado, evidencia, onde, obrigatorio});
  const data = lerDados(js);
  const tags = data && data.resource && Array.isArray(data.resource.tags) ? data.resource.tags : null;
  if (!tags) {
    add('Formato do gtag.js reconhecido', 'INCONCLUSIVO', 'bloco "var data" ausente ou ilegível', 'conferir manualmente no painel');
    return out;
  }
  const by = name => tags.filter(t => t && t.function === name);
  const one = name => { const list = by(name); return list.length === 1 ? list[0] : (list.length ? 'repetida' : null); };

  // Formato: só tags conhecidas, a tag da propriedade presente uma única vez, nenhum destino adicional.
  const unknown = [...new Set(tags.map(t => t && t.function).filter(f => !KNOWN.has(f)))];
  const dest = by('__dest_ga');
  const ids = [...new Set((JSON.stringify(data.resource).match(/\b(?:AW|DC|GTM|GT|UA|G)-[A-Z0-9]{4,}\b/g) || []))];
  const otherIds = ids.filter(i => i !== ID);
  // Macros: cada uma na forma exata do arquivo publicado (função e conjunto de campos). Uma macro desconhecida,
  // mesmo sem referência, indica um formato que este verificador não leu: INCONCLUSIVO.
  const MACRO_KEYS = {__e: ['function'], __c: ['function', 'vtp_value'], __f: ['function', 'vtp_component'],
    __u: ['function', 'vtp_component', 'vtp_enableIgnoreEmptyQueryParam', 'vtp_enableMultiQueryKeys']};
  const allMacros = data.resource.macros;
  const macroOk = m => Boolean(m) && typeof m === 'object' && typeof m.function === 'string' &&
    Object.prototype.hasOwnProperty.call(MACRO_KEYS, m.function) && Object.keys(m).length === MACRO_KEYS[m.function].length &&
    MACRO_KEYS[m.function].every(k => Object.prototype.hasOwnProperty.call(m, k));
  const badMacros = Array.isArray(allMacros) ? allMacros.filter(m => !macroOk(m)) : null;
  const rt = runtimeFormat(data);
  const fmtNome = 'Só tags conhecidas, macros e data.runtime no formato publicado';
  if (unknown.length) add(fmtNome, 'INCONCLUSIVO', 'tags desconhecidas: ' + unknown.join(', '), 'avaliar cada tag nova antes de publicar');
  else if (!badMacros) add(fmtNome, 'INCONCLUSIVO', 'resource.macros ausente ou ilegível', 'conferir manualmente');
  else if (badMacros.length) add(fmtNome, 'INCONCLUSIVO', 'macros fora da forma publicada: ' + JSON.stringify(badMacros).slice(0, 200), 'avaliar antes de publicar');
  else if (rt !== true) add(fmtNome, 'INCONCLUSIVO', rt, 'avaliar antes de publicar');
  else add(fmtNome, 'OK', tags.length + ' tags conhecidas; ' + allMacros.length + ' macros na forma publicada; data.runtime só com declarações', '');
  const fns = tags.map(t => t && t.function);
  const dup = [...new Set(fns.filter((f, i) => fns.indexOf(f) !== i))];
  if (dup.length) add('Nenhuma tag repetida', 'INCONCLUSIVO', 'repetidas: ' + dup.join(', '), 'conferir a tag do Google');
  else add('Nenhuma tag repetida', 'OK', 'cada tag aparece uma vez', '');

  // Regras de ativação: uma tag só roda se uma regra a acrescentar ("add") num evento de carga da página
  // (gtm.init ou gtm.js). Qualquer outra forma de regra ou condição torna a leitura inconclusiva.
  const rules = Array.isArray(data.resource.rules) ? data.resource.rules : null;
  const preds = Array.isArray(data.resource.predicates) ? data.resource.predicates : [];
  const macros = Array.isArray(data.resource.macros) ? data.resource.macros : [];
  // Forma exata: qualquer propriedade a mais (convert_case_to, negate, ignore_case...) pode mudar o resultado da
  // comparação, então o predicado só tem function/arg0/arg1 e a macro de evento é exatamente {function: '__e'}.
  const onlyKeys = (o, keys) => Boolean(o) && typeof o === 'object' && !Array.isArray(o) &&
    Object.keys(o).length === keys.length && keys.every(k => Object.prototype.hasOwnProperty.call(o, k));
  const eventMacro = i => Number.isInteger(i) && onlyKeys(macros[i], ['function']) && macros[i].function === '__e';
  const loadPred = k => { const p = Number.isInteger(k) ? preds[k] : undefined; return onlyKeys(p, ['function', 'arg0', 'arg1']) && p.function === '_eq' &&
    Array.isArray(p.arg0) && p.arg0.length === 2 && p.arg0[0] === 'macro' && eventMacro(p.arg0[1]) && (p.arg1 === 'gtm.init' || p.arg1 === 'gtm.js'); };
  // Forma estrita, a do arquivo publicado: cada regra = exatamente um ["if", k] com UM predicado de carga e um
  // ["add", ...] com índices de tags existentes. Qualquer outra forma (if com várias condições, add sem if,
  // índice inexistente, cláusulas extras) não é interpretada.
  const validIdx = i => Number.isInteger(i) && i >= 0 && i < tags.length;
  const rulesOk = Boolean(rules) && preds.every((_, k) => loadPred(k)) && rules.every(rule => Array.isArray(rule) && rule.length === 2 &&
    Array.isArray(rule[0]) && rule[0].length === 2 && rule[0][0] === 'if' && loadPred(rule[0][1]) &&
    Array.isArray(rule[1]) && rule[1].length >= 2 && rule[1][0] === 'add' && rule[1].slice(1).every(validIdx));
  if (rulesOk) add('Regras de ativação reconhecidas', 'OK', (rules || []).length + ' regras, só por carga da página', '');
  else add('Regras de ativação reconhecidas', 'INCONCLUSIVO', 'regra ou condição em formato não reconhecido', 'conferir manualmente');
  // 'sim' = acrescentada por uma regra de carga; 'nao' = nenhuma regra a acrescenta; 'inconclusivo' = regras desconhecidas.
  const active = tag => {
    if (!rulesOk) return 'inconclusivo';
    const idx = tags.indexOf(tag);
    return rules.some(rule => rule.some(c => c[0] === 'add' && c.slice(1).indexOf(idx) !== -1)) ? 'sim' : 'nao';
  };
  if (dest.length !== 1 || dest[0].vtp_destinationId !== ID) add('Destino único ' + ID, 'INCONCLUSIVO', dest.length + ' tags __dest_ga', 'conferir a tag do Google');
  else if (otherIds.length) add('Destino único ' + ID, 'PENDENTE', 'outros destinos na tag: ' + otherIds.join(', '), 'Tag do Google › Destinos (Google Ads, GTM etc.)');
  else add('Destino único ' + ID, 'OK', 'nenhum outro destino (Google Ads, GTM, Floodlight)', '');

  // Medição otimizada: emissor próprio quando o arquivo usa emissores; senão, o campo genérico.
  const auto = one('__ogt_auto_events');
  const usesEmitters = tags.some(t => t && /^__ccd_em_/.test(t.function));
  const emitter = (nome, fn, field, onde, obrigatorio = true) => {
    const list = by(fn);
    const generic = auto && auto !== 'repetida' ? auto[field] : undefined;
    const info = field + '=' + (generic === undefined ? 'ausente' : generic);
    if (auto === 'repetida') return add(nome, 'INCONCLUSIVO', '__ogt_auto_events repetida', onde, obrigatorio);
    if (list.length) return add(nome, 'PENDENTE', 'emissor ' + fn + ' presente (' + info + ')', onde, obrigatorio);
    // Os três campos obrigatórios existem na estrutura publicada de __ogt_auto_events; a pesquisa no site não tem campo genérico.
    if (usesEmitters && obrigatorio && typeof generic !== 'boolean') return add(nome, 'INCONCLUSIVO', 'emissor ausente, mas ' + info + ' na tag __ogt_auto_events: estrutura incompleta', onde, obrigatorio);
    if (usesEmitters) return add(nome, 'OK', 'emissor ' + fn + ' ausente, com os demais emissores presentes (lido também: ' + info + ')', '', obrigatorio);
    if (generic === false) return add(nome, 'OK', info, '', obrigatorio);
    if (generic === true) return add(nome, 'PENDENTE', info, onde, obrigatorio);
    return add(nome, 'INCONCLUSIVO', 'sem emissores e ' + info, onde, obrigatorio);
  };
  emitter('Cliques de saída automáticos desligados', '__ccd_em_outbound_click', 'vtp_enableOutboundClick', 'Fluxo de dados › Medição otimizada › Cliques de saída');
  emitter('Interações com formulários desligadas', '__ccd_em_form', 'vtp_enableForm', 'Fluxo de dados › Medição otimizada › Interações com formulários');
  emitter('Páginas por mudança no histórico desligadas', '__ccd_em_page_view', 'vtp_enableHistoryEvents', 'Fluxo de dados › Medição otimizada › Visualizações de página › Mudanças no histórico');
  emitter('Pesquisa no site desligada', '__ccd_em_site_search', 'vtp_enableSiteSearch', 'Fluxo de dados › Medição otimizada › Pesquisa no site', false);

  // Dados fornecidos pelo usuário NA TAG. Três situações distintas:
  //  - DESATIVADA: vtp_isEnabled=false E o modelo servido da tag (__ogt_1p_data_v2) tem, como primeira instrução
  //    executável, a saída antecipada "se !isEnabled: gtmOnSuccess(); return". Nesse caso a detecção automática
  //    (isAutoEnabled, detectUserProvidedData) nunca é lida, e a ausência de vtp_isAutoEnabled é esperada.
  //    Sem essa saída comprovada no código servido, vtp_isEnabled=false sozinho é INCONCLUSIVO.
  //  - NÃO CARREGADA: a tag inteira ausente. Sem nenhum campo lido, não há evidência da configuração: INCONCLUSIVO.
  //  - Com vtp_isEnabled=true: vtp_isAutoEnabled precisa ser false (booleano); true = PENDENTE.
  const pii = one('__ogt_1p_data_v2');
  const piiNome = 'Detecção automática de dados do usuário desligada na tag';
  const piiOnde = 'Tag do Google › Configurações › dados fornecidos pelo usuário (detecção automática)';
  if (pii === 'repetida') add(piiNome, 'INCONCLUSIVO', '__ogt_1p_data_v2 repetida', piiOnde);
  else if (!pii) add(piiNome, 'INCONCLUSIVO', 'não carregada: a tag __ogt_1p_data_v2 está ausente; sem campo lido, a configuração não é comprovada', piiOnde);
  else if (typeof pii.vtp_isEnabled !== 'boolean') add(piiNome, 'INCONCLUSIVO', 'vtp_isEnabled ausente ou com tipo inesperado', piiOnde);
  else if (pii.vtp_isEnabled === false) {
    const guard = earlyExit(js);
    if (guard === true) add(piiNome, 'OK', 'desativada: vtp_isEnabled=false, e o modelo da tag encerra antes de ler a detecção automática' +
      (pii.vtp_isAutoEnabled === undefined ? ' (vtp_isAutoEnabled ausente, como esperado)' : ''), '');
    else add(piiNome, 'INCONCLUSIVO', 'vtp_isEnabled=false, mas a saída antecipada não foi comprovada no modelo servido (' + guard + ')', piiOnde);
  }
  else if (typeof pii.vtp_isAutoEnabled !== 'boolean') add(piiNome, 'INCONCLUSIVO', 'vtp_isEnabled=true e vtp_isAutoEnabled ausente ou com tipo inesperado', piiOnde);
  else if (pii.vtp_isAutoEnabled === false) add(piiNome, 'OK', 'vtp_isEnabled=true, vtp_isAutoEnabled=false', '');
  else add(piiNome, 'PENDENTE', 'vtp_isEnabled=true, vtp_isAutoEnabled=true' +
    ['Email', 'Phone', 'Address'].map(k => ', auto' + k + '=' + pii['vtp_auto' + k + 'Enabled']).join(''), piiOnde);

  // Ocultação: campos exatos da tag de ocultação.
  const red = one('__ccd_auto_redact');
  const redOnde = 'Fluxo de dados › Ocultar dados';
  if (red === 'repetida') {
    add('Ocultação de e-mail ligada', 'INCONCLUSIVO', '__ccd_auto_redact repetida', redOnde);
    add('Ocultação do parâmetro de consulta "text"', 'INCONCLUSIVO', '__ccd_auto_redact repetida', redOnde);
  } else {
    const on = red ? active(red) : 'nao';
    // A ocultação é registrada por destino (vtp_instanceDestinationId) e aplicada aos envios desse destino:
    // sem o ID exato da propriedade, a regra pode rodar sem proteger os envios a G-QGH5GMDCHL.
    const forUs = Boolean(red) && red.vtp_instanceDestinationId === ID;
    const redState = ok => on === 'inconclusivo' ? 'INCONCLUSIVO' : (ok && on === 'sim' && forUs ? 'OK' : 'PENDENTE');
    const ativ = red ? ' (tag ' + (on === 'sim' ? 'ativada na carga da página' : on === 'nao' ? 'NÃO ativada por nenhuma regra' : 'com ativação não reconhecida') +
      (forUs ? ', destino ' + ID : ', destino ' + JSON.stringify(red.vtp_instanceDestinationId) + ' ≠ ' + ID) + ')' : '';
    if (!red) add('Ocultação de e-mail ligada', 'PENDENTE', 'tag de ocultação ausente', redOnde + ' › E-mail');
    else add('Ocultação de e-mail ligada', redState(red.vtp_redactEmail === true), 'vtp_redactEmail=' + JSON.stringify(red.vtp_redactEmail) + ativ, redOnde + ' › E-mail');
    const raw = red ? red.vtp_redactQueryParams : undefined;
    if (!red || raw === undefined) add('Ocultação do parâmetro de consulta "text"', 'PENDENTE', 'nenhum parâmetro de consulta configurado', redOnde + ' › Parâmetros de consulta');
    else if (typeof raw !== 'string') add('Ocultação do parâmetro de consulta "text"', 'INCONCLUSIVO', 'vtp_redactQueryParams com tipo inesperado: ' + typeof raw, redOnde);
    else {
      // Mesma leitura da tag: divide por vírgula, sem aparar espaços nem mudar maiúsculas (" text" não é "text").
      const list = raw.split(',');
      const rec = ['nome', 'name', 'email', 'e-mail', 'telefone', 'tel', 'phone', 'whatsapp', 'q', 's', 'search', 'query', 'busca'].filter(k => list.indexOf(k) === -1);
      add('Ocultação do parâmetro de consulta "text"', redState(list.indexOf('text') !== -1), 'lista: ' + JSON.stringify(list) + ativ, redOnde + ' › Parâmetros de consulta (sem espaços: "text,nome,q")');
      add('Demais parâmetros recomendados ocultados', rec.length ? 'PENDENTE' : redState(true), rec.length ? 'faltam: ' + rec.join(', ') : 'todos' + ativ, redOnde + ' › Parâmetros de consulta', false);
    }
  }
  // Formato duvidoso contamina tudo: nenhuma verificação fica OK se a leitura do arquivo não for confiável.
  const formato = [fmtNome, 'Nenhuma tag repetida', 'Regras de ativação reconhecidas', 'Destino único ' + ID];
  if (out.some(c => formato.indexOf(c.nome) !== -1 && c.estado === 'INCONCLUSIVO')) {
    out.forEach(c => { if (c.estado === 'OK' && formato.indexOf(c.nome) === -1) { c.estado = 'INCONCLUSIVO'; c.evidencia += ' — formato do arquivo não confiável'; } });
  }
  return out;
}

async function main() {
  let js;
  try {
    const res = await fetch('https://www.googletagmanager.com/gtag/js?id=' + ID, {headers: {'cache-control': 'no-cache'}});
    if (!res.ok) throw Error('HTTP ' + res.status);
    js = await res.text();
  } catch (e) { console.error('Não foi possível baixar o gtag.js (' + e.message + ').'); process.exit(2); }
  const r = avaliar(js);
  for (const c of r) {
    const tag = c.estado.padEnd(13);
    console.log(tag + c.nome + (c.obrigatorio ? '' : ' (recomendado)') + '\n             ' + c.evidencia + (c.estado === 'OK' ? '' : '  →  ' + c.onde));
  }
  console.log('\nEsta é a configuração efetiva da TAG. A da propriedade (Administrador) não aparece aqui.');
  console.log('Confirmação final: auditoria das requisições interceptadas (docs/politica-campanhas-ga4.md, seção 12).');
  const req = r.filter(c => c.obrigatorio);
  process.exit(req.some(c => c.estado === 'PENDENTE') ? 1 : req.some(c => c.estado === 'INCONCLUSIVO') ? 3 : 0);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

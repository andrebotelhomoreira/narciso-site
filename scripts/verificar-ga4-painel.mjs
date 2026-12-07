// Confere, sem enviar nenhum evento, as configurações do painel do GA4 que a política de privacidade exige
// (docs/politica-campanhas-ga4.md, seção 10). O gtag.js publicado pelo Google embute a configuração atual da
// propriedade; este script só baixa esse arquivo público e lê as chaves. Não usa credenciais nem altera nada.
// Uso: node scripts/verificar-ga4-painel.mjs        (sai com código 1 se algo obrigatório estiver pendente)
// O Google guarda o arquivo em cache por até 15 minutos: rode de novo se acabou de mudar o painel.
const ID = 'G-QGH5GMDCHL';
const res = await fetch('https://www.googletagmanager.com/gtag/js?id=' + ID, {headers: {'cache-control': 'no-cache'}});
if (!res.ok) { console.error('Não foi possível baixar o gtag.js (' + res.status + ').'); process.exit(2); }
const js = await res.text();
// Lê o bloco de dados do contêiner ("var data = {...};") e as tags configuradas.
const start = js.indexOf('var data = ');
const end = js.indexOf('\n};', start);
let data;
try { data = JSON.parse(js.slice(start + 'var data = '.length, end + 2)); } catch (e) { console.error('Formato do gtag.js não reconhecido; confira manualmente no painel.'); process.exit(2); }
const tags = (data.resource && data.resource.tags) || [];
const tag = name => tags.find(t => t.function === name);
const auto = tag('__ogt_auto_events') || {};
const pii = tag('__ogt_1p_data_v2');
const flat = JSON.stringify(data.resource || {});
const redactKeys = [...new Set([...flat.matchAll(/"(vtp_[A-Za-z]*[Rr]edact[A-Za-z]*)":("[^"]*"|\[[^\]]*\]|true|false)/g)].map(m => m[1] + '=' + m[2].slice(0, 120)))];
const queryRedaction = redactKeys.find(k => !/redactEmail/.test(k) && /(^|[^a-z])text([^a-z]|$)/i.test(k));
const checks = [
  ['Cliques de saída automáticos desligados', auto.vtp_enableOutboundClick === false, 'Medição otimizada › Cliques de saída'],
  ['Interações com formulários desligadas', auto.vtp_enableForm === false, 'Medição otimizada › Interações com formulários'],
  ['Coleta automática de dados fornecidos pelo usuário desligada', !pii || pii.vtp_isAutoEnabled === false || pii.vtp_isEnabled === false, 'Administrador › Coleta de dados › Coleta de dados fornecidos pelo usuário (detecção automática)'],
  ['Ocultação de e-mail ligada', /vtp_redactEmail=true/.test(redactKeys.join(' ')), 'Fluxo de dados › Ocultar dados › E-mail'],
  ['Ocultação do parâmetro de consulta "text"', Boolean(queryRedaction), 'Fluxo de dados › Ocultar dados › Parâmetros de consulta']
];
let pend = 0;
for (const [nome, ok, onde] of checks) { console.log((ok ? 'OK       ' : 'PENDENTE ') + nome + (ok ? '' : '  →  ' + onde)); if (!ok) pend++; }
console.log('\nChaves de ocultação encontradas: ' + (redactKeys.join(' | ') || 'nenhuma'));
console.log('Medição otimizada: ' + Object.entries(auto).filter(([k]) => /^vtp_enable/.test(k)).map(([k, v]) => k.slice(10) + '=' + v).join(' '));
if (pii) console.log('Dados fornecidos pelo usuário: ' + Object.entries(pii).filter(([k]) => /^vtp_(is|auto)/.test(k) && typeof pii[k] === 'boolean').map(([k, v]) => k.slice(4) + '=' + v).join(' '));
process.exit(pend ? 1 : 0);

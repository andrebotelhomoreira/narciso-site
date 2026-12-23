// Diz se o site publicado está atrasado em relação às campanhas: oferta vencida ainda no HTML, ou oferta iniciada que não apareceu.
// Compara o carimbo que o build grava em /ofertas/ com o estado correto agora. Página sem carimbo também conta como atrasada.
// Uso: node scripts/campanha-virou.mjs [--esperar] [endereço]. Com --esperar, aguarda a virada que cair nos próximos 50 minutos.
// Usado em .github/workflows/campanhas.yml.
import { agora, lerCampanhas } from './lib/campanhas.mjs';
const url = process.argv.slice(2).find(a => !a.startsWith('--')) || 'https://narcisomaterial.com.br/ofertas/';
const tres = 3 * 864e5, automaticas = t => lerCampanhas(process.cwd(), t).filter(c => c.status === 'automatico');
if (process.argv.includes('--esperar')) {
  const falta = Math.min(...automaticas(agora()).flatMap(c => [c.de, c.ate + 1]).map(v => v - agora()).filter(d => d > 0));
  if (falta <= 50 * 6e4) await new Promise(r => setTimeout(r, falta + 1000));
}
const t = agora();
// Só olha viradas dos últimos três dias: um build com defeito não gera pedidos para sempre.
const viradas = automaticas(t).filter(c => (t >= c.de && t - c.de < tres) || (t > c.ate && t - c.ate <= tres));
let atrasada = false;
if (viradas.length) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'cache-control': 'no-cache' } });
  if (!r.ok) throw Error('Página de ofertas respondeu ' + r.status);
  const carimbo = (await r.text()).match(/<!--estado-campanhas ([^>]*)-->/)?.[1].trim().split(' ') ?? [];
  atrasada = viradas.some(c => !carimbo.includes(c.id + '=' + c.fase));
}
console.log(atrasada ? 'sim' : 'nao');

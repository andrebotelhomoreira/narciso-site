// Dados da loja, CSP, cache versionado e WhatsApp com contexto, conferidos no build pronto.
// Uso: node scripts/build-blog.mjs && node scripts/test-loja-seguranca.mjs [dist]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {aplicarLoja,entidade,FAIXAS,lerFaixas,lerLoja} from "./lib/loja.mjs";
import {hash,paginas,scriptsEmbutidos} from "./lib/seguranca.mjs";

const dist=process.argv[2]||"dist",cabecalhos=fs.readFileSync(path.join(dist,"_headers"),"utf8");
const csp=cabecalhos.match(/Content-Security-Policy-Report-Only: (.+)/)[1];
assert.ok(!/Content-Security-Policy:/.test(cabecalhos),"CSP deve continuar em observação até a aprovação");
assert.ok(!/script-src[^;]*unsafe/.test(csp),"script-src sem unsafe-*");
assert.ok(/connect-src[^;]*https:\/\/www\.google\.com/.test(csp),"CSP: falta o caminho reserva do GA4");
let scripts=0,versoes=new Set();
for(const f of paginas(dist)){
 const html=fs.readFileSync(f,"utf8"),onde=path.relative(dist,f),semScript=html.replace(/<script[\s\S]*?<\/script>/g,"");
 for(const s of scriptsEmbutidos(html)){scripts++;assert.ok(csp.includes(hash(s)),onde+": script embutido fora da CSP")}
 assert.ok(!/<[a-z][^>]*\son[a-z]+=/i.test(semScript),onde+": evento embutido no HTML");
 assert.ok(!/href="javascript:/i.test(html),onde+": javascript:");
 assert.ok(!/<iframe|<style/i.test(semScript),onde+": iframe ou <style>");
 assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html),onde+": fonte externa");
 for(const [,u] of html.matchAll(/<(?:script|link|img)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]+)"/g))assert.ok(u.startsWith("https://narcisomaterial.com.br/"),onde+": recurso externo "+u);
 for(const [,u] of html.matchAll(/(?:src|href)="(\/v\/[^"]+)"/g))versoes.add(u);
 assert.ok(!/(?:src|href)="\/assets\/[^"]+\.(?:css|js|woff2)"/.test(html),onde+": CSS, JS ou fonte sem versão");
 assert.ok(!html.includes('href="https://wa.me/5527999259494"'),onde+": WhatsApp sem mensagem");
 assert.ok(!/<!--(?:loja:|faixa|campanha|destaque)/.test(html),onde+": marcador publicado");
}
for(const u of versoes)assert.ok(fs.existsSync(path.join(dist,u)),"arquivo versionado ausente: "+u);
for(const f of fs.readdirSync(path.join(dist,"v"),{recursive:true}).filter(f=>f.endsWith(".css")))
 for(const [,u] of fs.readFileSync(path.join(dist,"v",f),"utf8").matchAll(/url\((\/[^)]+)\)/g))assert.ok(fs.existsSync(path.join(dist,u)),f+": "+u);

// Loja: sem confirmação, nada aparece; com confirmação, texto e JSON-LD saem do mesmo dado.
const M='<!--loja:horario-->|<!--loja:horario-fato-->|<!--loja:foto-fachada-->|<!--loja:foto-interior-->',faixas=lerFaixas(".");
const raiz=fs.mkdtempSync(path.join(process.env.TEMP||process.env.TMPDIR||"/tmp","narciso-loja-"));
try{
 fs.mkdirSync(path.join(raiz,"content"));fs.mkdirSync(path.join(raiz,"assets"));fs.copyFileSync("assets/nivelamento.webp",path.join(raiz,"assets/foto.webp"));
 const base=JSON.parse(fs.readFileSync("content/loja.json","utf8")),ler=d=>{fs.writeFileSync(path.join(raiz,"content/loja.json"),JSON.stringify({...base,...d}));return lerLoja(raiz)};
 const dias=["segunda","terça","quarta","quinta","sexta"],horario=[{rotulo:"Segunda a sexta",dias,abre:"08:00",fecha:"11:30"},{rotulo:"Segunda a sexta",dias,abre:"13:30",fecha:"17:00"}];
 assert.equal(aplicarLoja(M,ler({horario_confirmado:false,horario}),faixas),"|||");
 const cheia=ler({horario_confirmado:true,horario,foto_fachada:"/assets/foto.webp",foto_fachada_descricao:'Fachada "teste"'}),html=aplicarLoja(M,cheia,faixas);
 assert.ok(html.includes("Segunda a sexta, 8h às 11h30 e 13h30 às 17h"));
 assert.ok(html.includes('alt="Fachada &quot;teste&quot;"')&&/width="\d+" height="\d+"/.test(html));
 const ficha=l=>JSON.parse(entidade('<script type="application/ld+json">{"@type":"HardwareStore","@id":"https://narcisomaterial.com.br/#loja","image":"x"}</script>',l).match(/>(.*)</)[1]);
 assert.equal(ficha(cheia).openingHoursSpecification.length,2);assert.equal(ficha(cheia).image.length,2);
 assert.equal(ficha(ler({})).openingHoursSpecification,undefined);
 for(const d of [{faixa:"x"},{horario_confirmado:true,horario:[]},{horario_confirmado:true,horario:[{...horario[0],abre:"18:00"}]},{horario_confirmado:true,horario:[{...horario[0],dias:["feriado"]}]},{foto_fachada:"/assets/nao.webp"},{foto_fachada:"/assets/foto.webp",foto_fachada_descricao:""}])assert.throws(()=>ler(d),/Loja/);
 for(const f of FAIXAS){const h=aplicarLoja("<!--faixa-->",ler({faixa:f}),faixas);assert.equal((h.match(/id="offersTitle"/g)||[]).length,1,f);assert.ok(!/R\$|grátis|desconto|frete/i.test(h),f+": condição comercial na faixa permanente")}
}finally{fs.rmSync(raiz,{recursive:true})}
const home=fs.readFileSync(path.join(dist,"index.html"),"utf8");
if(!lerLoja(".").linhas.length)assert.ok(!/openingHours|<dt>Horário/.test(home),"horário publicado sem confirmação");
console.log("Loja e segurança: "+paginas(dist).length+" páginas, "+scripts+" scripts embutidos cobertos pela CSP, "+versoes.size+" arquivos versionados, horário e fotos só com confirmação.");

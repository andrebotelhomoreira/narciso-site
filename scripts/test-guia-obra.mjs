import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const js=fs.readFileSync("dist/assets/calculadoras.js","utf8");
const cases=[
["pisos",{l:5,w:4,p:10,c:2},["20 m² de área","22 m² com perdas","11 caixas inteiras"]],
["tijolos",{l:5,h:2.8,a:2,bw:19,bh:19,j:1,p:10},["12 m² de parede líquida","25 tijolos por m² sem perdas","330 tijolos estimados"]],
["tinta",{a:40,d:2,r:10,p:10,c:3.6},["8,8 litros estimados","3 embalagens inteiras"]],
["concreto",{l:5,w:4,h:10,p:5},["2 m³ de volume geométrico","2,1 m³ com margem"]],
["argamassa",{a:20,r:5,p:10,c:20},["110 kg estimados","6 sacos inteiros"]]
];
const CONTATO="https://wa.me/5527999259494?text=contato";
function run(slug,values,valid=true){
 const el=()=>({textContent:"",children:[],append(...x){this.children.push(...x)}});
 const out=el(),quote={href:CONTATO},handlers={};
 const form={dataset:{calc:slug},querySelector(s){return s===".obra-result"?out:quote},reportValidity(){return valid},addEventListener(k,f){handlers[k]=f}};
 const document={querySelectorAll(){return [form]},createElement:el};
 vm.runInNewContext(js,{document,FormData:class{constructor(){return Object.entries(values)}}});
 return {out,quote,handlers,rows:out.children.map(p=>p.children.map(x=>typeof x==="string"?x:x.textContent).join(""))};
}
for(const [slug,values,expected] of cases){
 const result=run(slug,values);assert.deepEqual(result.rows,expected,slug);assert.ok(result.quote.href.startsWith("https://wa.me/5527999259494?text="));assert.ok(decodeURIComponent(result.quote.href).includes(expected.at(-1)));result.handlers.input();assert.equal(result.quote.href,CONTATO);
 const html=fs.readFileSync("dist/calculadoras/"+slug+"/index.html","utf8");assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes('data-calc="'+slug+'"'));assert.ok(html.includes('https://narcisomaterial.com.br/calculadoras/'+slug+'/'));
}
assert.match(run("tijolos",{l:1,h:1,a:2,bw:19,bh:19,j:1,p:10}).out.textContent,/aberturas/);
assert.equal(run("pisos",{l:5,w:4,p:10,c:0},false).quote.href,CONTATO);
// Tabelas de consulta: cada número da página é recalculado.
const num=s=>Number(s.replace(/\./g,"").replace(",",".").match(/[\d.]+/)[0]);
const tabelas={concreto:(l,c)=>num(l)/100*num(c),argamassa:(l,c)=>num(l)*num(c),pisos:(l,c)=>num(l)*(1+num(c)/100),tinta:(l,c)=>num(l)*num(c)/10,tijolos:(l,c)=>{const [w,h]=l.match(/\d+/g).map(Number);return num(c)/((w+1)*(h+1)/1e4)}};
for(const [slug,conta] of Object.entries(tabelas)){
 const t=fs.readFileSync("dist/calculadoras/"+slug+"/index.html","utf8").match(/<table class="numeros">[\s\S]*?<\/table>/)[0];
 const colunas=[...t.matchAll(/<th scope="col">([^<]+)/g)].map(m=>m[1]).slice(1);
 for(const [,rotulo,celulas] of t.matchAll(/<th scope="row">([^<]+)<\/th>(.*?)<\/tr>/g))[...celulas.matchAll(/<td>([^<]+)/g)].forEach((m,i)=>assert.ok(Math.abs(num(m[1])-conta(rotulo,colunas[i]))<.051,slug+" "+rotulo+" "+colunas[i]+": "+m[1]));
}
const sitemap=fs.readFileSync("dist/sitemap.xml","utf8");
// Inventário editorial: cobre automaticamente qualquer artigo publicado pelo Pages CMS, hoje ou no futuro.

const tijolosHtml=fs.readFileSync("dist/calculadoras/tijolos/index.html","utf8");
for(const phrase of ["Quantos tijolos por metro quadrado?","25 unidades por m²","330 peças com a margem ilustrativa de 10%","Como medir várias paredes e descontar aberturas","A calculadora inclui argamassa?"])assert.ok(tijolosHtml.includes(phrase),"conteúdo da calculadora: "+phrase);
for(const href of ["/calculadoras/","/materiais/construcao-alvenaria/","/blog/lista-de-materiais-para-reforma/","/blog/area-gourmet-simples-e-barata/"])assert.ok(tijolosHtml.includes('href="'+href+'"'),"link da calculadora: "+href);
// A data vem do conteúdo (scripts/lib/indexacao.mjs): nunca anterior à última revisão conhecida.
const lastmod=url=>(sitemap.split("<loc>"+url+"</loc><lastmod>")[1]||"").slice(0,10);
assert.ok(lastmod("https://narcisomaterial.com.br/calculadoras/tijolos/")>="2026-12-24","lastmod: tijolos");

const articles=fs.readdirSync("content/artigos").filter(f=>f.endsWith(".json")).map(f=>({slug:f.slice(0,-5),...JSON.parse(fs.readFileSync("content/artigos/"+f,"utf8"))}));
const published=articles.filter(a=>a.published===true);
for(const article of published){
 const {slug}=article;
 assert.ok(fs.existsSync("dist/blog/"+slug+"/index.html"),slug);
 const canonical="https://narcisomaterial.com.br/blog/"+slug+"/";
 assert.ok(sitemap.includes(canonical),slug);
 const html=fs.readFileSync("dist/blog/"+slug+"/index.html","utf8");
 const schemaOpen='<script type="application/ld+json">';
 const schemaStart=html.indexOf(schemaOpen);
 const schemaEnd=html.indexOf("</script>",schemaStart);
 assert.ok(schemaStart>=0&&schemaEnd>schemaStart,"JSON-LD ausente: "+slug);
 const graph=JSON.parse(html.slice(schemaStart+schemaOpen.length,schemaEnd));
 const post=graph["@graph"].find(item=>item["@type"]==="BlogPosting");
 assert.ok(post,"BlogPosting ausente: "+slug);
 assert.equal(post.datePublished,article.date,"datePublished: "+slug);
 assert.equal(post.dateModified,article.updated||article.date,"dateModified: "+slug);
 // Artigo com data futura entra no sitemap com a data de hoje.
 const revisado=article.updated||article.date,hoje=new Date(Date.now()-108e5).toISOString().slice(0,10);
 assert.ok(lastmod(canonical)>=(revisado<hoje?revisado:hoje),"lastmod: "+slug);
 if(article.updated&&article.updated!==article.date)assert.ok(html.includes("Atualizado em"),"data de atualização visível: "+slug);
 // Tabelas do Markdown: todas viram tabela de verdade, com legenda, e nenhuma sobra como texto.
 const tabelas=(article.body.match(/^\|(?:\s*:?-{2,}:?\s*\|)+\s*$/gm)||[]).length;
 assert.equal(html.split('<div class="tabela"><table class="numeros">').length-1,tabelas,"tabelas do artigo: "+slug);
 assert.equal(html.split("<caption>").length-1,(article.body.match(/^Tabela: /gm)||[]).length,"legendas das tabelas: "+slug);
 assert.ok(!/<p>\|/.test(html),"tabela publicada como texto: "+slug);
 // Imagem gerada por IA é declarada na legenda visível; a prévia do link usa a imagem para redes.
 if(article.cover_caption)assert.ok(html.includes('<figcaption class="legenda">'+article.cover_caption+"</figcaption>"),"legenda da capa: "+slug);
 assert.ok(html.includes('<meta property="og:image" content="https://narcisomaterial.com.br'+(article.cover_social||article.cover)+'">'),"og:image: "+slug);
}
for(const {slug} of articles.filter(a=>a.published!==true))assert.ok(!fs.existsSync("dist/blog/"+slug+"/index.html"),"rascunho publicado: "+slug);
console.log("Guia da Obra: 5 calculadoras, casos inválidos, CTAs, "+published.length+" artigos e sitemap validados.");

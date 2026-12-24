// Datas do sitemap e aviso aos buscadores. Nenhum envio real: toda a rede é simulada.
// Uso: node scripts/build-blog.mjs && node scripts/test-indexacao.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {avisar,CHAVE,comparar,conteudo,datarSitemap,ENDERECO} from "./lib/indexacao.mjs";

const B="https://narcisomaterial.com.br",raiz=fs.mkdtempSync(path.join(os.tmpdir(),"narciso-idx-")),dist=path.join(raiz,"dist");
const pagina=(texto,extra="")=>'<html><head><title>T</title><meta name="description" content="D"></head><body><header>menu '+extra+'</header><main><h1>'+texto+'</h1><a class="btn btn-wa" href="#">Botão '+extra+'</a><nav>'+extra+'</nav></main><footer>'+extra+"</footer></body></html>";
const grava=(rota,html)=>{fs.mkdirSync(path.join(dist,rota),{recursive:true});fs.writeFileSync(path.join(dist,rota,"index.html"),html)};
const mapa=itens=>fs.writeFileSync(path.join(dist,"sitemap.xml"),"<urlset>\n"+itens.map(([r,d])=>"<url><loc>"+B+r+"</loc>"+(d?"<lastmod>"+d+"</lastmod>":"")+"</url>").join("\n")+"\n</urlset>");
const data=r=>fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8").match(new RegExp("<loc>"+B+r+"</loc><lastmod>([^<]+)"))[1];
const lido=()=>JSON.parse(fs.readFileSync(path.join(dist,"indexacao.json"),"utf8"));
const resposta=(status,corpo)=>({status,ok:status>=200&&status<300,json:async()=>corpo,text:async()=>String(corpo)});

// Botão, menu e rodapé não contam; texto conta.
assert.equal(conteudo(pagina("a","x")),conteudo(pagina("a","y")));
assert.notEqual(conteudo(pagina("a")),conteudo(pagina("b")));

fs.mkdirSync(path.join(raiz,"scripts/lib"),{recursive:true});fs.writeFileSync(path.join(raiz,"scripts/lib/indexacao-base.json"),"{}");
const itens=[["/",""],["/a/","2026-11-01"],["/b/","2026-11-02"]];
grava("/",pagina("home"));grava("/a/",pagina("a"));grava("/b/",pagina("b"));mapa(itens);
// 1. Estreia: respeita a data declarada, preenche a que falta e avisa tudo uma vez.
let r=await datarSitemap(raiz,dist,new Date("2026-12-26T12:00:00Z"),{consultar:true,buscar:async()=>resposta(404)});
assert.deepEqual([data("/"),data("/a/")],["2026-12-26","2026-11-01"]);assert.equal(r.avisar.length,3);
const vivo=lido();
// 2. Só mudou /a/; layout mudou em /b/. A virada do dia segue o horário de Brasília.
grava("/a/",pagina("a revisada"));grava("/b/",pagina("b","novo menu"));mapa(itens);
r=await datarSitemap(raiz,dist,new Date("2027-01-11T01:00:00Z"),{consultar:true,buscar:async()=>resposta(200,vivo)});
assert.deepEqual(r.avisar,["/a/"]);assert.deepEqual([data("/"),data("/a/"),data("/b/")],["2026-12-26","2027-01-10","2026-11-02"]);
const novo=lido();
// 3. Envio: só em produção, só depois de a versão nova estar no ar, só o que mudou.
const rede=(status,versao=novo.versao)=>{const env=[];return {env,buscar:async(u,o)=>{if(u===ENDERECO){env.push(JSON.parse(o.body));return resposta(Array.isArray(status)?status[env.length-1]:status)}return u.endsWith(".txt")?resposta(200,CHAVE):resposta(200,{versao})}}};
const op={contexto:"production",espera:1,tentativas:3};
let n=rede(202);assert.match(await avisar(raiz,{...op,buscar:n.buscar}),/recebeu 1 página/);
assert.deepEqual(n.env,[{host:"narcisomaterial.com.br",key:CHAVE,keyLocation:B+"/"+CHAVE+".txt",urlList:[B+"/a/"]}]);
n=rede(200);assert.match(await avisar(raiz,{...op,contexto:"deploy-preview",buscar:n.buscar}),/Prévia/);assert.equal(n.env.length,0);
n=rede(200,"antiga");assert.match(await avisar(raiz,{...op,buscar:n.buscar}),/ainda não apareceu/);assert.equal(n.env.length,0);
n=rede([503,429,200]);assert.match(await avisar(raiz,{...op,buscar:n.buscar}),/recebeu/);assert.equal(n.env.length,3);
n=rede(403);assert.match(await avisar(raiz,{...op,buscar:n.buscar}),/código 403/);assert.equal(n.env.length,1);
assert.match(await avisar(raiz,{...op,buscar:async()=>{throw Error("sem rede")}}),/Não enviado/);
assert.match(await avisar(path.join(raiz,"nao-existe"),op),/Não enviado/);
// 4. Nada mudou: nada é enviado. Página retirada: o endereço antigo é avisado.
mapa(itens);r=await datarSitemap(raiz,dist,new Date("2027-02-01T12:00:00Z"),{consultar:true,buscar:async()=>resposta(200,novo)});
assert.deepEqual(r.avisar,[]);n=rede(200);assert.match(await avisar(raiz,{...op,buscar:n.buscar}),/nada a avisar/);
mapa(itens.slice(0,2));r=await datarSitemap(raiz,dist,new Date("2027-02-01T12:00:00Z"),{consultar:true,buscar:async()=>resposta(200,novo)});assert.deepEqual(r.avisar,["/b/"]);
// 5. Estado publicado ilegível: não inventa data, não avisa, e a mudança é percebida no deploy seguinte.
const h={"/a/":{h:"velho",d:"2026-11-01"}};
const falha=comparar([{rota:"/a/",h:"novo"}],h,"2027-02-01",false);assert.deepEqual(falha,{atual:h,mudou:[],saiu:[]});
assert.deepEqual(comparar([{rota:"/a/",h:"novo"}],falha.atual,"2027-02-02").mudou,["/a/"]);
// 6. Data declarada no futuro não vale; a de uma campanha encerrada ontem vale.
assert.equal(comparar([{rota:"/a/",h:"n",declarada:"2027-05-01"}],{},"2027-02-01").atual["/a/"].d,"2027-02-01");
assert.equal(comparar([{rota:"/a/",h:"n",declarada:"2027-01-31"}],h,"2027-02-01").atual["/a/"].d,"2027-01-31");
fs.rmSync(raiz,{recursive:true,force:true});

// O build de verdade: todas as páginas com data, chave e estado publicados, nada do bastidor no ar.
const xml=fs.readFileSync("dist/sitemap.xml","utf8"),urls=[...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod><\/url>/g)];
assert.equal(urls.length,(xml.match(/<loc>/g)||[]).length,"página sem data");
assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync("dist/indexacao.json","utf8")).paginas).length,urls.length);
assert.equal(fs.readFileSync("dist/"+CHAVE+".txt","utf8"),CHAVE);assert.match(CHAVE,/^[a-f0-9]{32}$/);
assert.ok(!fs.existsSync("dist/plugins"));assert.ok(fs.readFileSync("netlify.toml","utf8").includes("/"+CHAVE+".txt"));
console.log("Indexação: datas de "+urls.length+" páginas e aviso aos buscadores conferidos, sem envio real.");

// Monta e serve a proposta D com o build real do site. As propostas A, B e C continuam em docs/propostas-v21.
//   node docs/proposta-d/montar.mjs            gera e abre http://localhost:8104
//   node docs/proposta-d/montar.mjs --so-build só gera
import fs from "node:fs";
import path from "node:path";
import {execFile,spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";
import {gerar} from "../propostas-v21/fonte/gerar.mjs";
import {propostaD} from "./fonte/pagina.mjs";
import {interna} from "./fonte/interna.mjs";

const aqui=path.dirname(fileURLToPath(import.meta.url)),raiz=path.resolve(aqui,"../.."),fonte=path.join(aqui,"fonte"),pasta=path.join(aqui,".previa");
const fora=new Set([".git",".netlify","node_modules","dist","docs",".env"]);
const D=propostaD(raiz);
let html=gerar(raiz,ctx=>({d:D(ctx).d})).d;
html=html.replace('<link href="assets/home.css" rel="stylesheet"/>','<link href="assets/sistema.css" rel="stylesheet"/>\n<link href="assets/home.css" rel="stylesheet"/>').replace('<footer class="footer">','<footer class="footer em-azul">');
if(!html.includes("sistema.css")||!html.includes("footer em-azul"))throw Error("cabeça ou rodapé da V2 mudou");
fs.mkdirSync(path.join(pasta,"docs"),{recursive:true});
for(const item of fs.readdirSync(raiz))if(!fora.has(item))fs.cpSync(path.join(raiz,item),path.join(pasta,item),{recursive:true,force:true});
for(const f of fs.readdirSync(path.join(raiz,"docs")))if(f.endsWith(".md"))fs.copyFileSync(path.join(raiz,"docs",f),path.join(pasta,"docs",f));
fs.writeFileSync(path.join(pasta,"index.html"),html);
for(const f of ["sistema.css","home.css"])fs.copyFileSync(path.join(fonte,f),path.join(pasta,"assets",f));
// A barra do celular também sai no contato, que já tem o botão do WhatsApp.
const base=fs.readFileSync(path.join(raiz,"assets/home.js"),"utf8"),barra="querySelectorAll('.hero-ctas, #orcamento')";
if(base.split(barra).length!==2)throw Error("home.js: a barra do celular mudou");
fs.writeFileSync(path.join(pasta,"assets/home.js"),base.replace(barra,"querySelectorAll('.hero-ctas, #orcamento, #contato')")+fs.readFileSync(path.join(fonte,"extra.js"),"utf8"));
for(const f of fs.readdirSync(path.join(fonte,"img")))fs.copyFileSync(path.join(fonte,"img",f),path.join(pasta,"assets/home",f));
await promisify(execFile)(process.execPath,["scripts/build-blog.mjs"],{cwd:pasta});
// Guia vivo dos componentes: usa só sistema.css. Fica na prévia, fora do site.
if(!process.argv.includes("--sem-guia")){fs.mkdirSync(path.join(pasta,"dist/sistema"),{recursive:true});fs.copyFileSync(path.join(fonte,"sistema.html"),path.join(pasta,"dist/sistema/index.html"));interna(pasta)}
console.log("Proposta D: build pronto");
if(!process.argv.includes("--so-build")){
 const f=spawn(process.execPath,["scripts/servir.mjs","8104","dist"],{cwd:pasta,stdio:"inherit"});
 const parar=()=>{f.kill();process.exit()};process.on("SIGINT",parar);process.on("SIGTERM",parar);
}

// Monta e serve as três propostas, cada uma com um build completo e isolado do site.
//   node docs/propostas-v21/montar.mjs          gera e abre as portas 8101 (A), 8102 (B) e 8103 (C)
//   node docs/propostas-v21/montar.mjs --so-build   só gera
// Nada fora de docs/propostas-v21/.previa é alterado: a home da V2 na raiz continua igual.
import fs from "node:fs";
import path from "node:path";
import {execFile,spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";
import {gerar} from "./fonte/gerar.mjs";

const aqui=path.dirname(fileURLToPath(import.meta.url)),raiz=path.resolve(aqui,"../.."),fonte=path.join(aqui,"fonte");
const fora=new Set([".git",".netlify","node_modules","dist","docs",".env"]);
const ler=f=>fs.readFileSync(path.join(fonte,f),"utf8");
const paginas=gerar(raiz);
await Promise.all(Object.entries(paginas).map(async([p,html])=>{
 const pasta=path.join(aqui,".previa",p);
 fs.mkdirSync(pasta,{recursive:true});
 for(const item of fs.readdirSync(raiz))if(!fora.has(item))fs.cpSync(path.join(raiz,item),path.join(pasta,item),{recursive:true,force:true});
 fs.mkdirSync(path.join(pasta,"docs"),{recursive:true}); // os testes do repositório leem estes documentos
 for(const f of fs.readdirSync(path.join(raiz,"docs")))if(f.endsWith(".md"))fs.copyFileSync(path.join(raiz,"docs",f),path.join(pasta,"docs",f));
 fs.writeFileSync(path.join(pasta,"index.html"),html);
 fs.writeFileSync(path.join(pasta,"assets/home.css"),ler("base.css")+"\n"+ler(p+".css"));
 fs.writeFileSync(path.join(pasta,"assets/home.js"),fs.readFileSync(path.join(raiz,"assets/home.js"),"utf8")+ler("extra.js"));
 for(const f of fs.readdirSync(path.join(fonte,"img")))fs.copyFileSync(path.join(fonte,"img",f),path.join(pasta,"assets/home",f));
 await promisify(execFile)(process.execPath,["scripts/build-blog.mjs"],{cwd:pasta});
 console.log("Proposta "+p.toUpperCase()+": build pronto");
}));
if(!process.argv.includes("--so-build")){
 const filhos=["a","b","c"].map((p,i)=>spawn(process.execPath,["scripts/servir.mjs",String(8101+i),"dist"],{cwd:path.join(aqui,".previa",p),stdio:"inherit"}));
 const parar=()=>{filhos.forEach(f=>f.kill());process.exit()};
 process.on("SIGINT",parar);process.on("SIGTERM",parar);
}

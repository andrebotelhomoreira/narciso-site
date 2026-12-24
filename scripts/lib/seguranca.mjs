// CSP em modo de observação (Report-Only) e cache longo para arquivos com versão no endereço.
// O build calcula o hash de cada script embutido e grava dist/_headers. Nada é bloqueado: violações só aparecem no console.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function paginas(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?paginas(path.join(dir,e.name)):e.name.endsWith(".html")?[path.join(dir,e.name)]:[])}
export const scriptsEmbutidos=html=>[...html.matchAll(/<script(?![^>]*\b(?:src|type)=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
export const hash=s=>"'sha256-"+crypto.createHash("sha256").update(s,"utf8").digest("base64")+"'";

export function politica(hashes){
 return [
  "default-src 'self'",
  "script-src 'self' "+hashes.join(" ")+" https://*.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'", // só atributos style (enquadramento das fotos); não há <style> nem CSS externo
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self'",
  // www.google.com: caminho reserva do próprio gtag.js quando google-analytics.com não responde
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  "frame-src 'none'","object-src 'none'","base-uri 'self'","frame-ancestors 'self'"
 ].join("; ");
}

export function gravarCabecalhos(dist){
 const hashes=[...new Set(paginas(dist).flatMap(f=>scriptsEmbutidos(fs.readFileSync(f,"utf8"))).map(hash))].sort();
 fs.writeFileSync(path.join(dist,"_headers"),["# Gerado pelo build (scripts/lib/seguranca.mjs). Não edite.","/*","  Content-Security-Policy-Report-Only: "+politica(hashes),"/v/*","  Cache-Control: public, max-age=31536000, immutable",""].join("\n"));
 return hashes.length;
}

// CSS, JS e fontes: cópia em /v/<versão>/arquivo. O endereço muda quando o conteúdo muda, então pode ficar um ano em cache.
// O original continua em /assets/, com 1 h de cache, para HTML antigo guardado por navegadores e buscadores.
export function versionar(dist){
 const mapa=new Map(),ver=b=>crypto.createHash("sha256").update(b).digest("hex").slice(0,10);
 const copiar=(rel,conteudo)=>{
  const destino="/v/"+ver(conteudo)+"/"+path.posix.basename(rel),arq=path.join(dist,destino);
  fs.mkdirSync(path.dirname(arq),{recursive:true});fs.writeFileSync(arq,conteudo);mapa.set(rel,destino);return destino;
 };
 for(const f of fs.readdirSync(path.join(dist,"assets/fontes")).filter(f=>f.endsWith(".woff2")))copiar("/assets/fontes/"+f,fs.readFileSync(path.join(dist,"assets/fontes",f)));
 const trocar=s=>{for(const [de,para] of mapa)s=s.replaceAll(de,para);return s};
 for(const f of fs.readdirSync(path.join(dist,"assets")).filter(f=>/\.(css|js)$/.test(f)))copiar("/assets/"+f,Buffer.from(trocar(fs.readFileSync(path.join(dist,"assets",f),"utf8"))));
 for(const p of paginas(dist))fs.writeFileSync(p,trocar(fs.readFileSync(p,"utf8")));
 return mapa;
}

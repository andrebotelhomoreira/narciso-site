// Servidor local para conferir o site: node scripts/build-blog.mjs && node scripts/servir.mjs [porta] [pasta]
// Só escuta em 127.0.0.1. Imita a Netlify no essencial: 404.html com status 404, /pasta -> /pasta/ e Image CDN
// (aqui devolve o arquivo original, sem redimensionar; tamanhos de variantes só podem ser medidos na Netlify).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";

const port=Number(process.argv[2])||8080,root=path.resolve(process.argv[3]||"dist");
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".xml":"application/xml; charset=utf-8",".txt":"text/plain; charset=utf-8",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml"};
http.createServer((req,res)=>{
 const send=(status,file)=>{
  const type=types[path.extname(file).toLowerCase()]||"application/octet-stream",headers={"Content-Type":type,"Cache-Control":"no-cache"};
  let body=fs.readFileSync(file);
  if(/text|xml/.test(type)&&/\bgzip\b/.test(req.headers["accept-encoding"]||"")){body=zlib.gzipSync(body);headers["Content-Encoding"]="gzip"}
  res.writeHead(status,{...headers,"Content-Length":body.length});res.end(req.method==="HEAD"?undefined:body);
 };
 try{
  const url=new URL(req.url,"http://localhost");
  let route=decodeURIComponent(url.pathname);
  if(route==="/.netlify/images")route=url.searchParams.get("url")||"/";
  let file=path.resolve(root,"."+path.posix.normalize("/"+route));
  if(file!==root&&!file.startsWith(root+path.sep))throw Error("fora da pasta");
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory()){
   if(!route.endsWith("/")){res.writeHead(301,{Location:route.replace(/^\/+/,"/")+"/"+url.search});return res.end()}
   file=path.join(file,"index.html");
  }
  if(fs.existsSync(file)&&fs.statSync(file).isFile())return send(200,file);
  const missing=path.join(root,"404.html");
  if(fs.existsSync(missing))return send(404,missing);
  res.writeHead(404);res.end("404");
 }catch{res.writeHead(400);res.end("Requisição inválida")}
}).listen(port,"127.0.0.1",()=>console.log("Narciso local: http://127.0.0.1:"+port+"/  (pasta "+root+")"));

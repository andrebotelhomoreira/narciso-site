// Partes comuns a todas as páginas: partes/*.html. As páginas guardam só um marcador; o build insere o trecho.
//   <!--parte:cabeca-->   fontes e sistema.css, dentro do <head>
//   <!--parte:topo-->     ícones, atalho de teclado, faixa da loja e cabeçalho, logo depois do <body>
//   Assunto da mensagem de WhatsApp do topo e do rodapé: o título da página, ou <!--parte:topo assunto="..."-->
//   <!--parte:rodape-->   rodapé e scripts comuns, antes do </body>
// Página com formulário próprio aponta o botão do topo para ele: <!--parte:topo orcamento="#orcamento-tintas"-->
import fs from "node:fs";
import path from "node:path";
import {comMensagem,mensagens} from "./loja.mjs";

const NOMES=["cabeca","topo","rodape"];
const RE=/<!--parte:([a-z]+)((?:\s+[a-z]+="[^"]*")*)\s*-->/g;

export function lerPartes(raiz){
 return Object.fromEntries(NOMES.map(n=>[n,fs.readFileSync(path.join(raiz,"partes",n+".html"),"utf8").replace(/\r\n/g,"\n").trim()]));
}

export function montar(html,rota,partes){
 const usadas=[],contato=mensagens(html,rota).url;
 const saida=html.replace(RE,(_m,nome,resto)=>{
  if(!Object.hasOwn(partes,nome))throw Error("Partes: "+rota+" pede uma parte que não existe: "+nome);
  usadas.push(nome);
  const opcoes=Object.fromEntries([...resto.matchAll(/([a-z]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
  let t=partes[nome];
  if(nome==="topo"){
   if(opcoes.orcamento)t=t.replace('class="btn header-cta" href="/#orcamento"','class="btn header-cta" href="'+opcoes.orcamento+'"');
   // Marca no menu a página aberta ("page") ou a seção em que ela está ("true").
   t=t.replace(/<nav[\s\S]*?<\/nav>/g,nav=>nav.replace(/<a([^>]*) href="(\/[^"#]+)"/g,(m,a,href)=>href===rota?`<a${a} aria-current="page" href="${href}"`:rota.startsWith(href)&&!nav.includes(`href="${rota}"`)?`<a${a} aria-current="true" href="${href}"`:m));
  }
  // Na home as âncoras são da própria página.
  return rota==="/"?t.replaceAll('href="/#','href="#'):t;
 });
 for(const n of NOMES)if(usadas.filter(u=>u===n).length!==1)throw Error("Partes: "+rota+" deve ter exatamente uma parte "+n);
 return comMensagem(saida,contato);
}

export function montarPartes(raiz,dist){
 const partes=lerPartes(raiz);let n=0;
 const andar=(dir,rel)=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const f=path.join(dir,e.name);
  if(e.isDirectory())andar(f,rel+e.name+"/");
  else if(e.name.endsWith(".html")){fs.writeFileSync(f,montar(fs.readFileSync(f,"utf8"),"/"+rel+(e.name==="index.html"?"":e.name),partes));n++}
 }};
 andar(dist,"");
 return n;
}

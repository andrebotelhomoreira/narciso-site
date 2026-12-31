// Dados da loja que dependem da Narciso: content/loja.json é a única fonte de horário, fotos reais e faixa permanente.
//   <!--loja:horario-->            linha "Horário" do contato        <!--loja:horario-fato-->   item da faixa de confiança
//   <!--loja:foto-fachada-->       figura com a foto real            <!--loja:foto-interior-->
//   <!--faixa-->                   faixa laranja da home quando não há campanha (partes/faixas/*.html)
// Sem horário confirmado ou sem foto, o marcador some e o layout se fecha: nada é inventado nem fica um buraco.
import fs from "node:fs";
import path from "node:path";
import {imageSize} from "./imagens.mjs";

export const FAIXAS=["obra","lista","loja"];
const BASE="https://narcisomaterial.com.br",LOJA=BASE+"/#loja",SITE=BASE+"/#website",NOME="Narciso Material de Construção";
const DIAS={segunda:"Monday","terça":"Tuesday",quarta:"Wednesday",quinta:"Thursday",sexta:"Friday","sábado":"Saturday",domingo:"Sunday"};
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const falha=m=>{throw Error("Loja (content/loja.json): "+m)};
const hora=h=>h.replace(/^0/,"").replace(/:00$/,"h").replace(":","h");

export function lerLoja(raiz){
 const d=JSON.parse(fs.readFileSync(path.join(raiz,"content/loja.json"),"utf8"));
 if(!FAIXAS.includes(d.faixa))falha("faixa deve ser "+FAIXAS.join(", "));
 const linhas=d.horario_confirmado===true?d.horario:[];
 if(d.horario_confirmado===true&&!(Array.isArray(linhas)&&linhas.length))falha("horário confirmado, mas nenhum dia informado");
 for(const l of linhas){
  if(!l.rotulo||!Array.isArray(l.dias)||!l.dias.length||l.dias.some(x=>!DIAS[x]))falha("dias do horário inválidos: "+JSON.stringify(l));
  if(![l.abre,l.fecha].every(h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h))||l.abre>=l.fecha)falha("horas inválidas em "+l.rotulo);
 }
 const foto=n=>{
  const f=d["foto_"+n];if(!f)return null;
  if(!/^\/assets\/(?!.*\.\.)[a-zA-Z0-9/._-]+\.(webp|jpe?g|png)$/.test(f)||!fs.existsSync(path.join(raiz,f)))falha("foto não encontrada: "+f);
  if(!String(d["foto_"+n+"_descricao"]||"").trim())falha("falta a descrição da foto: "+n);
  return {src:f,alt:d["foto_"+n+"_descricao"],...imageSize(path.join(raiz,f))};
 };
 return {faixa:d.faixa,linhas,fotos:{fachada:foto("fachada"),interior:foto("interior")}};
}

function porRotulo(linhas){const m=new Map();for(const l of linhas)m.set(l.rotulo,[...(m.get(l.rotulo)||[]),hora(l.abre)+" às "+hora(l.fecha)]);return [...m]}

function figura(f,sizes="(max-width: 999px) 92vw, 46vw"){
 const url=w=>"/.netlify/images?url="+encodeURIComponent(f.src)+"&amp;w="+w+"&amp;fm=webp&amp;q=75";
 const larguras=[480,800,1200].filter(w=>w<f.width).concat(Math.min(f.width,1600));
 return `<figure class="loja-foto"><img src="${url(Math.min(f.width,800))}" srcset="${[...new Set(larguras)].map(w=>url(w)+" "+w+"w").join(", ")}" sizes="${sizes}" alt="${esc(f.alt)}" width="${f.width}" height="${f.height}" loading="lazy" decoding="async"/></figure>`;
}

export function aplicarLoja(html,loja,faixas){
 const grupos=porRotulo(loja.linhas);
 return html
  .replaceAll("<!--faixa-->",()=>faixas[loja.faixa])
  .replaceAll("<!--loja:horario-->",()=>grupos.length?`<div><dt>Horário</dt><dd>${grupos.map(([r,h])=>esc(r)+", "+h.join(" e ")).join("<br/>")}</dd></div>`:"")
  .replaceAll("<!--loja:horario-fato-->",()=>grupos.length?`<li class="fato-horario"><strong>${esc(grupos[0][0])}</strong> ${grupos[0][1].join(" e ")}</li>`:"")
  .replaceAll("<!--loja:foto-fachada-->",()=>loja.fotos.fachada?figura(loja.fotos.fachada):"")
  .replaceAll("<!--loja:foto-interior-->",()=>loja.fotos.interior?figura(loja.fotos.interior,"92vw"):"");
}

export function lerFaixas(raiz){return Object.fromEntries(FAIXAS.map(n=>[n,fs.readFileSync(path.join(raiz,"partes/faixas",n+".html"),"utf8").replace(/\r\n/g,"\n").trim()]))}

// WhatsApp com contexto: link sem mensagem ganha uma, com o nome da página. Não leva nada digitado pelo visitante.
export function mensagens(html,rota){
 const assunto=(html.match(/<!--parte:topo[^>]*assunto="([^"]+)"/)||[])[1]||(rota==="/"||rota==="/404.html"?"":((html.match(/<title>([^<|]+)/)||[])[1]||"").trim());
 const texto="Olá! Vim pelo site da Narciso"+(assunto?", página “"+assunto.replace(/&amp;/g,"&")+"”,":"")+" e gostaria de atendimento.";
 return {url:"https://wa.me/5527999259494?text="+encodeURIComponent(texto),texto};
}
export const comMensagem=(html,url)=>html.replaceAll('href="https://wa.me/5527999259494"','href="'+url+'"');

// Uma entidade só: toda menção à Narciso no JSON-LD aponta para a ficha da loja (#loja), e toda página para o site.
export function entidade(html,loja){
 return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(_m,a,corpo,z)=>{
  const j=JSON.parse(corpo);
  const visitar=n=>{
   if(Array.isArray(n))return n.forEach(visitar);
   if(!n||typeof n!=="object")return;
   if(n["@type"]==="Organization"&&n.name===NOME){n["@id"]=LOJA;n.url=BASE+"/"}
   if(/^(WebPage|CollectionPage)$/.test(n["@type"])&&n.url&&!n.isPartOf)n.isPartOf={"@id":SITE};
   if(n["@id"]===LOJA&&n["@type"]==="HardwareStore"){
    if(loja.linhas.length)n.openingHoursSpecification=loja.linhas.map(l=>({"@type":"OpeningHoursSpecification",dayOfWeek:l.dias.map(d=>DIAS[d]),opens:l.abre,closes:l.fecha}));
    const fotos=Object.values(loja.fotos).filter(Boolean).map(f=>BASE+f.src);
    if(fotos.length)n.image=[...fotos,...[n.image].flat()];
   }
   Object.values(n).forEach(visitar);
  };
  visitar(j);
  return a+JSON.stringify(j).replace(/</g,"\\u003c")+z;
 });
}

// Buscadores: data real de cada página no sitemap (Google) e aviso das páginas que mudaram (IndexNow: Bing e outros).
// O build compara o conteúdo com /indexacao.json, publicado pelo deploy anterior. Só muda a data de quem mudou.
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";

const HOST="narcisomaterial.com.br",BASE="https://"+HOST;
// Pública por definição do IndexNow: fica em /<chave>.txt e só prova que o aviso partiu do dono do site.
export const CHAVE="7e93352f33ed722ce8b1566f59087efd";
export const ENDERECO="https://api.indexnow.org/indexnow";
const ARQUIVO="indexacao.json",PLANO=".netlify/indexacao-aviso.json";
const resumo=s=>createHash("sha256").update(s).digest("hex").slice(0,16);
const dia=d=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo"}).format(d);

// Conteúdo de verdade: título, descrição e texto principal. Menu, rodapé, botões, lateral e formulário ficam de fora,
// para um ajuste de layout ou de rótulo não carimbar data nova no site inteiro.
export function conteudo(html){
 const pega=re=>(html.match(re)||["",""])[1];
 const main=pega(/<main\b[^>]*>([\s\S]*?)<\/main>/i)||pega(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
 const texto=main.replace(/<!--[\s\S]*?-->/g," ").replace(/<(script|style|svg|nav|aside|form|button)\b[\s\S]*?<\/\1>/gi," ").replace(/<a\b[^>]*class="[^"]*\bbtn\b[^"]*"[^>]*>[\s\S]*?<\/a>/gi," ").replace(/<[^>]+>/g," ");
 return [pega(/<title>([\s\S]*?)<\/title>/i),pega(/<meta\b(?=[^>]*name="description")[^>]*content="([^"]*)"/i),texto].join(" | ").replace(/\s+/g," ").trim();
}
// anterior: {rota:{h,d}}. confiavel=false: não foi possível ler o estado publicado; nada é datado nem avisado agora.
export function comparar(paginas,anterior,hoje,confiavel=true){
 const atual={},mudou=[];
 for(const {rota,h,declarada} of paginas){
  const antes=anterior[rota],decl=declarada&&declarada<=hoje?declarada:"";
  if(!antes){atual[rota]={h,d:decl||hoje};mudou.push(rota)}
  else if(antes.h===h)atual[rota]={h,d:decl>antes.d?decl:antes.d};
  else if(!confiavel)atual[rota]=antes;
  else{atual[rota]={h,d:decl>antes.d?decl:hoje};mudou.push(rota)}
 }
 return {atual,mudou,saiu:Object.keys(anterior).filter(r=>!atual[r])};
}
async function publicado(buscar){
 for(let i=0;i<3;i++){
  try{
   const r=await buscar(BASE+"/"+ARQUIVO,{signal:AbortSignal.timeout(8000),cache:"no-store"});
   if(r.status===404)return {situacao:"primeira"};
   if(r.ok){const j=await r.json();if(j&&typeof j.paginas==="object"&&Object.keys(j.paginas).length)return {situacao:"ok",...j}}
  }catch{}
  await new Promise(ok=>setTimeout(ok,1000*(i+1)));
 }
 return {situacao:"falha"};
}
export async function datarSitemap(raiz,dist,agora,{consultar=!!process.env.NETLIFY,buscar=fetch}={}){
 const mapa=path.join(dist,"sitemap.xml"),hoje=dia(agora);let xml=fs.readFileSync(mapa,"utf8");
 const paginas=[...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?/g)].map(([,url,declarada])=>{
  const rota=url.replace(BASE,"")||"/";
  return {rota,declarada,h:resumo(conteudo(fs.readFileSync(path.join(dist,decodeURIComponent(rota).slice(1),"index.html"),"utf8")))};
 });
 const base=JSON.parse(fs.readFileSync(path.join(raiz,"scripts/lib/indexacao-base.json"),"utf8"));
 const vivo=consultar?await publicado(buscar):{situacao:"local"};
 const {atual,mudou,saiu}=comparar(paginas,vivo.situacao==="ok"?vivo.paginas:base,hoje,vivo.situacao!=="falha");
 xml=xml.replace(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>[^<]*<\/lastmod>)?/g,(_t,url)=>"<url><loc>"+url+"</loc><lastmod>"+atual[url.replace(BASE,"")||"/"].d+"</lastmod>");
 fs.writeFileSync(mapa,xml);
 const versao=resumo(JSON.stringify(atual));
 fs.writeFileSync(path.join(dist,ARQUIVO),JSON.stringify({versao,paginas:atual})+"\n");
 fs.writeFileSync(path.join(dist,CHAVE+".txt"),CHAVE);
 // Na estreia, todas as páginas são avisadas uma vez.
 const avisar=vivo.situacao==="falha"?[]:vivo.situacao==="primeira"?Object.keys(atual):[...mudou,...saiu];
 fs.mkdirSync(path.join(raiz,".netlify"),{recursive:true});
 fs.writeFileSync(path.join(raiz,PLANO),JSON.stringify({versao,situacao:vivo.situacao,urls:avisar.map(r=>BASE+r)}));
 if(vivo.situacao==="falha")console.warn("Aviso, indexação: estado publicado ilegível; datas mantidas e nenhum aviso neste deploy.");
 console.log("Indexação ("+vivo.situacao+"): "+mudou.length+" página(s) com conteúdo novo"+(mudou.length?": "+mudou.join(" "):"")+(saiu.length?"; saíram: "+saiu.join(" "):""));
 return {atual,mudou,saiu,avisar};
}
// Depois do deploy. Nunca lança erro: um buscador fora do ar não pode atrapalhar a publicação.
export async function avisar(raiz,{contexto=process.env.CONTEXT,buscar=fetch,espera=5000,tentativas=12}={}){
 try{
  const plano=JSON.parse(fs.readFileSync(path.join(raiz,PLANO),"utf8"));
  if(contexto!=="production")return "Prévia: nada enviado. Em produção, "+plano.urls.length+" página(s) seriam avisadas.";
  if(!plano.urls.length)return "Nenhuma página mudou de conteúdo: nada a avisar.";
  const pausa=ms=>new Promise(ok=>setTimeout(ok,ms));
  let noAr=false;
  for(let i=0;i<tentativas&&!noAr;i++){
   if(i)await pausa(espera);
   try{const [a,b]=await Promise.all([buscar(BASE+"/"+ARQUIVO,{cache:"no-store",signal:AbortSignal.timeout(8000)}),buscar(BASE+"/"+CHAVE+".txt",{signal:AbortSignal.timeout(8000)})]);
    noAr=a.ok&&b.ok&&(await a.json()).versao===plano.versao&&(await b.text()).trim()===CHAVE}catch{}
  }
  if(!noAr)return "Não enviado: a versão nova ainda não apareceu no endereço oficial.";
  let ultimo="";
  for(let i=0;i<3;i++){
   if(i)await pausa(espera*i*2);
   try{
    const r=await buscar(ENDERECO,{method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},body:JSON.stringify({host:HOST,key:CHAVE,keyLocation:BASE+"/"+CHAVE+".txt",urlList:plano.urls}),signal:AbortSignal.timeout(10000)});
    if(r.status===200||r.status===202)return "IndexNow recebeu "+plano.urls.length+" página(s) (código "+r.status+").";
    ultimo="código "+r.status;if(r.status<500&&r.status!==429)break;
   }catch(e){ultimo=e.name}
  }
  return "Não enviado: IndexNow respondeu "+ultimo+". O sitemap continua valendo.";
 }catch(e){return "Não enviado: "+e.message}
}

// Campanhas e ofertas: content/campanhas/*.json é a única fonte de preço, vigência, condições e status.
// As páginas guardam os textos dos dois momentos entre marcadores; o build escolhe o certo e preenche os dados:
//   <!--campanha:ID-->texto da oferta vigente com {{preco}}<!--encerrada-->texto histórico<!--/campanha-->
//   <!--destaque-->oferta em destaque na home<!--sem-destaque-->texto sem oferta<!--/destaque-->
//   <!--campanhas:novas-->   cartões das campanhas que ainda não têm lugar próprio na página
// Vigente no build: o HTML leva o texto da oferta e, num <template> inerte, o texto histórico. Um script curto troca
// os dois no fim do prazo, mesmo sem novo deploy e mesmo com a página aberta. Encerrada: só o histórico é publicado.
import fs from "node:fs";
import path from "node:path";

const STATUS=new Set(["automatico","encerrada","rascunho"]);
const FUSO="-03:00"; // horário de Brasília
const MESES="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" ");
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const br=d=>d.split("-").reverse().join("/");
const dataOk=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&new Date(s+"T12:00:00Z").toISOString().slice(0,10)===s;
const falha=(c,m)=>{throw Error("Campanhas: "+m+" ("+c+")")};

// Momento do build. NARCISO_AGORA só existe para os testes simularem outra data.
export function agora(){
 const v=process.env.NARCISO_AGORA;if(!v)return Date.now();
 const t=Date.parse(v);if(Number.isNaN(t))throw Error("NARCISO_AGORA inválido: "+v);
 return t;
}

export function lerCampanhas(raiz,momento=agora()){
 const pasta=path.join(raiz,"content/campanhas");
 if(!fs.existsSync(pasta))return [];
 return fs.readdirSync(pasta).filter(f=>f.endsWith(".json")).sort().map(arq=>{
  let d;try{d=JSON.parse(fs.readFileSync(path.join(pasta,arq),"utf8"))}catch(e){falha(arq,"JSON inválido: "+e.message)}
  const id=arq.slice(0,-5);
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||(d.slug&&d.slug!==id))falha(arq,"o identificador deve ter só letras minúsculas, números e hífens e ser igual ao nome do arquivo");
  if(!STATUS.has(d.status))falha(arq,"status deve ser automatico, encerrada ou rascunho");
  if(!d.nome||!d.produto)falha(arq,"nome e produto são obrigatórios");
  let valida=false;try{valida=dataOk(d.inicio)&&dataOk(d.fim)&&d.fim>=d.inicio}catch{}
  if(!valida)falha(arq,"informe início e fim com datas existentes, e o fim não pode vir antes do início");
  if(d.atualizado){let ok=false;try{ok=dataOk(d.atualizado)}catch{}if(!ok)falha(arq,"data da última alteração inválida")}
  const temPreco=d.preco!==undefined&&d.preco!==null&&d.preco!=="";
  if(temPreco&&!(typeof d.preco==="number"&&d.preco>0))falha(arq,"preço deve ser um número maior que zero");
  if(d.pagina&&!(/^\/(?:[a-z0-9-]+\/)+$/.test(d.pagina)&&fs.existsSync(path.join(raiz,d.pagina,"index.html"))))falha(arq,"a página da campanha não existe: "+d.pagina);
  const de=Date.parse(d.inicio+"T00:00:00"+FUSO),ate=Date.parse(d.fim+"T23:59:59"+FUSO)+999;
  const fase=d.status==="rascunho"?"rascunho":d.status==="encerrada"||momento>ate?"encerrada":momento<de?"agendada":"ativa";
  const preco=temPreco?d.preco.toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+,)/g,"."):"";
  const [a,m,dia]=d.fim.split("-");
  const tokens={
   nome:esc(d.nome),produto:esc(d.produto),pagamento:esc(d.pagamento),condicoes:esc(d.condicoes),pagina:d.pagina||"/ofertas/",
   preco,preco_schema:temPreco?d.preco.toFixed(2):"",preco_url:encodeURIComponent(preco),
   ate:br(d.fim),ate_curto:dia+"/"+m,ate_extenso:Number(dia)+" de "+MESES[m-1]+" de "+a,ate_data:d.fim,ate_iso:d.fim+"T23:59:59"+FUSO,
   estoque:d.estoque_limitado?" ou enquanto durarem os estoques":""
  };
  return {id,...d,temPreco,de,ate,fase,tokens};
 });
}

const desfaz=s=>s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&");
const preencher=(texto,c,onde)=>texto.split(/(<script type="application\/ld\+json">[\s\S]*?<\/script>)/).map((parte,i)=>parte.replace(/\{\{([a-z_]+)\}\}/g,(_m,k)=>{
 if(!Object.hasOwn(c.tokens,k))throw Error("Campanhas: campo desconhecido {{"+k+"}} em "+onde);
 if(c.tokens[k]===""&&k!=="estoque")throw Error("Campanhas: "+c.id+" não tem o campo usado em "+onde+": "+k);
 // Dentro do JSON-LD o valor segue a escrita do JSON, não a do HTML.
 return i%2?JSON.stringify(desfaz(c.tokens[k])).slice(1,-1).replace(/</g,"\\u003c"):c.tokens[k];
})).join("");

// Troca no navegador. A função fica no <head>; cada trecho chama a si mesmo logo depois de existir, antes de ser pintado.
const TROCA="<script>"+`window.nzCamp=e=>{
 if(!e||Date.now()<=+e.dataset.ate)return;
 const h=e.tagName==="TEMPLATE",t=h?e:e.querySelector("template");
 if(!t)return;
 if(!h)return e.replaceChildren(t.content);
 for(const n of t.content.children){
  if(n.tagName==="TITLE")document.title=n.textContent;
  else if(n.tagName==="META"){const a=n.hasAttribute("name")?"name":"property",m=document.head.querySelector("meta["+a+'="'+n.getAttribute(a)+'"]');if(m)m.content=n.content}
  else if(n.tagName==="SCRIPT"){const s=document.head.querySelector('script[type="application/ld+json"]');if(s)s.textContent=n.textContent}
 }
 t.remove();
};
(f=>{f();document.addEventListener("visibilitychange",f);addEventListener("pageshow",f)})(()=>{
 const l=[...document.querySelectorAll("[data-ate]")];l.forEach(nzCamp);
 clearTimeout(nzCamp.t);
 nzCamp.t=setTimeout(()=>document.dispatchEvent(new Event("visibilitychange")),Math.min(3e4,...l.map(e=>+e.dataset.ate-Date.now()+1).filter(d=>d>0)));
})`.replace(/\n */g,"")+"</script>";
const CHAMA='<script>nzCamp(document.currentScript.previousElementSibling)</script>';

function trecho(c,ativa,encerrada,onde,noHead){
 const historico=preencher(encerrada,c,onde);
 if(c.fase!=="ativa")return historico;
 const vigente=preencher(ativa,c,onde),fim=c.ate;
 if(noHead)return vigente+`<template data-campanha="${c.id}" data-ate="${fim}">${historico}</template>`;
 // Trecho com blocos vira <div>; frase dentro de parágrafo vira <span>. display:contents não altera o layout da página.
 const tag=/<(?:p|div|h[1-6]|article|section|ul|li|figure|details|aside|small|nav)\b/i.test(vigente+historico)?"div":"span";
 return `<${tag} data-campanha="${c.id}" data-ate="${fim}" style="display:contents">${vigente}<template>${historico}</template></${tag}>${CHAMA}`;
}

function cartao(c){
 const t=c.tokens;
 const preco=c.temPreco?`<span class="preco">R$ ${t.preco}</span>`:"";
 const pagar=c.pagamento?`Pagamento via ${t.pagamento}. `:"";
 return `<!--campanha:${c.id}--><article class="bloco campanha"><small><strong>OFERTA VIGENTE · ATÉ {{ate}}${c.estoque_limitado?" OU ENQUANTO DURAREM OS ESTOQUES":""}</strong></small><h3>{{produto}}</h3>${preco}<p>${pagar}${t.condicoes}</p>${c.pagina?`<a class="btn" href="${c.pagina}">Ver promoção e condições</a>`:""}</article><!--encerrada--><article class="bloco campanha"><small><strong>PROMOÇÃO ENCERRADA</strong></small><h3>{{nome}}</h3><p>${c.temPreco?"{{produto}} por R$ {{preco}}. ":""}Valores históricos, sem validade como preço atual.</p>${c.pagina?`<a href="${c.pagina}">Ver o registro da campanha</a>`:""}</article><!--/campanha-->`;
}

const RE=/<!--campanha:([a-z0-9-]+)-->([\s\S]*?)<!--\/campanha-->/g;
const DESTAQUE=/<!--destaque-->([\s\S]*?)<!--\/destaque-->/g;

export function aplicar(html,campanhas,onde){
 if(!/<!--(?:campanha|destaque)/.test(html))return {html,usou:[]};
 const usou=new Set(),porId=new Map(campanhas.map(c=>[c.id,c]));
 html=html.replace("<!--campanhas:novas-->",()=>campanhas.filter(c=>["ativa","encerrada"].includes(c.fase)&&!html.includes("<!--campanha:"+c.id+"-->"))
  .sort((a,b)=>(b.fase==="ativa")-(a.fase==="ativa")||b.ate-a.ate).map(cartao).join("\n"));
 // Mais de uma marcada para a home: aparece a que termina primeiro. As outras continuam em /ofertas/.
 const [vigente,...fora]=campanhas.filter(c=>c.fase==="ativa"&&c.destaque_home&&c.temPreco&&c.pagamento).sort((a,b)=>a.ate-b.ate);
 if(fora.length&&DESTAQUE.test(html))console.warn("Aviso, campanhas: a home mostra só "+vigente.id+". Também marcadas: "+fora.map(c=>c.id).join(", "));
 DESTAQUE.lastIndex=0;
 html=html.replace(DESTAQUE,(_m,corpo)=>{
  const [ativa,sem=""]=corpo.split("<!--sem-destaque-->");
  if(!vigente)return sem;
  usou.add(vigente.id);
  return trecho(vigente,ativa,sem,onde,false);
 });
 const corpoEm=html.search(/<body\b/i);
 html=html.replace(RE,(_m,id,corpo,pos)=>{
  const c=porId.get(id);
  if(!c)throw Error("Campanhas: "+onde+" cita uma campanha que não existe: "+id);
  const partes=corpo.split("<!--encerrada-->");
  if(partes.length!==2)throw Error("Campanhas: falta o texto de campanha encerrada para "+id+" em "+onde);
  usou.add(id);
  // Agendada ou rascunho: a página não anuncia nem dá como encerrada uma oferta que ainda não começou.
  if(c.fase==="agendada"||c.fase==="rascunho")throw Error("Campanhas: "+onde+" publica "+id+", que está "+c.fase+". Ajuste as datas ou retire o trecho.");
  return trecho(c,partes[0],partes[1],onde,pos<corpoEm);
 });
 if(/<!--\/?(?:campanha|destaque|encerrada|sem-destaque)|\{\{[a-z_]+\}\}/.test(html))throw Error("Campanhas: marcador incompleto em "+onde);
 // A troca do JSON-LD no navegador conta com um bloco só na cabeça da página.
 if(/<template data-campanha[^>]*>(?:(?!<\/template>)[\s\S])*ld\+json/.test(html.slice(0,Math.max(0,html.search(/<body\b/i))))&&(html.slice(0,html.search(/<body\b/i)).replace(/<template[\s\S]*?<\/template>/g,"").match(/ld\+json/g)||[]).length!==1)throw Error("Campanhas: "+onde+" deve ter um único bloco JSON-LD na cabeça");
 if(html.includes("data-ate="))html=html.replace(/<\/head>/i,()=>TROCA+"</head>");
 return {html,usou:[...usou]};
}

// Aplica em todas as páginas do dist. Recusa preço de campanha escrito à mão, fora dos marcadores.
export function publicarCampanhas(raiz,dist,momento=agora()){
 const campanhas=lerCampanhas(raiz,momento),avisos=[],rotas=new Map();
 const paginas=(dir,rel="")=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?paginas(path.join(dir,e.name),rel+e.name+"/"):e.name.endsWith(".html")?[rel+e.name]:[]);
 for(const rel of paginas(dist)){
  const arq=path.join(dist,rel),bruto=fs.readFileSync(arq,"utf8"),rota="/"+rel.replace(/index\.html$/,"");
  avisos.push(...foraDosMarcadores(bruto,rota,campanhas));
  let {html,usou}=aplicar(bruto,campanhas,rota);
  // Carimbo do que este build publicou. scripts/campanha-virou.mjs compara com o que deveria estar no ar.
  if(rota==="/ofertas/")html=html.replace(/<\/body>/i,()=>"<!--estado-campanhas "+campanhas.filter(c=>["ativa","encerrada"].includes(c.fase)).map(c=>c.id+"="+c.fase).join(" ")+" --></body>");
  if(html!==bruto)fs.writeFileSync(arq,html);
  if(usou.length)rotas.set(rota,usou.map(id=>campanhas.find(c=>c.id===id)));
 }
 if(avisos.length)throw Error("Campanhas: "+avisos.join("\n - "));
 // Página que passou a mostrar o histórico mudou de fato no dia seguinte ao fim do prazo.
 const mapa=path.join(dist,"sitemap.xml");
 if(fs.existsSync(mapa)){
  let xml=fs.readFileSync(mapa,"utf8");
  for(const [rota,lista] of rotas){
   const datas=lista.flatMap(c=>[c.inicio,...(momento>c.ate?[new Date(c.ate+1+864e5/2).toISOString().slice(0,10)]:[]),...(c.atualizado?[c.atualizado]:[])]).sort();
   if(datas.length)xml=xml.replace(new RegExp("(<loc>https://narcisomaterial\\.com\\.br"+rota+"</loc><lastmod>)([^<]+)"),(_m,a,atual)=>a+(datas.at(-1)>atual?datas.at(-1):atual));
  }
  fs.writeFileSync(mapa,xml);
 }
 return {campanhas,rotas};
}

// Preço de campanha escrito à mão não muda no fim do prazo. Vale para qualquer grafia (R$29,90, 29,90 reais, 29.90),
// perto do nome do produto. Não tenta interpretar o texto: aceita uma única forma, em que o próprio preço está preso ao
// passado e à data, no fim da frase: "custou R$ 29,90 (no Pix ou dinheiro) até 24/12/2026." O resto vai entre marcadores.
const ANTES=/(?<!nunca |jamais |n[ãa]o )(?:custou|custava|esteve por|foi anunciad[oa] (?:por|a)|foi vendid[oa] (?:por|a))\s*(?:r\$)?\s*$/;
// Antes do verbo, nada de vírgula nem palavra que fale do presente: "atualmente em promoção, foi anunciado por" é recusado.
const PRESENTE=/[,;:–—]|atual|hoje|agora|ainda|continua|segue|vigente|aproveit|garant|promo[çc]|ofert/;
const DEPOIS=/^\s*(?:reais)?,?\s*(?:(?:no|via|em) (?:pix|dinheiro)(?: ou (?:pix|dinheiro))?)?,?\s*at[ée]\s+(\d{2})\/(\d{2})\/(\d{4})\s*[.;)]?\s*$/;
export function foraDosMarcadores(bruto,rota,campanhas){
 const resto=bruto.replace(RE," ").replace(DESTAQUE," ").replace(/<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g," ").replace(/%20/g," ").replace(/%2C/gi,",").replace(/%24/g,"$").replace(/<[^>]*?(?:content|alt|aria-label|title|href)="([^"]*)"[^>]*>/g," ¶ $1 ¶ ").replace(/<\/?(?:p|div|h[1-6]|li|ul|ol|br|td|tr|section|article|small|main|details|summary)\b[^>]*>/gi," ¶ ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/g," ");
 return campanhas.filter(c=>c.temPreco&&c.fase!=="rascunho"&&!campanhas.some(o=>o!==c&&o.pagina===rota)).flatMap(c=>{
  const valor=c.tokens.preco.replace(/[.,]/g,"[.,]?"),produto=c.produto.split(" ")[0].toLowerCase();
  for(const m of resto.matchAll(new RegExp("(?<![\\d.,])"+valor.replace(/\[\.,\]\?(?=\d\d$)/,"[.,]")+"(?![\\d]|[.,]\\d)","g"))){
   const perto=resto.slice(Math.max(0,m.index-160),m.index+160).toLowerCase();
   const antes=resto.slice(0,m.index).split(/[.!?]\s|¶/).at(-1).toLowerCase(),d=resto.slice(m.index+m[0].length).split(/[.!?]\s|¶/)[0].toLowerCase().match(DEPOIS);
   const passado=ANTES.test(antes)&&!PRESENTE.test(antes)&&d&&`${d[3]}-${d[2]}-${d[1]}`===c.fim;
   if(perto.includes(produto)&&!passado)return [rota+": o preço "+c.tokens.preco+" de "+c.produto+" está escrito fora dos marcadores da campanha "+c.id+" e continuaria anunciado depois do prazo. Use os marcadores ou escreva uma frase só com o preço no passado e a data do fim, exatamente assim: O produto custou R$ X até "+c.tokens.ate+"."];
  }
  return [];
 });
}

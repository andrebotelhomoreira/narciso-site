#!/usr/bin/env node
// Build estático Narciso + Pages CMS. Sem dependências externas.
// Não publica content/, arquivos internos ou artigos em rascunho.
import fs from "node:fs";
import path from "node:path";
import {dimensions,imageSize} from "./lib/imagens.mjs";
import {validateSite} from "./lib/site-audit.mjs";
import {agora,aplicar,lerCampanhas,publicarCampanhas} from "./lib/campanhas.mjs";
import {montarPartes} from "./lib/partes.mjs";
import {aplicarLoja,entidade,FAIXAS,lerFaixas,lerLoja} from "./lib/loja.mjs";
import {datarSitemap} from "./lib/indexacao.mjs";
import {gravarCabecalhos,paginas,versionar} from "./lib/seguranca.mjs";

const ROOT=process.cwd(), OUT=path.join(ROOT,"dist"), ARTICLES=path.join(ROOT,"content/artigos");
const BASE="https://narcisomaterial.com.br";
const SKIP=new Set([".git",".github",".netlify",".gitignore",".pages.yml",".env","node_modules","dist","scripts","content","partes","tests","docs","plugins","netlify.toml","DESIGN.md","README.md","package.json","package-lock.json"]);
const check=(ok,msg)=>{if(!ok)throw Error("Build Pages CMS: "+msg)};
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const slugify=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"");
function safeLink(s){return /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|#[a-z0-9_-]+)$/i.test(s)?s:""}
// Datas como 2026-02-31 são "corrigidas" pelo JavaScript; aqui precisam existir no calendário.
function validDate(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+"T12:00:00Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;
}
const LOCAL_IMAGE=/^\/assets\/(?!.*\.\.)[a-zA-Z0-9/._-]+\.(webp|png|jpe?g|svg)$/i;
// Imagens do CMS: dimensões reais (sem saltos de layout) e, se o arquivo for pesado, variantes pelo
// Image CDN da Netlify. Se o CDN falhar, o navegador volta ao arquivo original.
function img(src,alt,sizes,attrs){
 const {width,height,bytes}=imageSize(path.join(ROOT,src.slice(1)));
 const tail=' alt="'+esc(alt)+'" width="'+width+'" height="'+height+'" '+attrs;
 if(bytes<=60000)return '<img src="'+esc(src)+'"'+tail+'>';
 const url=w=>"/.netlify/images?url="+encodeURIComponent(src)+"&amp;w="+w+"&amp;fm=webp&amp;q=75";
 const widths=[420,720,960].filter(w=>w<width);widths.push(Math.min(width,1200));
 return '<img src="'+url(Math.min(width,720))+'" srcset="'+[...new Set(widths)].map(w=>url(w)+" "+w+"w").join(", ")+'" sizes="'+sizes+'"'+tail+' data-original="'+esc(src)+'">';
}
// Imagem dentro do texto: precisa existir. Formatos sem leitura de dimensões (GIF, SVG, AVIF) saem como antes.
function bodyImage(src,alt){
 if(src.startsWith("/")){
  let file;try{file=path.resolve(ROOT,"."+decodeURIComponent(src.split(/[?#]/)[0]))}catch{file=""}
  check(file.startsWith(path.join(ROOT,"assets")+path.sep)&&fs.existsSync(file),"imagem do texto não encontrada: "+src);
  if(LOCAL_IMAGE.test(src)&&dimensions(file))return img(src,alt,"(max-width: 900px) 92vw, 760px",'loading="lazy" decoding="async"');
 }
 return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">';
}
function inline(s){
 const tokens=[];
 let raw=String(s).replace(/(!?)\[([^\]]+)\]\(([^)\s]+)\)/g,(_all,image,label,href)=>{
  const url=safeLink(href);
  if(!url)return label;
  const key="CMSLINK"+tokens.length+"TOKEN";
  tokens.push(image?bodyImage(url,label):
   '<a href="'+esc(url)+'"'+(/^https?:/.test(url)?' target="_blank" rel="noopener noreferrer"':"")+'>'+esc(label)+"</a>");
  return key;
 });
 raw=esc(raw).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>");
 return raw.replace(/CMSLINK(\d+)TOKEN/g,(_m,n)=>tokens[Number(n)]||"");
}
let TEMPLATE_IDS=null;
function templateIds(){
 if(!TEMPLATE_IDS)TEMPLATE_IDS=[...fs.readFileSync(path.join(ROOT,"blog/lista-de-materiais-para-reforma/index.html"),"utf8").matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 return TEMPLATE_IDS;
}
// Tabela Markdown: | a | b | seguida de | --- | --- |. A primeira coluna identifica a linha.
const TABLE_RULE=/^\|(?:\s*:?-{2,}:?\s*\|)+$/;
const cells=line=>line.replace(/^\|/,"").replace(/\|$/,"").split("|").map(c=>c.trim());
function markdown(source){
 // Reserva os ids do template (header, conteudo, orcamento...): um subtítulo "Header" vira "header-2", sem colidir.
 const result=[],used=new Set(["conteudo","narciso-orcamento",...templateIds()]);let para=[],list=null,section=false;
 // Dois subtítulos iguais não podem gerar o mesmo id (quebraria o índice do artigo).
 const uid=t=>{const base=slugify(t)||"secao";let id=base,n=2;while(used.has(id))id=base+"-"+n++;used.add(id);return id};
 const flush=()=>{if(para.length)result.push("<p>"+inline(para.join(" "))+"</p>");para=[]};
 const endList=()=>{if(list)result.push("</"+list+">");list=null};
 const close=()=>{flush();endList();if(section)result.push("</section>");section=false};
 const lines=String(source||"").replace(/\r\n?/g,"\n").split("\n").map(l=>l.trim());
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(!line){flush();endList();continue}
  if(line.startsWith("|")&&TABLE_RULE.test(lines[i+1]||"")){
   flush();endList();
   // Um parágrafo "Tabela: ..." logo acima vira a legenda.
   const last=result[result.length-1]?.match(/^<p>Tabela: (.+)<\/p>$/);if(last)result.pop();
   const head=cells(line),rows=[];i+=2;
   while(i<lines.length&&lines[i].startsWith("|"))rows.push(cells(lines[i++]));
   i--;
   check(rows.length>0&&rows.every(r=>r.length===head.length),"tabela com número de colunas diferente do cabeçalho: "+line);
   result.push('<div class="tabela"><table class="numeros">'+(last?"<caption>"+last[1]+"</caption>":"")+'<thead><tr>'+head.map(c=>'<th scope="col">'+inline(c)+"</th>").join("")+"</tr></thead><tbody>"+
    rows.map(r=>"<tr>"+r.map((c,n)=>n?"<td>"+inline(c)+"</td>":'<th scope="row">'+inline(c)+"</th>").join("")+"</tr>").join("")+"</tbody></table></div>");
   continue;
  }
  const h=line.match(/^(#{1,3})\s+(.+)$/);
  if(h){flush();endList();const level=h[1].length===3?3:2;
   if(level===2){close();result.push('<section id="'+esc(uid(h[2]))+'">');section=true}
   result.push("<h"+level+">"+inline(h[2])+"</h"+level+">");continue}
  const ul=line.match(/^[-*]\s+(.+)$/),ol=line.match(/^\d+[.)]\s+(.+)$/);
  if(ul||ol){flush();const type=ul?"ul":"ol";if(list&&list!==type)endList();if(!list){list=type;result.push("<"+type+">")}
   result.push("<li>"+inline((ul||ol)[1])+"</li>");continue}
  if(/^>\s?/.test(line)){flush();endList();result.push("<blockquote><p>"+inline(line.replace(/^>\s?/,""))+"</p></blockquote>");continue}
  if(/^!\[[^\]]+\]\([^)]+\)$/.test(line)){flush();endList();result.push('<figure class="cms-inline-image">'+inline(line)+"</figure>");continue}
  if(/^---+$/.test(line)){flush();endList();result.push("<hr>");continue}
  endList();para.push(line);
 }
 close();flush();endList();
 return result.join("\n");
}
function copy(source,target,depth=0){
 for(const item of fs.readdirSync(source,{withFileTypes:true})){
  if(SKIP.has(item.name)||item.name.startsWith("."))continue;
  const src=path.join(source,item.name),dest=path.join(target,item.name);
  if(item.isDirectory()){fs.mkdirSync(dest,{recursive:true});copy(src,dest,depth+1)}
  else if(item.isFile()){
   // Só tipos publicáveis vão para o dist, em qualquer pasta (evita publicar backups ou arquivos avulsos).
   const ok=depth===0?/(\.html|\.xml|\.txt|\.ico|\.webmanifest|\.svg|\.webp|\.png|\.jpg|\.jpeg)$|^_redirects$|^_headers$/i:/\.(html|xml|txt|ico|webmanifest|svg|webp|png|jpe?g|gif|avif|css|js|woff2?|pdf|mp4|webm)$/i;
   if(!ok.test(item.name)){if(depth>0)console.warn("Arquivo não publicado (tipo não permitido): "+path.relative(ROOT,src));continue}
   fs.copyFileSync(src,dest);
  }
 }
}
function replace(html,re,txt,name){check(re.test(html),"trecho ausente: "+name);return html.replace(re,()=>txt)}
function buildPage(post,slug){
 const template=fs.readFileSync(path.join(ROOT,"blog/lista-de-materiais-para-reforma/index.html"),"utf8");
 const canonical=BASE+"/blog/"+slug+"/",cover=post.cover||"/assets/furadeira.webp",social=post.cover_social||cover;
 const date=post.date,updated=post.updated||post.date,category=post.category||"Guia de construção",description=post.description;
 const human=new Intl.DateTimeFormat("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
 const updatedHuman=new Intl.DateTimeFormat("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(updated+"T12:00:00Z"));
 const link="https://wa.me/5527999259494?text="+encodeURIComponent("Olá! Li o artigo "+post.title+" da Narciso. Gostaria de consultar materiais para minha obra.");
 const body=markdown(post.body);
 const heads=[...body.matchAll(/<h2>(.*?)<\/h2>/g)].map(m=>m[1].replace(/<\/?a\b[^>]*>/g,""));
 const ids=[...body.matchAll(/<section id="([^"]+)">/g)].map(m=>m[1]);
 const toc=heads.map((h,i)=>'<a href="#'+esc(ids[i]||"conteudo")+'">'+h+"</a>").join("");
 const main=[
 '<main id="conteudo">',
 '<nav class="trilha" aria-label="Navegação estrutural"><div class="wrap"><a href="/">Início</a> / <a href="/blog/">Blog</a> / <span>'+esc(post.title)+"</span></div></nav>",
 '<section class="abertura em-azul"><div class="wrap abertura-grade"><div class="abertura-texto"><span class="rotulo">'+esc(category)+' · Vila Velha / ES</span><h1>'+esc(post.title)+'</h1><p>'+esc(post.excerpt||description)+'</p><div class="autoria"><span>Por <a href="/blog/#responsabilidade">Narciso Material de Construção</a></span>'+(updated!==date?'<span><time datetime="'+esc(date)+'">Publicado em '+esc(human)+'</time> · <time datetime="'+esc(updated)+'">Atualizado em '+esc(updatedHuman)+'</time></span>':'<time datetime="'+esc(date)+'">Publicado em '+esc(human)+'</time>')+'</div></div><figure class="abertura-foto">'+img(cover,post.cover_alt||post.title,"(max-width: 899px) 100vw, 50vw",'fetchpriority="high" decoding="async"')+'<figcaption class="legenda">'+esc(post.cover_caption||post.cover_alt||post.title)+'</figcaption></figure></div></section>',
 '<div class="wrap leitura"><article class="texto cms-article">'+body+
 '<section id="narciso-orcamento"><h2>Consulte materiais na Narciso</h2><p>Nossa loja fica na Rua Barra Nova, 195, Vale Encantado, Vila Velha – ES. Envie sua lista com medidas e quantidades para consultar preços e disponibilidade.</p><p class="acoes"><a class="btn" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><use href="#icon-wa"></use></svg> Chamar no WhatsApp</a></p></section></article>',
 '<aside class="lateral"><div class="destaque-placa em-azul"><img src="/assets/logo.webp" alt="Narciso" width="60" height="60" loading="lazy"><span>Vale Encantado · Vila Velha</span><h2>Vai reformar?</h2><p>Consulte os materiais e tire dúvidas com nossa equipe.</p><a class="btn" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><use href="#icon-wa"></use></svg> Chamar no WhatsApp</a><p>Rua Barra Nova, 195 · Vila Velha</p></div>'+
 (toc?'<nav class="indice" aria-label="Neste artigo"><h2>Neste artigo</h2>'+toc+'</nav>':"")+'</aside></div>',
 '<section class="section suave"><div class="wrap"><span class="rotulo">Continue explorando</span><h2>Veja também</h2><div class="relacionados"><a href="/materiais/"><span>Produtos</span><strong>Categorias da Narciso</strong><small>Ferramentas, tintas e materiais de construção.</small><i>Ver categorias <svg aria-hidden="true"><use href="#icon-arrow"></use></svg></i></a><a href="/material-construcao-vale-encantado/"><span>Loja</span><strong>Narciso no Vale Encantado</strong><small>Endereço e atendimento no bairro.</small><i>Conhecer a loja <svg aria-hidden="true"><use href="#icon-arrow"></use></svg></i></a><a href="/blog/"><span>Artigos</span><strong>Outros guias</strong><small>Mais conteúdos de obras e reformas.</small><i>Ler artigos <svg aria-hidden="true"><use href="#icon-arrow"></use></svg></i></a></div></div></section>',
 '</main>'
 ].join("\n");
 const ld={"@context":"https://schema.org","@graph":[{"@type":"BlogPosting","@id":canonical+"#artigo","mainEntityOfPage":{"@type":"WebPage","@id":canonical},"headline":post.title,"description":description,"datePublished":date,"dateModified":updated,"inLanguage":"pt-BR","author":{"@type":"Organization","name":"Narciso Material de Construção"},"publisher":{"@type":"Organization","name":"Narciso Material de Construção","url":BASE+"/"},"image":[...new Set([cover,social])].map(f=>BASE+f)},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Início","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Blog","item":BASE+"/blog/"},{"@type":"ListItem","position":3,"name":post.title,"item":canonical}]}]};
 const size=imageSize(path.join(ROOT,social.slice(1)));
 let html=template;
 html=replace(html,/<title>[\s\S]*?<\/title>/i,"<title>"+esc(post.meta_title)+"</title>","title");
 html=replace(html,/<meta name="description" content="[^"]*"\s*\/?>/i,'<meta name="description" content="'+esc(description)+'">',"description");
 html=replace(html,/<link rel="canonical" href="[^"]*"\s*\/?>/i,'<link rel="canonical" href="'+esc(canonical)+'">',"canonical");
 for(const [prop,value] of [["og:title",post.meta_title],["og:description",description],["og:url",canonical],["og:image",BASE+social],["og:image:width",size.width],["og:image:height",size.height]]){
  html=replace(html,new RegExp('<meta property="'+prop+'" content="[^"]*"\\s*/?>',"i"),'<meta property="'+prop+'" content="'+esc(value)+'">',prop)
 }
 html=replace(html,/<meta property="article:published_time" content="[^"]*"\s*\/?>/i,'<meta property="article:published_time" content="'+esc(date)+'T12:00:00-03:00">',"date");
 html=replace(html,/<script type="application\/ld\+json">[\s\S]*?<\/script>/i,'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,"\\u003c")+"</script>","schema");
 html=html.replace(/<link rel="preload"[^>]*as="image"[^>]*>\n?/i,"");
 const begin=html.indexOf('<main id="conteudo">'),end=html.indexOf("</main>",begin);check(begin>0&&end>begin,"main ausente no template");
 html=html.slice(0,begin)+main+html.slice(end+7);
 html=html.replace(/<div aria-label="Ações rápidas" class="mobile-bar"[^>]*>[\s\S]*?<\/div>/i,'<div aria-label="Ações rápidas" class="mobile-bar" id="mobileBar" role="region"><a href="#conteudo" class="btn btn-line">Ler artigo</a><a href="'+esc(link)+'" class="btn" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><use href="#icon-wa"></use></svg> Chamar no WhatsApp</a></div>');
 html=html.replace(/ aria-current="page"/g,"");
 check((html.match(/<h1\b/g)||[]).length===1,"H1 duplicado");
 check(html.includes('rel="canonical" href="'+canonical+'"'),"canonical ausente");
 check(html.includes("<!--parte:cabeca-->"),"partes compartilhadas ausentes");
 return html;
}
function listing(posts){
 if(!posts.length)return;
 const file=path.join(OUT,"blog/index.html");let html=fs.readFileSync(file,"utf8");
 const marker='<div class="cats vitrine guias">';check(html.includes(marker),"blog index alterado");
 const cards=posts.map(({data,slug})=>{
  const route="/blog/"+slug+"/",cover=data.cover||"/assets/furadeira.webp";
  const human=new Intl.DateTimeFormat("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(data.date+"T12:00:00Z"));
  return '<article class="cat guia"><a class="cat-photo" href="'+esc(route)+'" aria-label="Ler '+esc(data.title)+'">'+img(cover,data.cover_alt||data.title,"(max-width: 759px) 112px, (max-width: 899px) 46vw, 400px",'loading="lazy" decoding="async"')+'</a><div class="cat-text"><span class="rotulo">'+esc(data.category||"Guia de obra")+'</span><h3>'+esc(data.title)+'</h3><p>'+esc(data.excerpt||data.description)+'</p><div class="data"><time datetime="'+esc(data.date)+'">'+esc(human)+'</time></div><a class="elo" href="'+esc(route)+'">Ler guia <svg aria-hidden="true"><use href="#icon-arrow"></use></svg></a></div></article>';
 }).join("\n");
 html=html.replace(marker,()=>marker+"\n"+cards);
 const re=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i,found=html.match(re);
 check(found,"Schema Blog não encontrado");
 const graph=JSON.parse(found[1]);
 // A lista fica no CollectionPage dentro de @graph; antes o gerador só olhava o topo e os artigos do CMS ficavam de fora.
 const holder=[graph,...(Array.isArray(graph["@graph"])?graph["@graph"]:[])].find(n=>n&&n.mainEntity&&Array.isArray(n.mainEntity.itemListElement));
 check(holder,"lista de artigos (ItemList) não encontrada no JSON-LD do blog");
 if(holder){
  const newItems=posts.map(({data,slug})=>({"@type":"ListItem","item":{"@type":"Article","headline":data.title,"description":data.description,"url":BASE+"/blog/"+slug+"/","datePublished":data.date,"image":BASE+(data.cover||"/assets/furadeira.webp"),"author":{"@type":"Organization","name":"Narciso Material de Construção"}}}));
  holder.mainEntity.itemListElement=[...newItems,...holder.mainEntity.itemListElement].map((x,i)=>({...x,position:i+1}));
  html=html.replace(re,()=>'<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,"\\u003c")+"</script>");
 }
 fs.writeFileSync(file,html);
}
function sitemap(posts){
 if(!posts.length)return;
 const file=path.join(OUT,"sitemap.xml");let xml=fs.readFileSync(file,"utf8");check(xml.includes("</urlset>"),"sitemap ausente");
 let added="";
 for(const {slug,data} of posts){
  const canonical=BASE+"/blog/"+slug+"/";check(!xml.includes("<loc>"+canonical+"</loc>"),"URL duplicada no sitemap: "+slug);
  added+="<url><loc>"+esc(canonical)+"</loc><lastmod>"+(data.updated||data.date)+"</lastmod></url>\n";
 }
 fs.writeFileSync(file,xml.replace("</urlset>",added+"</urlset>"));
}
async function main(){
 check(fs.existsSync("index.html")&&fs.existsSync("sitemap.xml"),"Home ou sitemap não encontrados");
 fs.rmSync(OUT,{force:true,recursive:true});fs.mkdirSync(OUT,{recursive:true});copy(ROOT,OUT);
 const posts=[];
 if(fs.existsSync(ARTICLES))for(const name of fs.readdirSync(ARTICLES).sort()){
  if(!name.endsWith(".json"))continue;
  let data;
  try{data=JSON.parse(fs.readFileSync(path.join(ARTICLES,name),"utf8"))}catch(e){throw Error("Build Pages CMS: JSON inválido em "+name+" ("+e.message+")")}
  if(data.published!==true)continue;
  const slug=name.slice(0,-5);
  check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),"slug inválido: "+name);
  check(!data.slug||data.slug===slug,"slug diferente do nome do arquivo: "+name);
  check(typeof data.title==="string"&&data.title.trim().length>=8,"título ausente: "+name);
  check(typeof data.meta_title==="string"&&data.meta_title.trim().length>=8,"título SEO ausente: "+name);
  check(typeof data.description==="string"&&data.description.trim().length>=50,"descrição curta: "+name);
  check(typeof data.body==="string"&&data.body.trim().length>=120,"texto curto: "+name);
  check(validDate(data.date),"data inválida: "+name);
  if(data.date>new Date(+agora()-108e5).toISOString().slice(0,10))console.warn("Aviso, artigos: "+name+" tem data futura e já será publicado.");
  if(data.updated!==undefined){check(validDate(data.updated),"data de atualização inválida: "+name);check(data.updated>=data.date,"atualização anterior à publicação: "+name)}
  const cover=data.cover||"/assets/furadeira.webp";
  check(LOCAL_IMAGE.test(cover),"capa fora de /assets/: "+name);
  check(fs.existsSync(path.join(ROOT,cover.slice(1))),"imagem da capa não encontrada: "+cover);
  if(data.cover_social)check(LOCAL_IMAGE.test(data.cover_social)&&fs.existsSync(path.join(ROOT,data.cover_social.slice(1))),"imagem para redes sociais não encontrada em /assets/: "+data.cover_social);
  const target=path.join(OUT,"blog",slug,"index.html");
  check(!fs.existsSync(target),"Não sobrescrever artigo antigo: "+slug);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,buildPage(data,slug));posts.push({data,slug});
 }
 posts.sort((a,b)=>b.data.date.localeCompare(a.data.date));
 listing(posts);sitemap(posts);
 // Cabeçalho, rodapé e fontes: uma cópia só, em partes/.
 montarPartes(ROOT,OUT);
 // Horário, fotos reais e faixa permanente: content/loja.json.
 const loja=lerLoja(ROOT),faixas=lerFaixas(ROOT),previas={};
 for(const f of paginas(OUT)){
  const html=fs.readFileSync(f,"utf8");
  // Só nos Deploy Previews: a home sem campanha com cada opção de faixa, para a Nexofaro comparar.
  if(f===path.join(OUT,"index.html")&&(process.env.CONTEXT==="deploy-preview"||process.env.NARCISO_PREVIA==="1"))FAIXAS.forEach((n,i)=>{previas["opcao-"+(i+1)+"-"+n]=aplicarLoja(html,{...loja,faixa:n},faixas)});
  fs.writeFileSync(f,aplicarLoja(html,loja,faixas));
 }
 // Ofertas: content/campanhas decide o que está vigente e o que já é histórico em todas as páginas.
 const {campanhas}=publicarCampanhas(ROOT,OUT);
 for(const c of campanhas)console.log("Campanha "+c.id+": "+c.fase);
 for(const f of paginas(OUT))fs.writeFileSync(f,entidade(fs.readFileSync(f,"utf8"),loja));
 // Sitemap com a data real de cada página, antes da validação.
 await datarSitemap(ROOT,OUT,agora());
 const versionados=versionar(OUT);
 check(fs.existsSync(path.join(OUT,"assets/sistema.css")),"sistema.css ausente");
 check(fs.existsSync(path.join(OUT,"materiais/tintas/index.html")),"categoria existente ausente");
 check(!fs.existsSync(path.join(OUT,"content"))&&!fs.existsSync(path.join(OUT,".pages.yml")),"rascunhos/configuração publicados");
 // O próprio build confere o resultado: se houver defeito real, a Netlify mantém a versão anterior no ar.
 const {errors,warnings}=validateSite(OUT,{cmsArticles:posts});
 for(const w of warnings)console.warn("Aviso: "+w);
 check(!errors.length,"validação do site encontrou "+errors.length+" erro(s):\n - "+errors.join("\n - "));
 for(const [nome,html] of Object.entries(previas)){
  const semCampanha=aplicar(html,lerCampanhas(ROOT,Date.parse("2100-01-01")),"/").html.replace(/<meta[^>]*name="robots"[^>]*>|<meta content="[^"]*" name="robots"[^>]*>/i,'<meta name="robots" content="noindex,nofollow">').replaceAll('href="#','href="/faixas/'+nome+'/#');
  let final=semCampanha;for(const [de,para] of versionados)final=final.replaceAll(de,para);
  fs.mkdirSync(path.join(OUT,"faixas",nome),{recursive:true});fs.writeFileSync(path.join(OUT,"faixas",nome,"index.html"),final);
 }
 gravarCabecalhos(OUT);
 console.log("Narciso: site pronto para Netlify. Artigos CMS publicados: "+posts.length);
}
await main();
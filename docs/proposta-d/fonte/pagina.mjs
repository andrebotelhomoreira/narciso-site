// Proposta D: a mesma matéria-prima funcional das outras propostas, numa composição própria.
export const propostaD=()=>({B,sec,cats,pic,icon,lazy,brand,cta,heroWa,partes})=>{
 const fatias=[["alvenaria",760,783,"50% 60%"],["hidraulica",420,582,"50% 50%"],["eletrica",470,499,"60% 60%"],["ferramentas",470,512,"8% 60%"],["tintas",440,534,"30% 30%"]];
 const frente=(f,w,h)=>pic(`home/frente-${f}.webp`,w,h,[260,360,w],f==="alvenaria"?"(max-width: 759px) 40vw, 27vw":"(max-width: 759px) 30vw, 24vw","",'decoding="async"'+(f==="alvenaria"?' fetchpriority="high"':""));
 const fotos=`<div class="frente" role="img" aria-label="Materiais da fundação ao acabamento: cimento com blocos, tijolos, areia e brita; caixa de gordura; cabos elétricos; furadeira; e tinta acrílica"><div>${fatias.map(([f,w,h,p])=>`<span>${frente(f,w,h).replace("<img ",`<img style="--f:${p}" `)}</span>`).join("")}</div></div>`;
 const cartoes=cats.map(([t,href,f,w,h,p],i)=>`<li class="cat cat-${i+1}"><a class="cat-photo" aria-hidden="true" tabindex="-1" data-track="category" href="${href}">${pic(f,w,h,[240,400,720,900],i===0?"(max-width: 899px) 96vw, 32vw":i<3?"(max-width: 899px) 48vw, 32vw":"(max-width: 899px) 48vw, 24vw","",lazy)}</a><div class="cat-text"><h3><a data-track="category" href="${href}">${t}</a></h3><p>${p}</p></div></li>`).join("\n");
 const fone=`<a class="header-phone" href="https://wa.me/5527999259494" rel="noopener noreferrer" target="_blank">${icon("wa")} (27) 99925-9494</a>`;
 const swap=`<div class="swap" id="headerSwap">${fone}<a class="btn header-cta" href="#orcamento">Pedir orçamento</a></div>`;
 const seta=(href,t,tipo)=>`<a class="seta" data-track="${tipo}" href="${href}">${t} ${icon("arrow")}</a>`;
 const oferta=B.deal.replace(/<!--\/?destaque-->|<script>[\s\S]*?<\/script>/g,"").replace(' data-valid-until="{{ate_iso}}" hidden=""',"").replace('class="deal"','class="placa"');
 if(/hidden|valid-until/.test(oferta))throw Error("oferta: o trecho da home mudou");
 const quick=`<div class="quick"><p id="quickLabel">Orçamento rápido: o que você precisa?</p><ul aria-labelledby="quickLabel">${cats.filter(c=>c[6]).map(c=>`<li><a class="ficha" data-category="${c[6]}" href="#orcamento">${c[7]}</a></li>`).join("")}</ul></div>`;
 const formato=s=>s.replace('class="quote"','class="quote em-laranja"');
 return {d:{
  fonts:"family=Sofia+Sans+Extra+Condensed:wght@800&amp;family=Sofia+Sans:wght@400..700",
  hero:["home/frente-alvenaria.webp",760,783,[260,360,760],"(max-width: 759px) 40vw, 27vw",""],
  header:`<aside aria-label="Endereço e entrega" class="utility em-azul"><div class="wrap"><span><span class="so-largo">Rua Barra Nova, 195 · </span>Vale Encantado, Vila Velha</span><span class="so-largo">Entrega sem frete nos bairros atendidos: consulte o seu</span><a href="/#contato">${icon("pin")} Fale conosco</a></div></aside>
<header class="header" id="header"><div class="wrap">${brand}${B.search}<div class="actions">${swap}${B.theme}${B.menu}</div></div>
<div class="wrap"><nav aria-label="Departamentos" class="deps">${cats.map(c=>`<a data-track="category" href="${c[1]}">${c[7]}</a>`).join("")}</nav><nav aria-label="Navegação principal" class="nav" id="mainNav"><a href="/materiais/">Materiais</a><a href="/ofertas/">Ofertas</a><a href="/calculadoras/">Calculadoras</a><a href="/blog/">Guias</a><a href="#etapas">Etapas</a></nav></div></header>`,
  main:()=>`<section aria-labelledby="heroTitle" class="hero em-azul" id="inicio"><div class="wrap"><div class="hero-main"><div class="hero-copy"><p class="hero-kicker">Da fundação ao acabamento</p>
<h1 id="heroTitle"><span>Material de</span> <span>construção</span> <em>em Vila Velha.</em></h1>
${B.heroP}
<div class="hero-ctas">${cta.replace('btn btn-main','btn btn-main')}<a class="hero-more" href="/materiais/">Ver categorias</a>${heroWa}</div>
${fotos}</div></div>
${quick}</div></section>
<section aria-labelledby="offersTitle" class="faixa em-laranja" id="ofertas"><div class="wrap"><!--destaque-->${oferta}<!--sem-destaque--><!--/destaque--><div class="faixa-texto">${B.offersH}${B.offersP}${seta("/ofertas/","Ver ofertas e campanhas","offer")}</div></div></section>
${sec.produtos(cartoes,seta("/materiais/","Todas as categorias","category")+"\n"+B.photoNote)}
${formato(sec.orcamento())}
${sec.etapas}
${sec.calculadoras}
${sec.guias(B.guides.replace('class="guides"','class="guides lista"'))}
${B.about}
<ul class="facts wrap">${B.facts}</ul>
${B.faq}
${B.contact}`
 }};
};

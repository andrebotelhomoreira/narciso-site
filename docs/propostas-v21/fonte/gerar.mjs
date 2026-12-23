// Gera o index.html de cada proposta a partir do index.html da V2 (raiz do repositório).
// O que é funcional (metadados, JSON-LD, busca, formulário, textos, links) é recortado da V2, nunca redigitado.
import fs from "node:fs";
import path from "node:path";

// extra(ctx): outra proposta montada com os mesmos blocos funcionais (usado pela proposta D).
export function gerar(raiz,extra){
 const v2=fs.readFileSync(path.join(raiz,"index.html"),"utf8");
 const cut=(a,b,from=0)=>{const i=v2.indexOf(a,from),j=v2.indexOf(b,i);if(i<0||j<0)throw Error("trecho não encontrado: "+a);return v2.slice(i,j+b.length)};
 const pic=(file,w,h,widths,sizes,alt,extra)=>{
  const u=n=>`/.netlify/images?url=${encodeURIComponent("/assets/"+file)}&amp;w=${n}&amp;fm=webp&amp;q=72`;
  return `<img alt="${alt}" height="${h}" width="${w}" sizes="${sizes}" src="${u(widths[1])}" srcset="${widths.map(n=>u(n)+" "+n+"w").join(", ")}" ${extra}/>`;
 };
 const lazy='loading="lazy" decoding="async"',eager='fetchpriority="high" decoding="async"';
 const icon=n=>`<svg aria-hidden="true"><use href="#icon-${n}"></use></svg>`;

 const B={
  symbols:cut('<svg aria-hidden="true" style="position:absolute','</svg>\n<a class="skip').replace(/\n<a class="skip$/,""),
  search:cut('<form action="/materiais/" class="search"',"</form>"),
  theme:cut('<button aria-label="Ativar modo escuro"',"</button>"),
  menu:cut('<button aria-controls="mainNav"',"</button>"),
  facts:cut("<li><strong>Materiais para sua obra","</ul>").replace("</ul>",""),
  form:cut('<div class="sheet">','</form>\n</div>'),
  inform:cut('<div class="inform">','</p></div>'),
  stages:cut('<ol class="stages">',"</ol>").replace(/<span aria-hidden="true" class="course course-(\d)"><\/span>/g,'<span aria-hidden="true" class="step">$1</span>'),
  stagesNote:cut('<p class="note">Em todas as etapas',"</p>"),
  calcs:cut('<ul class="calcs">',"</ul>"),
  // A mesma conferência do home.js, feita antes da primeira pintura: a oferta não empurra o texto ao lado.
  deal:'<!--destaque-->'+cut('<a class="deal"',"</a>")+'<script>(e=>{if(Date.now()<=Date.parse(e.dataset.validUntil))e.hidden=false})(document.currentScript.previousElementSibling)</script><!--/destaque-->',
  guides:cut('<ul class="guides">',"</ul>"),
  about:cut('<div class="about">','</section>\n</div></div>'),
  faq:cut('<section aria-labelledby="faqTitle"',"</section>"),
  contact:cut('<section aria-labelledby="contactTitle"',"</section>"),
  // O rodapé não repete o botão de orçamento: ele já está no topo fixo e na barra do celular.
  footer:cut('<footer class="footer">',"</footer>").replace('<a class="btn" href="#orcamento">Pedir orçamento</a></div>\n<div class="foot-grid">','</div>\n<div class="foot-grid">'),
  bar:cut('<div aria-label="Ações rápidas"',"</div>"),
  intro:id=>{const i=v2.indexOf(`id="${id}"`);const s=v2.indexOf('<div class="intro">',i);return v2.slice(s,v2.indexOf("</div>",s)+6)},
  heroP:cut("<p>Na Narciso, no Vale Encantado","</p>"),
  offersH:cut('<h2 id="offersTitle">',"</h2>"),
  offersP:cut("<p>As campanhas da Narciso","</p>"),
  quoteH:cut('<h2 id="quoteTitle">',"</h2>"),
  quoteP:cut("<p>Não precisa procurar item por item","</p>"),
  photoNote:cut('<p class="note">Fotos e imagens',"</p>")
 };
 const brand='<a class="brand" href="/"><img alt="" height="150" src="assets/logo.webp" width="150"/><span><strong>Narciso</strong><small>Material de construção</small></span></a>';
 // Um lugar, duas funções: telefone enquanto o botão de orçamento da abertura está visível; depois, o próprio botão.
 const swap=`<div class="swap" id="headerSwap"><a class="header-phone" href="https://wa.me/5527999259494" rel="noopener noreferrer" target="_blank">${icon("wa")} (27) 99925-9494</a><a class="btn header-cta" href="#orcamento">Pedir orçamento</a></div>`;
 const actions=`<div class="actions">${swap}${B.theme}${B.menu}</div>`;
 const general='<a href="/materiais/">Materiais</a><a href="#etapas">Etapas da obra</a><a href="/calculadoras/">Calculadoras</a><a href="/blog/">Guias</a><a href="/ofertas/">Ofertas</a><a href="/#contato">Contato</a>';
 const nav=inner=>`<nav aria-label="Navegação principal" class="nav" id="mainNav">${inner}</nav>`;
 const cta='<a class="btn btn-main" href="#orcamento">Pedir orçamento</a>';
 const offersLink='<a class="offers-link" data-track="offer" href="/ofertas/">Ver ofertas e campanhas</a>';

 // [título, destino, arquivo, largura, altura, texto, categoria do orçamento, nome curto]
 const cats=[
  ["Construção e alvenaria","/materiais/construcao-alvenaria/","home/blocos-e-agregados.webp",1122,558,"Cimento, areia, brita, blocos e tijolos para fundação, estrutura e paredes.","Materiais básicos e alvenaria","Cimento e alvenaria"],
  ["Ferramentas","/materiais/ferramentas/","home/ferramentas.webp",960,630,"Na foto: furadeira Black+Decker 12V. Consulte modelos e disponibilidade.","Ferramentas","Ferramentas"],
  ["Elétrica","/materiais/eletrica/","home/eletrica.webp",960,744,"Na foto: bobinas de cabos elétricos Corfio. Consulte modelos e disponibilidade.","Elétrica e cabos","Elétrica"],
  ["Hidráulica","/materiais/hidraulica/","home/hidraulica.webp",960,793,"Na foto: caixa de gordura Fortlev com cesto de limpeza. Consulte modelos e disponibilidade.","Hidráulica","Hidráulica"],
  ["Revestimentos","/materiais/revestimentos/","home/revestimentos.webp",960,756,"Na foto: cunhas Cortag para nivelamento de pisos. Consulte modelos e disponibilidade.","Pisos e revestimentos","Pisos e revestimentos"],
  ["Tintas &amp; pintura","/materiais/tintas/","home/tintas-larga.webp",960,720,"Na foto: tinta acrílica elástica Carfort. Consulte modelos e disponibilidade.","Tintas e pintura","Tintas"],
  ["Churrasqueiras","/churrasqueiras-vila-velha/","churrasqueira-giratoria-narciso.webp",720,958,"Na foto: churrasqueira com espetos giratórios.","","Churrasqueiras"]
 ];
 const cat=(sizes)=>cats.map(([t,href,f,w,h,p],i)=>`<li class="cat cat-${i+1}"><a class="cat-photo" aria-hidden="true" tabindex="-1" data-track="category" href="${href}">${pic(f,w,h,[240,400,640,900],sizes[i]||sizes[0],"",lazy)}</a><div class="cat-text"><h3><a data-track="category" href="${href}">${t}</a></h3><p>${p}</p></div></li>`).join("\n");
 const all='<li class="cat cat-all"><a data-track="category" href="/materiais/"><strong>Todas as categorias</strong><span>Veja o mapa completo de materiais</span></a></li>';
 const quick=`<div class="quick"><p id="quickLabel">Orçamento rápido: o que você precisa?</p><ul aria-labelledby="quickLabel">${cats.filter(c=>c[6]).map(c=>`<li><a data-category="${c[6]}" href="#orcamento">${c[7]}</a></li>`).join("")}</ul></div>`;

 // O título é o mesmo; na B ele cabe em uma linha e na C desce no ângulo do N.
 // No celular o telefone do topo não aparece: o WhatsApp direto da V2 ocupa o lugar de "Ver categorias".
 const wa=v2.match(/<a class="btn btn-line" (href="https:\/\/wa\.me[^>]*>)<svg[^]*?<\/svg> Falar no WhatsApp<\/a>/);if(!wa)throw Error("WhatsApp da abertura mudou na V2");
 const heroWa=`<a class="hero-wa" ${wa[1]}Falar no WhatsApp</a>`;
 const partes=["Pediu.","Cotou.","Resolveu."];
 if(!B.quoteH.includes(partes.join("<br/>")))throw Error("título do orçamento mudou na V2");
 const tituloB=B.quoteH.replace(/<br\/>/g," "),tituloC=B.quoteH.replace(partes.join("<br/>"),partes.map(p=>`<span>${p}</span>`).join("<br/>"));
 const guiaFoto=B.guides.replace("</strong></a>",`</strong>${pic("home/eletricista.webp",1050,840,[360,640,1000],"(max-width: 999px) 100vw, 48vw","",lazy)}</a>`);

 const sec={
  produtos:(list,note=B.photoNote)=>`<section aria-labelledby="productsTitle" class="section wrap products" id="produtos">\n${B.intro("produtos")}\n<ul class="cats">\n${list}\n</ul>\n${note}\n</section>`,
  orcamento:(q=B.quoteH)=>`<section aria-labelledby="quoteTitle" class="quote" id="orcamento"><div class="wrap">\n<div class="quote-copy">${q}${B.quoteP}</div>\n${B.form}\n${B.inform}\n</div></section>`,
  etapas:`<section aria-labelledby="stagesTitle" class="section wrap" id="etapas">\n${B.intro("etapas")}\n${B.stages}\n${B.stagesNote}\n</section>`,
  calculadoras:`<section aria-labelledby="toolsTitle" class="section wrap" id="calculadoras">\n${B.intro("calculadoras")}\n${B.calcs}</section>`,
  guias:(g=B.guides)=>`<section aria-labelledby="guidesTitle" class="section wrap" id="guias">\n${B.intro("guias")}\n${g}</section>`
 };

 const P={
  a:{
   fonts:"family=Sofia+Sans+Extra+Condensed:wght@800&amp;family=Sofia+Sans:wght@400..700",
   hero:["home/furadeira-larga.webp",1050,758,[420,640,860,1050],"(max-width: 999px) 100vw, 46vw","Mão segurando uma furadeira laranja e preta sobre uma peça de madeira"],
   header:`<header class="header" id="header"><div class="wrap">${brand}${B.search}${actions}${nav(general)}</div></header>`,
   main:h=>`<section aria-labelledby="heroTitle" class="hero" id="inicio"><div class="wrap">
<h1 id="heroTitle"><span>Material de <span>construção</span></span> <em>em Vila Velha.</em></h1>
<div class="hero-photo">${h}</div>
<div class="hero-copy">${B.heroP}<div class="hero-ctas">${cta}<a class="hero-more" href="/materiais/">Ver categorias</a>${heroWa}</div></div>
</div>
<section aria-labelledby="offersTitle" class="offers" id="ofertas"><div class="wrap">${B.deal}<div class="offers-text">${B.offersH}${B.offersP}${offersLink}</div></div></section>
</section>
${sec.produtos(cat(["(max-width: 999px) 34vw, 42vw"]))}
${sec.orcamento()}
${sec.etapas}
${sec.calculadoras}
${sec.guias(guiaFoto)}
<ul class="facts wrap">${B.facts}</ul>
${B.about}
${B.faq}
${B.contact}`
  },
  b:{
   fonts:"family=Rubik:wght@400..700",
   hero:["home/alvenaria.webp",1122,1118,[360,560,800,1100],"(max-width: 759px) 46vw, 32vw","Sacos de cimento Nassau de 50 kg com blocos, tijolos, areia e brita"],
   header:`<aside aria-label="Endereço e entrega" class="utility"><div class="wrap"><a href="/#contato">${icon("pin")} Rua Barra Nova, 195 · Vale Encantado, Vila Velha</a><span>Entrega sem frete nos bairros atendidos: consulte o seu</span></div></aside>
<header class="header" id="header"><div class="wrap">${brand}${B.search}${actions}</div>${nav(`<div class="wrap"><div class="sectors"><a class="nav-all" href="/materiais/">Materiais</a>${cats.map(c=>`<a data-track="category" href="${c[1]}">${c[7]}</a>`).join("")}</div><div class="general"><a href="/ofertas/">Ofertas</a><a href="/calculadoras/">Calculadoras</a><a href="/blog/">Guias</a><a href="#etapas">Etapas</a></div></div>`)}</header>`,
   main:h=>`<div class="shop wrap"><section aria-labelledby="heroTitle" class="hero" id="inicio">
<div class="hero-copy"><h1 id="heroTitle">Material de construção em Vila Velha.</h1>${B.heroP}<div class="hero-ctas">${cta}<a class="hero-more" href="/materiais/">Ver categorias</a>${heroWa}</div></div>
<div class="hero-photo">${h}</div>
${quick}</section>
<section aria-labelledby="offersTitle" class="offers" id="ofertas">${B.deal}<div class="offers-text">${B.offersH}${B.offersP}${offersLink}</div></section></div>
${sec.produtos(cat(["(max-width: 759px) 46vw, 24vw"])+"\n"+all)}
${sec.orcamento(tituloB)}
${sec.etapas}
${sec.calculadoras}
${sec.guias()}
${B.about}
<ul class="facts wrap">${B.facts}</ul>
${B.faq}
${B.contact}`
  },
  c:{
   fonts:"family=Barlow:wght@400;500;600;700&amp;family=Bitter:wght@800",
   hero:["home/alvenaria.webp",1122,1118,[420,640,860,1100],"(max-width: 999px) 100vw, 56vw","Sacos de cimento Nassau de 50 kg com blocos, tijolos, areia e brita"],
   header:`<header class="header" id="header"><div class="wrap">${brand}${B.search}${actions}${nav(general)}</div></header>`,
   main:h=>`<section aria-labelledby="heroTitle" class="hero" id="inicio">
<div class="hero-photo">${h}</div>
<div class="wrap"><div class="hero-copy"><h1 id="heroTitle">Material de construção em Vila Velha.</h1>${B.heroP}<div class="hero-ctas">${cta}<a class="hero-more" href="/materiais/">Ver categorias</a>${heroWa}</div></div></div>
</section>
<section aria-labelledby="offersTitle" class="offers" id="ofertas"><div class="band band-1">${B.deal}</div><div class="band band-2"><div class="offers-text">${B.offersH}${B.offersP}${offersLink}</div></div></section>
${sec.produtos(cat(["(max-width: 999px) 100vw, 58vw",...Array(6).fill("(max-width: 639px) 50vw, 40vw")])+"\n"+all)}
${sec.orcamento(tituloC)}
${sec.etapas}
<div class="plan">${sec.calculadoras}
${sec.guias()}</div>
<ul class="facts wrap">${B.facts}</ul>
${B.about}
${B.faq}
${B.contact}`
  }
 };
 if(extra)Object.assign(P,extra({B,sec,cats,pic,icon,lazy,eager,brand,cta,heroWa,offersLink,partes}));
 const out={};
 for(const [k,p] of Object.entries(P)){
  const [f,w,h,ws,sizes,alt]=p.hero,img=pic(f,w,h,ws,sizes,alt,eager);
  const src=img.match(/ src="([^"]+)"/)[1],set=img.match(/srcset="([^"]+)"/)[1];
  let head=v2.slice(0,v2.indexOf("<body"));
  const swapTag=(re,to)=>{if(!re.test(head))throw Error("cabeça: "+re);head=head.replace(re,()=>to)};
  swapTag(/family=Archivo:wght@400\.\.750/,p.fonts);
  swapTag(/<link as="image"[^>]+>/,`<link as="image" fetchpriority="high" href="${src}" imagesizes="${sizes}" imagesrcset="${set}" rel="preload" type="image/webp"/>`);
  out[k]=head+`<body class="home">\n${B.symbols}\n<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>\n${p.header}\n<main id="conteudo">\n${p.main(img)}\n</main>\n${B.footer}\n${B.bar}\n<script defer="" src="assets/site.js"></script><script defer="" src="assets/home.js"></script>\n</body>\n</html>\n`;
 }
 return out;
}

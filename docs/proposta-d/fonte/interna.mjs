// Prova de reuso: a página /ofertas/ real, com o mesmo conteúdo, vestida só com sistema.css (sem CSS próprio).
// Sai em /sistema/ofertas/ na prévia. A página verdadeira /ofertas/ não muda.
import fs from "node:fs";
import path from "node:path";
export function interna(pasta){
 const ler=r=>fs.readFileSync(path.join(pasta,"dist",r,"index.html"),"utf8"),home=ler(""),velha=ler("ofertas");
 const entre=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error("interna: "+a);return s.slice(i,j+b.length)};
 const raizLinks=s=>s.replace(/href="#(?!conteudo|icon)/g,'href="/#').replace(/(src|href)="assets\//g,'$1="/assets/');
 let main=entre(velha,"<main","</main>");
 for(const [a,b] of [['class="of-page"',''],['of-crumb container','trilha wrap'],['class="of-hero"','class="abertura em-azul"'],['of-kicker','rotulo'],['class="of-section of-faq"','class="section"'],['class="of-section"','class="section"'],['class="of-grid"','class="grade de-tres"'],['class="of-price"','class="preco"'],['of-card of-campaign','bloco'],['class="of-card"','class="bloco"'],['class="of-status"','class="aviso"'],['class="of-related"','class="grade de-tres"'],['class="of-cta"','class="hero-ctas"'],['btn btn-orange','btn'],['class="container"','class="wrap"'],[' style="color:inherit"','']])main=main.replaceAll(a,b);
 if(/class="[^"]*\bof-/.test(main))throw Error("interna: classe antiga sem equivalente");
 // Só a cabeça visual: noindex, porque é um mostruário.
 const cabeca=entre(home,"<!doctype","</head>").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,"").replace(/<link href="assets\/home\.css[^>]*>/,"").replace(/<link as="image"[^>]*>/,"").replace(/<meta content="index[^>]*>/,'<meta content="noindex" name="robots"/>').replace(/<title>[^<]*/,"<title>Mostruário: ofertas no novo sistema");
 const pagina=raizLinks(cabeca+'<body>'+entre(home,'<svg aria-hidden="true" style','</svg>\n')+entre(home,'<a class="skip-link"','</a>')+entre(home,'<aside aria-label="Endereço','</aside>')+entre(home,'<header','</header>'))+main+raizLinks(entre(home,'<footer','</footer>')+entre(home,'<script defer="" src="assets/site.js','</body>'))+"</html>";
 fs.mkdirSync(path.join(pasta,"dist/sistema/ofertas"),{recursive:true});fs.writeFileSync(path.join(pasta,"dist/sistema/ofertas/index.html"),pagina);
}

// Explica as 3 divergências de SEO da home: compara a D com a V2 e com a home publicada hoje, sem depender da ordem.
// Uso: node docs/proposta-d/comparar-seo.mjs <dist da D> <dist da V2>
import fs from "node:fs";
import {extractPages} from "../../scripts/lib/site-audit.mjs";
const [d,v]=process.argv.slice(2),home=x=>extractPages(x).find(p=>p.url==="/");
const D=home(d),V=home(v),P=JSON.parse(fs.readFileSync("tests/seo-baseline.json","utf8")).pages["/"];
const saldo=(a,b)=>{const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);for(const x of b)m.set(x,(m.get(x)||0)-1);return [...m].filter(([,n])=>n).map(([x,n])=>(n>0?"+":"")+n+" "+x)};
const h=p=>p.headings.map(x=>x.level+" "+x.text),l=p=>p.internalLinks.map(x=>x.href+" | "+x.text),dest=p=>[...new Set(p.internalLinks.map(x=>new URL(x.href,"https://x.y/").pathname+new URL(x.href,"https://x.y/").hash))],w=p=>p.mainText.toLowerCase().match(/[\p{L}\d,/]+/gu);
for(const [n,B] of [["V2",V],["publicada",P]]){
 console.log("\n== D x "+n);
 console.log("títulos (sem ordem):",saldo(h(D),h(B)));
 console.log("ordem dos títulos:",JSON.stringify(h(D).map(x=>h(B).indexOf(x))));
 console.log("links (sem ordem):",saldo(l(D),l(B)));
 console.log("destinos perdidos:",dest(B).filter(x=>!dest(D).includes(x)),"novos:",dest(D).filter(x=>!dest(B).includes(x)));
 console.log("palavras do texto principal:",w(D).length,"x",w(B).length,"| saldo:",saldo(w(D),w(B)).join("; "));
}
for(const c of ["title","description","canonical","robots","h1","og","twitter","jsonLd"])console.log(c,JSON.stringify(D[c])===JSON.stringify(P[c])?"igual à publicada":"DIFERENTE");

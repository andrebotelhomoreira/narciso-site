// Testa assets/site.js sem navegador e sem rede: mensagens, privacidade, eventos e duplicidade.
// Uso: node scripts/test-orcamento.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const js=fs.readFileSync(new URL("../assets/site.js",import.meta.url),"utf8");
const NUMBER="https://wa.me/5527999259494";

function page({fields={},form,host="localhost",search="",hash="",referrer="",pathname="/pagina/",is404=false,gtag,pageCategory,formCta,links=[]}){
 const make=(id,value="")=>({id,value,hidden:true,focused:false,attrs:{},handlers:{},classList:{add(){},remove(){},toggle(){}},
  addEventListener(k,f){(this.handlers[k]??=[]).push(f)},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){this.focused=true},querySelectorAll:()=>[]});
 const els={};
 for(const [id,v] of Object.entries(fields))els[id]=make(id,v);
 if(form){els[form]=make(form);if(formCta)els[form].closest=()=>({dataset:{cta:formCta}});}
 const doc=make("document"),scripts=[],opened=[],timers=[],replaced=[],popups=[];
 const window={dataLayer:undefined,gtag,matchMedia:()=>({matches:true}),open:(u,t,f)=>popups.push([u,t,f]),history:{state:null,replaceState:(st,t,u)=>replaced.push(u)},location:{hostname:host,origin:"https://"+host,search,hash,pathname,href:"https://"+host+pathname+search+hash,assign:u=>opened.push(u)}};
 const document=Object.assign(doc,{body:pageCategory===undefined?undefined:{dataset:{pageCategory}},documentElement:{classList:{add(){}},dataset:{},hasAttribute:n=>n==="data-404"&&is404},title:"Título",referrer,getElementById:id=>els[id]||null,querySelectorAll:sel=>sel==="a[href]"?links:[],createElement:()=>({}),head:{appendChild:s=>scripts.push(s.src)}});
 vm.runInNewContext(js,{window,document,URL,URLSearchParams,Date,Intl,encodeURIComponent,WeakMap,localStorage:{getItem:()=>null,setItem(){}},setTimeout:f=>timers.push(f)});
 const calls=()=>Array.from(window.dataLayer,a=>Array.from(a));
 return {doc,els,opened,scripts,timers,replaced,popups,calls,events:()=>calls().filter(a=>a[0]==="event"),config:()=>calls().find(a=>a[0]==="config")[2],
  fire:(id,type,defaultPrevented=false)=>{let prevented=false;for(const f of els[id].handlers[type]||[])f({target:els[id],defaultPrevented,preventDefault(){prevented=true}});return prevented},
  click:(href,box)=>{const link={href,closest:()=>box||null};for(const f of doc.handlers.click)f({target:{closest:()=>link}})}};
}
const text=u=>{assert.ok(u.startsWith(NUMBER+"?text="),u);return decodeURIComponent(u.slice((NUMBER+"?text=").length))};

const NAME="Fulana Ação & Cia",LIST="2 sacos de cimento\n1 rolo #3 + 50% extra";
const cases=[
 {form:"quoteForm",category:"Hidráulica",fields:{personName:NAME,productCategory:"Hidráulica",itemsList:LIST},
  expected:"Olá! Gostaria de solicitar um orçamento na Narciso Material de Construção.\n\nMeu nome: "+NAME+"\n\nCategoria: Hidráulica\n\nMateriais que procuro:\n"+LIST+"\n\nPodem me informar valores e disponibilidade?"},
 {form:"pt-quote-form",category:"Tintas para fachadas",fields:{"pt-item":"Tintas para fachadas","pt-area":"45","pt-comment":LIST},
  expected:"Olá! Vim pela página de tintas da Narciso em Vila Velha e gostaria de consultar um orçamento.\n\nProduto: Tintas para fachadas\n\nÁrea aproximada: 45 m²\n\nDetalhes: "+LIST+"\n\nPodem confirmar preço, opções e disponibilidade?"},
 {form:"hydQuoteForm",category:"Tubos e conexões",fields:{hydProduct:"Tubos e conexões",hydSpecs:"50 mm",hydItems:LIST},
  expected:"Olá! Vim pela página de materiais hidráulicos da Narciso em Vila Velha e gostaria de um orçamento.\n\nCategoria: Tubos e conexões\n\nMedidas/especificações: 50 mm\n\nLista: "+LIST+"\n\nPodem confirmar preço e disponibilidade?"},
 {form:"alv-quote-form",category:"Blocos e tijolos",pageCategory:"construcao_alvenaria",formCta:"formulario",fields:{"alv-material":"Blocos e tijolos","alv-stage":"Levantamento de paredes","alv-items":LIST,"alv-district":"Cobilândia","alv-form-error":""},
  expected:"Olá! Vim pela página de cimento, areia, brita e alvenaria da Narciso em Vila Velha e gostaria de um orçamento.\n\nMaterial principal: Blocos e tijolos\n\nEtapa da obra: Levantamento de paredes\n\nLista: "+LIST+"\n\nBairro da obra: Cobilândia\n\nPodem confirmar preço e disponibilidade?"},
 {form:"ve-quote-form",category:"Ferramentas",fields:{"ve-name":NAME,"ve-type":"Ferramentas","ve-items":LIST,"ve-form-error":""},
  expected:"Olá! Vim pela página de material de construção no Vale Encantado da Narciso.\n\nGostaria de consultar um orçamento para minha obra/reforma.\n\nMeu nome: "+NAME+"\n\nCategoria: Ferramentas\n\nMateriais:\n"+LIST+"\n\nPodem confirmar preço, disponibilidade e se meu bairro está na área de entrega sem frete?"}
];
for(const c of cases){
 const p=page(c);
 p.fire(c.form,"input");p.fire(c.form,"input");
 assert.equal(p.fire(c.form,"submit"),true,c.form+": envio nativo deve ser interceptado");
 p.fire(c.form,"submit"); // duplo toque
 assert.equal(p.opened.length,1,c.form+": uma única navegação");
 assert.equal(text(p.opened[0]),c.expected,c.form+": mensagem preservada");
 const ev=p.events();
 assert.deepEqual(ev.map(e=>e[1]),["quote_form_start","quote_request"],c.form+": um evento por etapa");
 assert.deepEqual(ev.map(e=>e[2].lead_stage),["interaction","intent"]);
 assert.equal(ev[1][2].form_id,c.form);assert.equal(ev[1][2].quote_category,c.category);
 const sent=JSON.stringify(p.calls());
 for(const secret of ["Fulana","cimento","rolo","50 mm","5527999259494","\"45\"","Cobilândia","Levantamento"])assert.ok(!sent.includes(secret),c.form+": analytics não pode conter "+secret);
 p.timers.forEach(f=>f());p.fire(c.form,"submit");
 assert.equal(p.opened.length,2,c.form+": nova tentativa é possível depois do intervalo");
}
// Origem: só a página do piloto envia categoria e posição; as outras mantêm exatamente os parâmetros antigos.
for(const c of cases){
 const p=page(c);p.fire(c.form,"input");p.fire(c.form,"submit");
 const keys=p.events().map(e=>Object.keys(e[2]).filter(k=>/^(page_category|cta_location|cta_item)$/.test(k)).sort().join(","));
 assert.deepEqual(keys,c.pageCategory?["cta_location,page_category","cta_location,page_category"]:["",""],c.form+": parâmetros de origem");
 if(c.pageCategory){assert.equal(p.events()[1][2].page_category,"construcao_alvenaria");assert.equal(p.events()[1][2].cta_location,"formulario");}
}
// Campos vazios: home e tintas abrem; hidráulica, alvenaria e Vale Encantado exigem a lista e não contam intenção.
for(const [i,opens] of [[0,1],[1,1],[2,0],[3,0],[4,0]]){
 const c=cases[i],p=page({...c,fields:Object.fromEntries(Object.keys(c.fields).map(k=>[k,"  "]))});
 p.fire(c.form,"submit");
 assert.equal(p.opened.length,opens,c.form);assert.equal(p.events().length,opens,c.form);
 if(c.form==="alv-quote-form"){assert.equal(p.els["alv-form-error"].hidden,false,"alvenaria: mensagem de erro visível");assert.equal(p.els["alv-items"].attrs["aria-invalid"],"true");assert.ok(p.els["alv-items"].focused);
  p.els["alv-items"].value="areia";for(const h of p.els["alv-items"].handlers.input||[])h({});assert.equal(p.els["alv-form-error"].hidden,true,"alvenaria: erro some ao corrigir");}
}
// quote_category só sai da lista fechada do formulário; opção alterada no HTML vira "outro".
for(const c of cases){
 const fields={...c.fields};const key=Object.keys(fields).find(k=>fields[k]===c.category);fields[key]="Fulana 27999990000";
 const p=page({...c,fields});p.fire(c.form,"submit");
 assert.equal(p.events()[0][2].quote_category,"outro",c.form+": categoria fora da lista");
}
// As listas de site.js são as mesmas opções dos <select> das páginas (evita divergência silenciosa).
for(const [file,form,select] of [["index.html","quoteForm","productCategory"],["materiais/tintas/index.html","pt-quote-form","pt-item"],["materiais/hidraulica/index.html","hydQuoteForm","hydProduct"],["materiais/construcao-alvenaria/index.html","alv-quote-form","alv-material"],["material-construcao-vale-encantado/index.html","ve-quote-form","ve-type"]]){
 const html=fs.readFileSync(new URL("../"+file,import.meta.url),"utf8");
 const opts=[...html.match(new RegExp('<select[^>]*id="'+select+'"[^>]*>([\\s\\S]*?)</select>'))[1].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map(m=>(m[1].match(/value="([^"]*)"/)||[,m[2].trim()])[1]);
 const list=js.match(new RegExp("category: '"+select+"',\\s*categories: \\[([^\\]]*)\\]"))[1].match(/'[^']*'/g).map(v=>v.slice(1,-1));
 assert.deepEqual(list,opts,form+": lista de site.js diferente das opções de "+file);
}
// Cliques: um evento por clique; pedido inválido ou link comum não gera evento.
{
 const p=page({});
 p.click(NUMBER+"?text=segredo");p.click("mailto:a@b.c");p.click("https://www.google.com/maps/dir/?api=1");p.click("https://narcisomaterial.com.br/blog/");
 assert.deepEqual(p.events().map(e=>e[1]),["whatsapp_click","contact_click","click_directions"]);
 assert.equal(p.events()[0][2].lead_stage,"click");assert.ok(!JSON.stringify(p.calls()).includes("segredo"));
}
// Origem dos cliques no WhatsApp: valores fixos e listados; qualquer outro valor é descartado.
{
 const p=page({pageCategory:"construcao_alvenaria"});
 p.click(NUMBER+"?text=a",{dataset:{cta:"topo"}});
 p.click(NUMBER+"?text=b",{dataset:{cta:"produto",ctaItem:"cimento_nassau"}});
 p.click(NUMBER+"?text=c",{dataset:{cta:"barra_mobile"}});
 p.click(NUMBER+"?text=d",{dataset:{cta:"secao",ctaItem:"Fulana 27999259494"}});
 p.click(NUMBER+"?text=e",{dataset:{cta:"rodape-qualquer"}});
 p.click(NUMBER);
 const ev=p.events().map(e=>[e[2].page_category,e[2].cta_location,e[2].cta_item]);
 assert.deepEqual(ev,[["construcao_alvenaria","topo",undefined],["construcao_alvenaria","produto","cimento_nassau"],["construcao_alvenaria","barra_mobile",undefined],["construcao_alvenaria","secao",undefined],["construcao_alvenaria",undefined,undefined],["construcao_alvenaria",undefined,undefined]]);
 assert.ok(!/Fulana|27999/.test(JSON.stringify(p.calls())));
 for(const pc of ["nome_sobrenome","materiais_hidraulica"]){const q=page({pageCategory:pc});q.click(NUMBER,{dataset:{cta:"produto",ctaItem:"nome_sobrenome"}});
  assert.deepEqual([q.events()[0][2].page_category,q.events()[0][2].cta_location,q.events()[0][2].cta_item],[undefined,"produto",undefined],"valor com formato válido mas fora da lista: "+pc);}
 const bad=page({pageCategory:"fulana@mail.com"});bad.click(NUMBER,{dataset:{cta:"topo"}});
 assert.equal(bad.events()[0][2].page_category,undefined);assert.equal(bad.events()[0][2].cta_location,"topo");
 const old=page({});old.click(NUMBER);
 assert.deepEqual(Object.keys(old.events()[0][2]).filter(k=>/page_category|cta_/.test(k)),[]);
}
// GA4 só carrega na produção; a URL enviada mantém campanha e descarta o resto.
for(const [host,n] of [["localhost",0],["127.0.0.1",0],["deploy-preview-1--narcisomaterial.netlify.app",0],["narcisomaterial.com.br",1]])assert.equal(page({host}).scripts.length,n,host);
{
 // Política de campanha (listas fechadas). Base: página de produção, com valores realistas.
 const loc=search=>page({host:"narcisomaterial.com.br",search}).config().page_location.replace("https://narcisomaterial.com.br/pagina/","");
 const GCLID="Cj0KCQiA4L2BhCvARIsAO0a6aJ8kq3VnXrT7p9m-2Qe1Ywz8uFh_BxRsX4aAk1nEALw_wcB",FBCLID="IwAR2xY9kQz7_3bLr8mNpT4vW6cH1dJ0eF5gK",GBRAID="0AAAAADkdTq8xY2bLr8mNpT4vW6c";
 // Caso da auditoria: texto livre com sublinhado em utm_term e utm_content não passa mais; origem e mídia aprovadas ficam.
 assert.equal(loc("?utm_source=google&utm_medium=organic&utm_term=Maria_Silva&utm_content=Lista_de_Maria"),"?utm_source=google&utm_medium=organic");
 // Maiúsculas: sai o valor da lista (o GA4 diferencia maiúsculas).
 assert.equal(loc("?utm_source=Google&utm_medium=CPC"),"?utm_source=google&utm_medium=cpc");
 // Campanha, conteúdo, termo e ID fora das listas (hoje vazias) são descartados, sem valor substituto.
 assert.equal(loc("?utm_source=facebook&utm_medium=paid_social&utm_campaign=black-friday-2026&utm_content=video1&utm_term=cimento&utm_id=120210000000001"),"?utm_source=facebook&utm_medium=paid_social");
 // Origem ou mídia fora da lista: nenhum utm passa (não se manda campanha "pela metade").
 assert.equal(loc("?utm_source=insta&utm_medium=social"),"");assert.equal(loc("?utm_source=google&utm_medium=fulana%40mail.com"),"");
 assert.equal(loc("?utm_medium=organic"),"");
 // Telefone, e-mail e nome em qualquer parâmetro: descartados.
 assert.equal(loc("?nome=Fulana&email=fulana%40mail.com&tel=27999259494&q=joana+silva&utm_extra=promo&utm_id=5527999259494"),"");
 // IDs de clique reais (Google Ads, Meta) passam; os mesmos parâmetros com nome, telefone, e-mail ou só letras não passam.
 assert.equal(loc("?gclid="+GCLID+"&fbclid="+FBCLID+"&gbraid="+GBRAID),"?gclid="+GCLID+"&fbclid="+FBCLID+"&gbraid="+GBRAID);
 for(const v of ["27999259494","5527999259494000000000","fulana%40mail.com.br.xyz","MariaSilvaSouzaOliveiraSantos","Maria%20Silva%20Souza%201234","Ab27999259494xyzQRSTU","curto1"])assert.equal(loc("?gclid="+v),"","gclid recusado: "+v);
 // O endereço da página também fica só com o aceito (antes de o gtag.js ler), preservando caminho e #.
 const addr=page({host:"narcisomaterial.com.br",search:"?q=joana&utm_source=google&utm_medium=organic&utm_term=Maria_Silva&gclid="+GCLID,hash:"#orcamento"});
 assert.deepEqual(addr.replaced,["/pagina/?utm_source=google&utm_medium=organic&gclid="+GCLID+"#orcamento"]);
 assert.deepEqual(page({host:"narcisomaterial.com.br",search:"?nome=Fulana"}).replaced,["/pagina/"]);
 assert.deepEqual(page({host:"narcisomaterial.com.br"}).replaced,[],"sem parâmetros, o endereço não é tocado");
 // A política no código é a mesma do documento.
 const doc=fs.readFileSync(new URL("../docs/politica-campanhas-ga4.md",import.meta.url),"utf8");
 const policy=js.match(/const campaignPolicy = \{([\s\S]*?)\};/)[1];
 for(const [,key,vals] of policy.matchAll(/(utm_\w+): \[([^\]]*)\]/g)){
  const list=vals.split(",").map(v=>v.trim().replace(/'/g,"")).filter(Boolean);
  const row=(doc.split("\n").find(l=>l.startsWith("| `"+key+"`"))||"");assert.ok(row,"documento sem a linha de "+key);
  for(const v of list)assert.ok(row.includes("`"+v+"`"),"documento sem o valor "+key+"="+v);
  const docVals=[...row.split("|")[2].matchAll(/`([^`]+)`/g)].map(m=>m[1]);assert.deepEqual(docVals,list,"documento e código diferentes em "+key);
 }
 // Dimensões personalizadas: os valores documentados são exatamente as listas do código.
 for(const [param,name] of [["page_category","pageCategories"],["cta_location","ctaPlaces"],["cta_item","ctaItems"]]){
  const list=[...js.match(new RegExp("const "+name+" = \\[([^\\]]*)\\]"))[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  const row=doc.split("\n").find(l=>l.startsWith("| `"+param+"`"))||"";
  assert.deepEqual([...row.split("|")[2].matchAll(/`([^`]+)`/g)].map(m=>m[1]),list,"documento e código diferentes em "+param);
 }
 const p=page({host:"narcisomaterial.com.br",search:"?nome=Fulana",referrer:"https://narcisomaterial.com.br/blog/?name=Fulana"});
 assert.equal(p.config().page_referrer,"https://narcisomaterial.com.br/");
 // Links de WhatsApp: com JavaScript o texto sai do href; o clique abre o endereço completo.
 {
  const mk=(href,target)=>({href,target,attrs:{href},setAttribute(k,v){this.attrs[k]=v;this.href=v},closest:()=>null});
  const a=mk(NUMBER+"?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento","_blank"),b=mk(NUMBER+"?text=Oi"),c=mk(NUMBER),d=mk("https://narcisomaterial.com.br/?x=1");
  const w=page({links:[a,b,c,d]});
  assert.equal(a.href,NUMBER);assert.equal(b.href,NUMBER);assert.equal(c.href,NUMBER);assert.equal(d.href,"https://narcisomaterial.com.br/?x=1");
  const fire=(type,link,extra={})=>{let prevented=false;const ev={target:{closest:()=>link},button:0,defaultPrevented:false,preventDefault(){prevented=true},...extra};for(const f of w.doc.handlers[type]||[])f(ev);return prevented};
  // Mesmo aba (sem target): navega para o endereço completo; nova aba (target=_blank, Ctrl, botão do meio): window.open.
  assert.equal(fire("click",b),true);assert.deepEqual(w.opened,[NUMBER+"?text=Oi"]);
  assert.equal(fire("click",a),true);assert.deepEqual(w.popups.at(-1),[NUMBER+"?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento","_blank","noopener,noreferrer"]);
  fire("click",b,{ctrlKey:true});assert.equal(w.popups.at(-1)[0],NUMBER+"?text=Oi");
  assert.equal(fire("auxclick",b,{button:1}),true);assert.equal(w.popups.length,3);
  // Link sem mensagem e clique já tratado por outro script: comportamento nativo.
  assert.equal(fire("click",c),false);assert.equal(fire("click",b,{defaultPrevented:true}),false);
  // O evento continua saindo, sem o texto.
  const wa=w.events().filter(e=>e[1]==="whatsapp_click");assert.equal(wa.length,5);assert.ok(!/text=|Quero|Oi/.test(JSON.stringify(w.calls())));
 }
 const lost=page({is404:true,pathname:"/fulana@mail.com/",search:"?q=x",referrer:"https://exemplo.com/perfil/fulana@mail.com?x=1",form:"quoteForm",fields:cases[0].fields});
 lost.click(NUMBER);
 assert.equal(lost.config().page_location,"https://localhost/404/");assert.equal(lost.config().page_referrer,"https://exemplo.com/");
 assert.ok(!/fulana/i.test(JSON.stringify(lost.calls())));
 assert.equal(page({pathname:"/x%40y/"}).config().page_location,"https://localhost/");
}
// Falha do analytics não impede o pedido; página antiga em cache não gera pedido em dobro.
{
 const c=cases[0],broken=page({...c,gtag(){throw Error("bloqueado")}});
 broken.fire(c.form,"submit");assert.equal(broken.opened.length,1);
 const old=page(c);old.fire(c.form,"submit",true);assert.equal(old.opened.length,0);assert.equal(old.events().length,0);
}
// Nenhum evento da página se declara conversão confirmada.
assert.ok(!/generate_lead|['"]purchase['"]|['"]conversion['"]/.test(js));
console.log("Orçamento: 5 formulários, origem dos pedidos, mensagens, privacidade, duplicidade, cliques e bloqueio do GA4 fora da produção validados.");

// Testa assets/site.js sem navegador e sem rede: mensagens, privacidade, eventos e duplicidade.
// Uso: node scripts/test-orcamento.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const js=fs.readFileSync(new URL("../assets/site.js",import.meta.url),"utf8");
const NUMBER="https://wa.me/5527999259494";

function page({fields={},form,host="localhost",search="",hash="",referrer="",pathname="/pagina/",is404=false,gtag,pageCategory,formCta,links=[],ids=[],history,USP=URLSearchParams,lockReferrer=false,readonlyGtag=false}){
 const make=(id,value="")=>({id,value,hidden:true,focused:false,attrs:{},handlers:{},classList:{add(){},remove(){},toggle(){}},
  addEventListener(k,f){(this.handlers[k]??=[]).push(f)},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){this.focused=true},querySelectorAll:()=>[]});
 const els={};
 for(const [id,v] of Object.entries(fields))els[id]=make(id,v);
 for(const id of ids)els[id]=make(id);
 if(form){els[form]=make(form);if(formCta)els[form].closest=()=>({dataset:{cta:formCta}});}
 const doc=make("document"),scripts=[],opened=[],timers=[],replaced=[],popups=[];
 const winHandlers={};
 const window={addEventListener(k,f){(winHandlers[k]??=[]).push(f)},dataLayer:undefined,gtag,matchMedia:()=>({matches:true}),open:(u,t,f)=>popups.push([u,t,f]),history:null,location:{hostname:host,origin:"https://"+host,search,hash,pathname,href:"https://"+host+pathname+search+hash,assign:u=>opened.push(u)}};
 // replaceState de verdade: o endereço muda (como no navegador), e o teste pode simular API ausente ou com falha.
 window.history=history!==undefined?history:{state:null,replaceState(st,t,u){replaced.push(u);const x=new URL(u,"https://"+host);Object.assign(window.location,{pathname:x.pathname,search:x.search,hash:x.hash,href:x.href})}};
 const document=Object.assign(doc,{body:pageCategory===undefined?undefined:{dataset:{pageCategory}},documentElement:{classList:{add(){}},dataset:{},hasAttribute:n=>n==="data-404"&&is404},title:"Título",referrer,getElementById:id=>els[id]||null,querySelectorAll:sel=>sel==="a[href]"?links:[],createElement:()=>({}),head:{appendChild:s=>scripts.push(s.src)}});
 // Ambientes hostis: referência já travada por outro código; gtag global somente leitura.
 if(lockReferrer)Object.defineProperty(document,"referrer",{configurable:false,writable:false,value:referrer});
 if(readonlyGtag)Object.defineProperty(window,"gtag",{configurable:false,get:()=>undefined});
 vm.runInNewContext(js,{window,document,URL,URLSearchParams:USP,Date,Intl,encodeURIComponent,WeakMap,localStorage:{getItem:()=>null,setItem(){}},setTimeout:f=>timers.push(f)});
 const calls=()=>Array.from(window.dataLayer||[],a=>Array.from(a));
 // Muda o endereço sem passar pelo site (fragmento digitado, voltar no histórico) e dispara o evento da janela.
 const go=(type,{hash:h,search:q}={},ev={})=>{if(h!==undefined)window.location.hash=h;if(q!==undefined)window.location.search=q;window.location.href="https://"+host+window.location.pathname+window.location.search+window.location.hash;for(const f of winHandlers[type]||[])f(ev)};
 return {window,go,doc,els,opened,scripts,timers,replaced,popups,calls,events:()=>calls().filter(a=>a[0]==="event"),config:()=>calls().find(a=>a[0]==="config")[2],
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
 assert.deepEqual(keys,["",""],c.form+": nenhum parâmetro de origem neste PR");
}
// Campos vazios: home e tintas abrem; hidráulica e Vale Encantado exigem a lista e não contam intenção.
for(const [i,opens] of [[0,1],[1,1],[2,0],[3,0]]){
 const c=cases[i],p=page({...c,fields:Object.fromEntries(Object.keys(c.fields).map(k=>[k,"  "]))});
 p.fire(c.form,"submit");
 assert.equal(p.opened.length,opens,c.form);assert.equal(p.events().length,opens,c.form);
}
// quote_category só sai da lista fechada do formulário; opção alterada no HTML vira "outro".
for(const c of cases){
 const fields={...c.fields};const key=Object.keys(fields).find(k=>fields[k]===c.category);fields[key]="Fulana 27999990000";
 const p=page({...c,fields});p.fire(c.form,"submit");
 assert.equal(p.events()[0][2].quote_category,"outro",c.form+": categoria fora da lista");
}
// As listas de site.js são as mesmas opções dos <select> das páginas (evita divergência silenciosa).
for(const [file,form,select] of [["index.html","quoteForm","productCategory"],["materiais/tintas/index.html","pt-quote-form","pt-item"],["materiais/hidraulica/index.html","hydQuoteForm","hydProduct"],["material-construcao-vale-encantado/index.html","ve-quote-form","ve-type"]]){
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
// Atributos de origem (data-page-category, data-cta) não viram parâmetros neste PR (chegam com o PR #14).
{
 const p=page({pageCategory:"construcao_alvenaria"});
 p.click(NUMBER+"?text=a",{dataset:{cta:"topo",ctaItem:"cimento"}});
 assert.deepEqual(Object.keys(p.events()[0][2]).filter(k=>/page_category|cta_/.test(k)),[]);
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
 // IDs de clique publicitários: TODOS descartados (opção A), inclusive os realistas e os que trazem nome e telefone.
 for(const q of ["gclid="+GCLID,"fbclid="+FBCLID,"gbraid="+GBRAID,"wbraid="+GBRAID,"dclid="+GCLID,"msclkid=12345678abcd4ef08abc123456789abc","srsltid=AfmBOoq1x2y3z4","_gl=1*abc123*_ga*MTIz","gclid=Maria_Silva_27-90000-0000","ttclid=abc123def456ghi","li_fat_id=abc-123","twclid=abc123def"])
  assert.equal(loc("?utm_source=google&utm_medium=cpc&"+q),"?utm_source=google&utm_medium=cpc","ID de clique descartado: "+q);
 assert.ok(/const clickIds = \{\};/.test(js),"nenhum ID de clique habilitado no código");
 // Codificação e duplicidade: valor decodificado antes da comparação; chave utm_* repetida = todos os utm_* descartados.
 assert.equal(loc("?utm_source=go%6Fgle&utm_medium=organic"),"?utm_source=google&utm_medium=organic");
 assert.equal(loc("?utm%5Fsource=google&utm_medium=organic"),"?utm_source=google&utm_medium=organic");
 assert.equal(loc("?utm_source=google&utm_source=Maria_Silva&utm_medium=organic&utm_medium=27999990000"),"");
 for(const q of ["utm_source=google&utm_medium=organic&utm_medium=organic","utm_source=google&utm_source=google&utm_medium=organic",
  "utm_source=google&utm_medium=organic&utm_campaign=google_business_profile&utm_campaign=google_business_profile",
  // Reprodução da revisão 01a251f0: origem repetida preservava a campanha do Perfil da Empresa.
  "utm_source=google&utm_medium=organic&utm_source=chatgpt.com&utm_campaign=google_business_profile"])
  assert.equal(loc("?"+q),"","chave repetida: "+q);
 assert.equal(loc("?utm_source=Maria_Silva&utm_source=google&utm_medium=organic"),"");
 assert.equal(loc("?utm_source=google+maria&utm_medium=organic"),"");assert.equal(loc("?utm_source=%EF%BD%87oogle&utm_medium=organic"),"");
 // Perfil da Empresa no Google: a URL exata cadastrada no Perfil passa inteira; a campanha só vale com google/organic.
 assert.equal(loc("?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile"),"?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile");
 assert.equal(loc("?utm_source=Google&utm_medium=Organic&utm_campaign=Google_Business_Profile"),"?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile");
 assert.equal(loc("?utm_source=google&utm_medium=organic&utm_campaign=perfil"),"?utm_source=google&utm_medium=organic");
 for(const q of ["utm_source=facebook&utm_medium=cpc","utm_source=google&utm_medium=cpc","utm_source=bing&utm_medium=organic"])
  assert.equal(loc("?"+q+"&utm_campaign=google_business_profile"),"?"+q,"campanha do Perfil fora de google/organic: "+q);
 assert.equal(loc("?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile&utm_content=Maria&utm_term=27999990000&gclid=Cj0KCQiA4L2BhCvARIsAO0a6"),"?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile");
 {const pairs=js.match(/const campaignPairs = \{([^}]*)\}/)[1];const camp=js.match(/utm_campaign: \[([^\]]*)\]/)[1].split(",").map(v=>v.trim().replace(/'/g,"")).filter(Boolean);
  for(const c of camp)assert.ok(new RegExp("\\b"+c+": '[a-z_]+/[a-z_]+'").test(pairs),"campanha sem origem/mídia exigida: "+c);}
 // utm_source=chatgpt.com: aceito só sozinho (decisão do dono, 07/12/2026). Nunca combinado, repetido ou parecido.
 assert.equal(loc("?utm_source=chatgpt.com"),"?utm_source=chatgpt.com");
 assert.equal(loc("?utm_source=ChatGPT.com&nome=Joana&tel=27999990000&gclid="+GCLID),"?utm_source=chatgpt.com","só o utm_source; o resto sai");
 for(const q of ["utm_source=chatgpt.com&utm_medium=organic","utm_source=chatgpt.com&utm_medium=referral","utm_source=chatgpt.com&utm_campaign=google_business_profile",
  "utm_source=chatgpt.com&utm_content=x","utm_source=chatgpt.com&utm_term=Maria","utm_source=chatgpt.com&utm_id=123","utm_source=chatgpt.com&utm_source=google",
  "utm_source=google&utm_source=chatgpt.com","utm_source=chatgpt.com.exemplo.com",
  // Reprodução da revisão 01a251f0: utm_* não padrão junto (utm_extra) também desfaz a origem sozinha.
  "utm_source=chatgpt.com&utm_extra=x","utm_extra=x&utm_source=chatgpt.com","utm_source=chatgpt.com&UTM_Medium=organic","utm_source=chatgpt.com&utm_source=chatgpt.com","utm_source=fake-chatgpt.com","utm_source=chatgpt","utm_source=chat.openai.com","utm_medium=organic&utm_source=chatgpt.com"])
  assert.equal(loc("?"+q),"","chatgpt.com fora da forma aprovada: "+q);
 // Lista sourceOnly igual ao documento, e fora de utm_source (não forma combinação com mídia).
 {const so=js.match(/const sourceOnly = \[([^\]]*)\]/)[1].split(",").map(v=>v.trim().replace(/'/g,"")).filter(Boolean);
  assert.deepEqual(so,["chatgpt.com"]);assert.ok(!/utm_source: \[[^\]]*chatgpt/.test(js),"chatgpt.com não pode estar em utm_source");
  const docSo=fs.readFileSync(new URL("../docs/politica-campanhas-ga4.md",import.meta.url),"utf8").split("\n").find(l=>l.startsWith("| Origem aceita sozinha"))||"";
  assert.deepEqual([...docSo.split("|")[2].matchAll(/`([^`]+)`/g)].map(m=>m[1]),so,"documento e código diferentes em sourceOnly");}
 // Referência do ChatGPT continua igual com o parâmetro.
 {const p=page({host:"narcisomaterial.com.br",search:"?utm_source=chatgpt.com",referrer:"https://chatgpt.com/c/abc?q=joana"});
  assert.equal(p.config().page_referrer,"https://chatgpt.com/");assert.equal(p.config().page_location,"https://narcisomaterial.com.br/pagina/?utm_source=chatgpt.com");}
 // O endereço da página fica só com o aceito (antes de o gtag.js ler). O # só fica se for uma âncora existente.
 const addr=page({host:"narcisomaterial.com.br",search:"?q=joana&utm_source=google&utm_medium=organic&utm_term=Maria_Silva&gclid="+GCLID,hash:"#orcamento",ids:["orcamento"]});
 assert.deepEqual(addr.replaced,["/pagina/?utm_source=google&utm_medium=organic#orcamento"]);
 assert.equal(addr.config().page_location,"https://narcisomaterial.com.br/pagina/?utm_source=google&utm_medium=organic");
 assert.deepEqual(page({host:"narcisomaterial.com.br",search:"?nome=Fulana"}).replaced,["/pagina/"]);
 assert.deepEqual(page({host:"narcisomaterial.com.br",hash:"#nome=Joana%20Silva&tel=27999990000"}).replaced,["/pagina/"],"fragmento desconhecido sai");
 assert.deepEqual(page({host:"narcisomaterial.com.br",hash:"#%E0%A4%A"}).replaced,["/pagina/"],"fragmento mal codificado sai");
 assert.deepEqual(page({host:"narcisomaterial.com.br",hash:"#orcamento",ids:["orcamento"]}).replaced,[],"âncora do site fica, sem tocar no endereço");
 assert.deepEqual(page({host:"narcisomaterial.com.br"}).replaced,[],"sem parâmetros, o endereço não é tocado");
 // Falha segura: se a limpeza não puder ser feita ou não se confirmar, o GA4 não é iniciado nesta navegação,
 // e o pedido pelo WhatsApp continua funcionando.
 for(const [nome,history] of [["sem History API",null],["replaceState com erro",{state:null,replaceState(){throw Error("SecurityError")}}],["replaceState sem efeito",{state:null,replaceState(){}}]]){
  const c=cases[0],f=page({...c,host:"narcisomaterial.com.br",search:"?nome=Joana&utm_source=google&utm_medium=organic",history});
  assert.equal(f.scripts.length,0,nome+": gtag.js não carrega");assert.equal(f.calls().length,0,nome+": nada na fila do GA4");
  f.click(NUMBER+"?text=Oi");f.fire(c.form,"submit");assert.equal(f.opened.length,1,nome+": pedido continua");assert.equal(f.calls().length,0);
 }
 assert.equal(page({host:"narcisomaterial.com.br",history:null}).scripts.length,1,"sem nada para limpar, a ausência da History API não impede a medição");
 // Endereço alterado depois do carregamento: limpo de novo (fragmento digitado, voltar/avançar, cache do navegador).
 {
  const v=page({host:"narcisomaterial.com.br",search:"?utm_source=google&utm_medium=organic",ids:["orcamento"]});
  v.go("hashchange",{hash:"#nome=Joana%20Teste&tel=27999990000"});
  assert.equal(v.window.location.hash,"","fragmento desconhecido retirado no hashchange");
  v.go("hashchange",{hash:"#orcamento"});assert.equal(v.window.location.hash,"#orcamento","âncora do site fica");
  v.go("popstate",{search:"?utm_source=google&utm_medium=organic&email=joana%40exemplo.invalid"});
  assert.equal(v.window.location.search,"?utm_source=google&utm_medium=organic","popstate limpo");
  v.go("pageshow",{hash:"#maria"},{persisted:true});assert.equal(v.window.location.hash,"","pageshow (cache) limpo");
  v.click(NUMBER);assert.equal(v.events().length,1,"medição continua quando a limpeza se confirma");
  assert.ok(!/joana|maria|2799|exemplo/i.test(JSON.stringify(v.calls())));
  // Limpeza que deixa de funcionar depois da carga: a medição para (inclusive o gtag.js, pelo desligamento oficial).
  for(const [nome,quebra] of [["replaceState removido",w=>{w.history=null}],["replaceState com erro",w=>{w.history.replaceState=()=>{throw Error("x")}}],["replaceState sem efeito",w=>{w.history.replaceState=()=>{}}]]){
   for(const via of ["hashchange","evento"]){
    const q=page({host:"narcisomaterial.com.br",search:"?utm_source=google&utm_medium=organic"});const antes=q.events().length;quebra(q.window);
    if(via==="hashchange")q.go("hashchange",{hash:"#joana"});else{q.window.location.hash="#joana";}
    q.click(NUMBER);assert.equal(q.events().length,antes,nome+" ("+via+"): nenhum evento com endereço sujo");
    assert.equal(q.window["ga-disable-G-QGH5GMDCHL"],true,nome+" ("+via+"): GA desligado");
    q.window.location.hash="";q.click(NUMBER);assert.equal(q.events().length,antes,nome+": desligado até o fim da navegação");
   }
  }
  // Referência travada desde a inicialização: outro script não consegue trocá-la depois.
  const r=page({host:"narcisomaterial.com.br",referrer:"https://maria-silva.exemplo.com/"});
  assert.equal(r.doc.referrer,"");
  assert.throws(()=>Object.defineProperty(r.doc,"referrer",{configurable:true,get:()=>"https://maria-silva.exemplo.com/"}),TypeError);
  assert.equal(r.doc.referrer,"","referência continua a controlada");
  r.click(NUMBER);assert.equal(r.events().length,1,"medição continua");assert.ok(!/maria|exemplo/i.test(JSON.stringify(r.calls())));
  // Também quando o valor inicial já é o seguro (vazio ou origem fixa): a trava é aplicada do mesmo jeito.
  for(const [ref,safe] of [["",""],["https://www.google.com/","https://www.google.com/"]]){
   const z=page({host:"narcisomaterial.com.br",referrer:ref});
   assert.throws(()=>Object.defineProperty(z.doc,"referrer",{configurable:true,get:()=>"https://maria-silva.exemplo.com/"}),TypeError,"referência inicial "+JSON.stringify(ref));
   assert.equal(z.doc.referrer,safe);
  }
  // Referência já travada por outro código antes do site: sem como controlar, sem GA4.
  const lk=page({...cases[0],host:"narcisomaterial.com.br",referrer:"https://maria-silva.exemplo.com/",lockReferrer:true});
  assert.equal(lk.scripts.length,0);assert.equal(lk.calls().length,0);assert.equal(lk.window["ga-disable-G-QGH5GMDCHL"],true);
  lk.fire(cases[0].form,"submit");assert.equal(lk.opened.length,1,"pedido continua");
  // Caminho alterado depois da carga (pushState de terceiros, voltar no histórico): a medição para.
  for(const via of ["popstate","evento"]){
   const pth=page({host:"narcisomaterial.com.br",pathname:"/materiais/"});
   if(via==="popstate")pth.go("popstate",{},{});
   pth.window.location.pathname="/joana-sentinela/27999990000/";
   if(via==="popstate")pth.go("popstate");
   pth.click(NUMBER);assert.equal(pth.events().length,0,"caminho alterado ("+via+"): sem evento");
   assert.equal(pth.window["ga-disable-G-QGH5GMDCHL"],true);assert.ok(!/joana|2799/.test(JSON.stringify(pth.calls())));
  }
 }
 // Caminho fora do formato do site na carga (ficaria visível à tag): sem GA4, com o pedido funcionando.
 for(const pathname of ["/x%40y/","/Joana/","/a b/","/joana.sentinela@exemplo.invalid/"]){
  const u=page({...cases[0],host:"narcisomaterial.com.br",pathname});
  assert.equal(u.scripts.length,0,pathname);assert.equal(u.calls().length,0,pathname);
  u.fire(cases[0].form,"submit");assert.equal(u.opened.length,1,pathname+": pedido continua");
 }
 // gtag global somente leitura (conflito com outro código): só o Analytics para; formulários continuam.
 for(const c of cases){
  const ro=page({...c,host:"narcisomaterial.com.br",readonlyGtag:true});
  assert.equal(ro.scripts.length,0);ro.fire(c.form,"input");assert.equal(ro.fire(c.form,"submit"),true,c.form+": instalado");
  assert.equal(text(ro.opened[0]),c.expected,c.form+": pedido montado");
 }
 // Isolamento: erro em qualquer ponto da preparação (ex.: navegador sem URLSearchParams) desliga só o Analytics.
 for(const [nome,USP] of [["sem URLSearchParams",null],["URLSearchParams com erro",function(){throw Error("x")}]]){
  for(const c of cases){
   const f=page({...c,host:"narcisomaterial.com.br",search:"?utm_source=google&utm_medium=organic&nome=Joana",USP});
   assert.equal(f.scripts.length,0,nome+": gtag.js não carrega");assert.equal(f.window["ga-disable-G-QGH5GMDCHL"],true);
   f.fire(c.form,"input");assert.equal(f.fire(c.form,"submit"),true,nome+": "+c.form+" instalado");
   assert.equal(text(f.opened[0]),c.expected,nome+": "+c.form+" monta o pedido");
   f.click(NUMBER+"?text=Oi");assert.equal(f.calls().length,0,nome+": nada na fila");
  }
 }
 // A política no código é a mesma do documento.
 const doc=fs.readFileSync(new URL("../docs/politica-campanhas-ga4.md",import.meta.url),"utf8");
 const cells=row=>[...row.split("|")[2].matchAll(/`([^`]+)`/g)].map(m=>m[1]);
 const policy=js.match(/const campaignPolicy = \{([\s\S]*?)\};/)[1];
 for(const [,key,vals] of policy.matchAll(/(utm_\w+): \[([^\]]*)\]/g)){
  const list=vals.split(",").map(v=>v.trim().replace(/'/g,"")).filter(Boolean);
  const row=(doc.split("\n").find(l=>l.startsWith("| `"+key+"`"))||"");assert.ok(row,"documento sem a linha de "+key);
  assert.deepEqual(cells(row),list,"documento e código diferentes em "+key);
 }
 // IDs de clique no documento: todos marcados como desativados, como no código.
 const idRows=doc.split("\n").filter(l=>/^\| `[a-z_]+`.*\| (desativado|habilitado) \|$/.test(l));
 assert.ok(idRows.length>=8,"tabela de IDs de clique no documento");assert.ok(idRows.every(l=>l.endsWith("| desativado |")),"documento diz que todos os IDs estão desativados");
 // Referência: só categoria fixa. Endereço, caminho, subdomínio e parâmetros de quem indicou nunca saem.
 const refOf=referrer=>{const p=page({host:"narcisomaterial.com.br",referrer});p.click(NUMBER);return [p.config().page_referrer,p.events()[0][2].referrer_host,JSON.stringify(p.calls())]};
 for(const [ref,origin,cat] of [
  ["https://www.google.com.br/search?q=joana+silva+27999990000","https://www.google.com/","google"],
  ["https://www.google.com/","https://www.google.com/","google"],
  ["android-app://com.google.android.googlequicksearchbox/","https://www.google.com/","google"],
  ["android-app://com.google.android.googlequicksearchbox.maria/","undefined","outro"],
  ["android-app://google.com/","undefined","outro"],
  ["ftp://www.google.com/","undefined","outro"],
  ["https://chatgpt.com/","https://chatgpt.com/","chatgpt"],
  ["https://chat.openai.com/c/123?q=joana","https://chatgpt.com/","chatgpt"],
  ["https://gemini.google.com/app/abc","https://gemini.google.com/","gemini"],
  ["https://www.perplexity.ai/search?q=maria","https://www.perplexity.ai/","perplexity"],
  ["https://perplexity.ai/","https://www.perplexity.ai/","perplexity"],
  ["https://claude.ai/chat/xyz","https://claude.ai/","claude"],
  ["https://copilot.microsoft.com/","https://copilot.microsoft.com/","copilot"],
  ["https://chatgpt.com.maria-silva.exemplo.com/","undefined","outro"],
  ["https://maria.chatgpt.com/","undefined","outro"],
  ["https://notchatgpt.com/","undefined","outro"],
  ["https://claude.ai.exemplo.com/","undefined","outro"],
  ["https://fake-claude.ai/","undefined","outro"],
  ["https://perplexity.ai.exemplo.com/","undefined","outro"],
  ["https://copilot.microsoft.com.exemplo.com/","undefined","outro"],
  ["https://maria.gemini.google.com/","https://www.google.com/","google"],
  ["https://bard.google.com/","https://www.google.com/","google"],
  ["https://www.bing.com/search?q=maria","https://www.bing.com/","bing"],
  ["https://l.facebook.com/l.php?u=x&h=maria","https://www.facebook.com/","facebook"],
  ["https://lm.facebook.com/","https://www.facebook.com/","facebook"],
  ["https://l.instagram.com/?u=x","https://www.instagram.com/","instagram"],
  ["https://web.whatsapp.com/","https://web.whatsapp.com/","whatsapp"],
  ["https://maria-silva-27999990000.exemplo.com/perfil?email=maria%40exemplo.com",undefined,"outro"],
  ["https://google.com.maria-silva.exemplo.com/",undefined,"outro"],
  ["https://notgoogle.com/",undefined,"outro"],
  ["https://narcisomaterial.com.br/blog/?name=Fulana","https://narcisomaterial.com.br/","interno"],
  ["",undefined,"direct"]]){
  const [o,c,sent]=refOf(ref);assert.equal(o,origin==="undefined"?undefined:origin,"page_referrer de "+ref);assert.equal(c,cat,"referrer_host de "+ref);
  assert.ok(!/maria|joana|fulana|2799|exemplo|search|l\.php|perfil/i.test(sent),"referência vazou: "+ref);
 }
 // Categorias, domínios e origens no documento iguais ao código.
 const refPolicy=js.match(/const referrerPolicy = \{([\s\S]*?)\n      \};/)[1];
 const refEntries=[...refPolicy.matchAll(/(\w+): \{origin: '([^']+)', domains: \[([^\]]*)\]\}/g)];
 assert.deepEqual(refEntries.map(m=>m[1]),["google","bing","facebook","instagram","whatsapp"]);
 const aiPol=js.match(/const aiPolicy = \{([\s\S]*?)\n      \};/)[1];
 const aiEntries=[...aiPol.matchAll(/(\w+): \{origin: '([^']+)', hosts: \[([^\]]*)\]\}/g)];
 assert.deepEqual(aiEntries.map(m=>m[1]),["chatgpt","gemini","perplexity","claude","copilot"]);
 refEntries.push(...aiEntries);
 assert.deepEqual([...js.match(/const appPolicy = \{([^}]*)\}/)[1].matchAll(/'([^']+)': '(\w+)'/g)].map(m=>[m[1],m[2]]),[["com.google.android.googlequicksearchbox","google"]]);
 assert.ok(doc.includes("`com.google.android.googlequicksearchbox`"),"documento sem o pacote Android aceito");
 for(const [,name,origin,domains] of refEntries){
  const row=doc.split("\n").find(l=>l.startsWith("| `"+name+"` |"))||"";assert.ok(row,"documento sem a categoria "+name);
  assert.deepEqual(cells(row),domains.split(",").map(v=>v.trim().replace(/'/g,"")),"domínios de "+name);
  assert.ok(row.split("|")[3].includes(origin),"origem de "+name);
 }
 // Links de WhatsApp: nativos (o pedido vai completo por qualquer caminho: clique, nova aba, menu de contexto, cópia,
 // sem JavaScript). O site não altera o href nem cancela o clique; o evento próprio sai sem o texto.
 {
  const mk=href=>({href,attrs:{href},setAttribute(k,v){this.attrs[k]=v;this.href=v},closest:()=>null});
  const a=mk(NUMBER+"?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento"),b=mk(NUMBER+"?text=Oi");
  const w=page({links:[a,b]});
  assert.equal(a.href,NUMBER+"?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento");assert.equal(b.href,NUMBER+"?text=Oi");
  const fire=(type,link,extra={})=>{let prevented=false;const ev={target:{closest:()=>link},button:0,defaultPrevented:false,preventDefault(){prevented=true},...extra};for(const f of w.doc.handlers[type]||[])f(ev);return prevented};
  assert.equal(fire("click",a),false);assert.equal(fire("click",b,{ctrlKey:true}),false);
  assert.deepEqual(w.opened,[]);assert.deepEqual(w.popups,[]);
  assert.equal(fire("auxclick",b,{button:2}),false);
  const wa=w.events().filter(e=>e[1]==="whatsapp_click");assert.equal(wa.length,2,"clique e Ctrl+clique medidos; botão direito não");
  assert.ok(!/text=|Quero|Oi/.test(JSON.stringify(w.calls())));
  assert.ok(!/window\.open|WeakMap|setAttribute\('href/.test(js),"nenhuma reescrita de links de WhatsApp em site.js");
 }
 // 404: o caminho digitado (pode trazer e-mail ou telefone) fica na barra do navegador; por isso a 404 não tem GA4.
 for(const host of ["narcisomaterial.com.br","localhost"]){
  const lost=page({host,is404:true,pathname:"/joana.teste%40exemplo.invalid/27999990000/",search:"?q=x",hash:"#tel=2799",referrer:"https://exemplo.com/perfil/fulana@mail.com?x=1",...cases[0]});
  assert.equal(lost.scripts.length,0,"404: gtag.js não carrega");assert.equal(lost.calls().length,0,"404: nada na fila");
  assert.equal(lost.window["ga-disable-G-QGH5GMDCHL"],true,"404: desligamento oficial do GA ativado");
  lost.click(NUMBER+"?text=Oi");lost.fire("quoteForm","input");lost.fire("quoteForm","submit");
  assert.equal(lost.opened.length,1,"404: pedido continua");assert.equal(lost.calls().length,0);
 }
 assert.equal(page({pathname:"/x%40y/"}).calls().length,0,"caminho fora do formato: sem GA4");
}
// Falha do analytics não impede o pedido; página antiga em cache não gera pedido em dobro.
{
 const c=cases[0],broken=page({...c,gtag(){throw Error("bloqueado")}});
 broken.fire(c.form,"submit");assert.equal(broken.opened.length,1);
 const old=page(c);old.fire(c.form,"submit",true);assert.equal(old.opened.length,0);assert.equal(old.events().length,0);
}
// Verificador do painel (scripts/verificar-ga4-painel.mjs): nenhum "OK" sem o campo exato que o comprove.
{
 const {avaliar}=await import("./verificar-ga4-painel.mjs");
 // Base: as 13 tags publicadas em 07/12/2026 (13h30), depois da auditoria administrativa.
 const base=()=>[
  {function:"__ogt_auto_events",vtp_enableOutboundClick:true,vtp_enableScroll:true,vtp_enableDownload:true,vtp_enableHistoryEvents:true,vtp_enableForm:true,vtp_enableVideo:true,tag_id:6},
  {function:"__ogt_1p_data_v2",vtp_isAutoEnabled:true,vtp_isManualEnabled:false,vtp_autoPhoneEnabled:true,vtp_isEnabled:true,vtp_autoAddressEnabled:true,vtp_autoEmailEnabled:true,tag_id:8},
  {function:"__ccd_ga_first",vtp_instanceDestinationId:"G-QGH5GMDCHL"},{function:"__set_product_settings",vtp_instanceDestinationId:"G-QGH5GMDCHL"},
  {function:"__ccd_ga_regscope",vtp_instanceDestinationId:"G-QGH5GMDCHL"},{function:"__ccd_em_download"},{function:"__ccd_em_scroll"},{function:"__ccd_em_video"},
  {function:"__ccd_conversion_marking",vtp_instanceDestinationId:"G-QGH5GMDCHL"},
  {function:"__ccd_auto_redact",vtp_redactEmail:true,vtp_redactQueryParams:"text",vtp_instanceDestinationId:"G-QGH5GMDCHL"},
  {function:"__dest_ga",vtp_destinationId:"G-QGH5GMDCHL"},{function:"__gct",vtp_trackingId:"G-QGH5GMDCHL"},{function:"__ccd_ga_last",vtp_instanceDestinationId:"G-QGH5GMDCHL"}];
 // Regras como no arquivo real: cada tag acrescentada num evento de carga (gtm.init / gtm.js).
 const loadRules=tags=>[[["if",0],["add",...tags.map((_,i)=>i)]]];
 // Modelo da tag de dados do usuário como no gtag.js servido: declarações de função e, em seguida, a saída antecipada.
 const GUARD=[22,[28,[17,[15,"a"],"isEnabled"]],[46,[53,[2,[15,"a"],"gtmOnSuccess",[7]],[36]]]];
 const TPL=first=>[50,"__ogt_1p_data_v2",[46,"a"],[50,"o",[46,"q"],[36,[15,"q"]]],...first,[52,"g",["require","internal.detectUserProvidedData"]],[22,[17,[15,"a"],"isAutoEnabled"],[46,[36]]]];
 const gt=(tags,rules=loadRules(tags),predicates=[{function:"_eq",arg0:["macro",0],arg1:"gtm.init"},{function:"_eq",arg0:["macro",0],arg1:"gtm.js"}],runtime=[TPL([GUARD])],extra={})=>"(function(){var data = "+JSON.stringify({resource:{version:"1",macros:[{function:"__e"}],tags,predicates,rules},runtime,...extra},null,1)+";\n})();";
 const est=(tags,nome,rules,predicates)=>{const r=avaliar(typeof tags==="string"?tags:gt(tags,rules,predicates));const c=r.find(x=>x.nome.startsWith(nome));assert.ok(c,"verificação ausente: "+nome);return c.estado};
 const mod=f=>{const t=base();f(t);return t};
 const T=n=>t=>t.find(x=>x.function===n);
 // Configuração publicada hoje: emissores desligados, ocultação de text ligada, detecção automática ainda ligada na tag.
 assert.equal(est(base(),"Cliques de saída"),"OK");assert.equal(est(base(),"Interações com formulários"),"OK");
 assert.equal(est(base(),"Páginas por mudança"),"OK");assert.equal(est(base(),"Ocultação do parâmetro"),"OK");
 assert.equal(est(base(),"Ocultação de e-mail"),"OK");assert.equal(est(base(),"Detecção automática"),"PENDENTE");
 // Dependência entre os campos de dados do usuário: o recurso inteiro desligado basta; ligado, a detecção precisa estar desligada.
 assert.equal(est(mod(t=>{T("__ogt_1p_data_v2")(t).vtp_isEnabled=false}),"Detecção automática"),"OK");
 assert.equal(est(mod(t=>{T("__ogt_1p_data_v2")(t).vtp_isAutoEnabled=false}),"Detecção automática"),"OK");
 assert.equal(est(mod(t=>{T("__ogt_1p_data_v2")(t).vtp_isEnabled="false"}),"Detecção automática"),"INCONCLUSIVO");
 assert.equal(est(mod(t=>{delete T("__ogt_1p_data_v2")(t).vtp_isAutoEnabled}),"Detecção automática"),"INCONCLUSIVO","ligada e sem o campo da detecção");
 // Versão 2 da tag (07/12/2026): vtp_isEnabled=false e sem vtp_isAutoEnabled. OK só com a saída antecipada comprovada no modelo.
 {const v2=mod(t=>{const p=T("__ogt_1p_data_v2")(t);for(const k of Object.keys(p))if(k.startsWith("vtp_"))delete p[k];p.vtp_isEnabled=false;p.vtp_isAutoCollectPiiEnabledFlag=true});
  const r=avaliar(gt(v2)).find(c=>c.nome.startsWith("Detecção automática"));assert.equal(r.estado,"OK");assert.match(r.evidencia,/desativada/);
  const det=js=>avaliar(js).find(c=>c.nome.startsWith("Detecção automática")).estado;
  for(const [nome,runtime,extra] of [
   ["modelo ausente",[]],
   ["saída antecipada depois de uma instrução",[TPL([[52,"x",[7]],GUARD])]],
   ["saída antecipada alterada (sem return)",[TPL([[22,[28,[17,[15,"a"],"isEnabled"]],[46,[53,[2,[15,"a"],"gtmOnSuccess",[7]]]]]])]],
   ["condição invertida",[TPL([[22,[17,[15,"a"],"isEnabled"],[46,[53,[2,[15,"a"],"gtmOnSuccess",[7]],[36]]]]])]],
   ["modelo repetido em data.runtime",[TPL([GUARD]),TPL([GUARD])]],
   ["modelo repetido, um sem a saída",[TPL([GUARD]),TPL([])]],
   // Reprodução da revisão 01a251c8: modelo válido fora de data.runtime (outro campo do bloco).
   ["modelo em outro campo do bloco",[],{blob:[TPL([GUARD])]}],
   // Reprodução 01a251ce: bloco que executa uma segunda declaração (sem a saída) e substitui a primeira.
   ["redefinição por instrução [13, ...]",[TPL([GUARD]),[13,TPL([])]]],
   ["redefinição por atribuição dentro de um módulo",[TPL([GUARD]),[52,"__module_x",[3,"__ogt_1p_data_v2",[15,"x"]]]]],
   ["instrução solta no runtime",[TPL([GUARD]),[2,[15,"a"],"x",[7]]]],
   ["nomes repetidos no runtime",[TPL([GUARD]),[52,"__module_x",[8]],[52,"__module_x",[8]]]],
   ["declaração com nome não textual",[TPL([GUARD]),[50,["__ogt_1p_data_v2"],[46,"a"]]]]]){
   assert.equal(det(gt(v2,undefined,undefined,runtime,extra)),"INCONCLUSIVO",nome);
  }
  // Modelo válido só como texto fora do bloco "var data": não conta.
  assert.equal(det(gt(v2,undefined,undefined,[])+"\nvar m=["+JSON.stringify(TPL([GUARD]))+"];"),"INCONCLUSIVO","modelo fora do bloco");
  // Tag inteira ausente: "não carregada", diferente de "desativada"; sem campo lido, INCONCLUSIVO (revisão 01a251f0).
  const sem=avaliar(gt(mod(t=>{t.splice(t.findIndex(x=>x.function==="__ogt_1p_data_v2"),1)}))).find(c=>c.nome.startsWith("Detecção automática"));
  assert.equal(sem.estado,"INCONCLUSIVO");assert.match(sem.evidencia,/não carregada/);
  // Reprodução da revisão 01a251f0: bloco [13,…] no runtime com vtp_isEnabled=true e vtp_isAutoEnabled=false.
  {const t=mod(t=>{const p=T("__ogt_1p_data_v2")(t);p.vtp_isEnabled=true;p.vtp_isAutoEnabled=false});
   const r=avaliar(gt(t,undefined,undefined,[TPL([GUARD]),[13,[41,"__ogt_1p_data_v2"],[3,"__ogt_1p_data_v2",[51,"",[7]]]]]));
   assert.equal(r.find(c=>c.nome.startsWith("Só tags conhecidas")).estado,"INCONCLUSIVO");
   assert.ok(!r.some(c=>c.estado==="OK"&&c.obrigatorio&&!/conhecidas|repetida|Destino/.test(c.nome)),"runtime fora da forma: nenhum OK");
   // A mesma configuração com o runtime na forma publicada continua lida pelo campo.
   assert.equal(avaliar(gt(t)).find(c=>c.nome.startsWith("Detecção automática")).estado,"OK");}}
 assert.equal(est(mod(t=>{t.push({...T("__ogt_1p_data_v2")(t),vtp_isEnabled:false})}),"Detecção automática"),"INCONCLUSIVO");
 // Reprodução da revisão 01a251c8: ocultação sem o destino da propriedade não protege os envios a G-QGH5GMDCHL.
 for(const [nome,fn] of [["sem destino",r=>{delete r.vtp_instanceDestinationId}],["destino vazio",r=>{r.vtp_instanceDestinationId=""}],["destino em minúsculas",r=>{r.vtp_instanceDestinationId="g-qghgmdcl"}]]){
  const t=mod(t=>fn(T("__ccd_auto_redact")(t)));
  assert.equal(est(t,"Ocultação de e-mail"),"PENDENTE",nome);assert.equal(est(t,"Ocultação do parâmetro"),"PENDENTE",nome);
 }
 // Emissor presente = ligado, mesmo que um campo genérico diga false.
 assert.equal(est(mod(t=>{t.push({function:"__ccd_em_outbound_click"});T("__ogt_auto_events")(t).vtp_enableOutboundClick=false}),"Cliques de saída"),"PENDENTE");
 assert.equal(est(mod(t=>{t.push({function:"__ccd_em_form"})}),"Interações com formulários"),"PENDENTE");
 assert.equal(est(mod(t=>{t.push({function:"__ccd_em_page_view"})}),"Páginas por mudança"),"PENDENTE");
 // Sem emissores no arquivo: vale o campo genérico; ausente = inconclusivo.
 const semEm=f=>mod(t=>{for(let i=t.length-1;i>=0;i--)if(/^__ccd_em_/.test(t[i].function))t.splice(i,1);f(t)});
 assert.equal(est(semEm(()=>{}),"Cliques de saída"),"PENDENTE");
 assert.equal(est(semEm(t=>{T("__ogt_auto_events")(t).vtp_enableOutboundClick=false}),"Cliques de saída"),"OK");
 assert.equal(est(semEm(t=>{delete T("__ogt_auto_events")(t).vtp_enableOutboundClick}),"Cliques de saída"),"INCONCLUSIVO");
 // Reprodução da revisão 01a251f0: com emissores, apagar o campo genérico não pode manter o OK (estrutura incompleta).
 for(const [nome,campo] of [["Cliques de saída","vtp_enableOutboundClick"],["Interações com formulários","vtp_enableForm"],["Páginas por mudança","vtp_enableHistoryEvents"]])
  assert.equal(est(mod(t=>{delete T("__ogt_auto_events")(t)[campo]}),nome),"INCONCLUSIVO",campo);
 assert.equal(est(mod(t=>{t.splice(t.findIndex(x=>x.function==="__ogt_auto_events"),1)}),"Cliques de saída"),"INCONCLUSIVO","__ogt_auto_events ausente");
 assert.equal(est(mod(t=>{t.push({...T("__ogt_auto_events")(t)})}),"Cliques de saída"),"INCONCLUSIVO");
 // Ocultação de text: só o item exato da lista do campo exato.
 for(const [v,e] of [["text","OK"],["nome,text,q","OK"],[" nome , TEXT ,q","PENDENTE"],["nome, text","PENDENTE"],["TEXT","PENDENTE"],["customer-text","PENDENTE"],["texts","PENDENTE"],["nome,q","PENDENTE"],["","PENDENTE"],[["text"],"INCONCLUSIVO"],[true,"INCONCLUSIVO"]])
  assert.equal(est(mod(t=>{T("__ccd_auto_redact")(t).vtp_redactQueryParams=v}),"Ocultação do parâmetro"),e,"redactQueryParams="+JSON.stringify(v));
 assert.equal(est(mod(t=>{delete T("__ccd_auto_redact")(t).vtp_redactQueryParams;T("__ccd_auto_redact")(t).vtp_redactText=true}),"Ocultação do parâmetro"),"PENDENTE","chave parecida não conta");
 // E-mail: true booleano na tag de ocultação; "true" em texto ou em outra tag não conta.
 assert.equal(est(mod(t=>{T("__ccd_auto_redact")(t).vtp_redactEmail="true"}),"Ocultação de e-mail"),"PENDENTE");
 assert.equal(est(mod(t=>{T("__ccd_auto_redact")(t).vtp_redactEmail=false;T("__gct")(t).vtp_redactEmail=true}),"Ocultação de e-mail"),"PENDENTE");
 assert.equal(est(mod(t=>{t.splice(t.findIndex(x=>x.function==="__ccd_auto_redact"),1)}),"Ocultação de e-mail"),"PENDENTE");
 // Regra de ativação: ocultação configurada mas não ativada não conta; regra em formato desconhecido = inconclusivo.
 {const t=base(),ri=t.findIndex(x=>x.function==="__ccd_auto_redact");const rules=[[["if",0],["add",...t.map((_,i)=>i).filter(i=>i!==ri)]]];
  assert.equal(est(t,"Ocultação do parâmetro",rules),"PENDENTE","regra que ativa a ocultação removida");assert.equal(est(t,"Ocultação de e-mail",rules),"PENDENTE");}
 {const t=base();const rules=[[["if",0],["unless",1],["add",...t.map((_,i)=>i)]]];
  assert.equal(est(t,"Regras de ativação",rules),"INCONCLUSIVO");assert.equal(est(t,"Ocultação do parâmetro",rules),"INCONCLUSIVO");assert.equal(est(t,"Cliques de saída",rules),"INCONCLUSIVO");}
 {const t=base();const preds=[{function:"_eq",arg0:["macro",0],arg1:"gtm.click"},{function:"_eq",arg0:["macro",0],arg1:"gtm.js"}];
  assert.equal(est(t,"Ocultação do parâmetro",undefined,preds),"INCONCLUSIVO","ativação só em clique não é ativação na carga");}
 // Reproduções da revisão 01a25174: regra impossível (gtm.init E gtm.js ao mesmo tempo), add sem if, índice inexistente,
 // cláusula extra. Nenhuma pode deixar a ocultação (nem nada) em OK.
 {const t=mod(t=>{T("__ogt_1p_data_v2")(t).vtp_isEnabled=false});const ri=t.findIndex(x=>x.function==="__ccd_auto_redact");const others=t.map((_,i)=>i).filter(i=>i!==ri);
  for(const [nome,rules] of [
   ["if com duas condições",[[["if",0],["add",...others]],[["if",0,1],["add",ri]]]],
   ["add sem if",[[["if",0],["add",...others]],[["add",ri]]]],
   ["índice inexistente",[[["if",0],["add",...t.map((_,i)=>i),99]]]],
   ["cláusula extra",[[["if",0],["add",...t.map((_,i)=>i)],["block",ri]]]],
   ["if sem predicado",[[["if"],["add",...t.map((_,i)=>i)]]]]]){
   const r=avaliar(gt(t,rules));
   assert.equal(r.find(c=>c.nome.startsWith("Regras de ativação")).estado,"INCONCLUSIVO",nome);
   assert.ok(!r.some(c=>c.estado==="OK"&&c.obrigatorio&&!/conhecidas|repetida|Destino/.test(c.nome)),nome+": nenhum OK");
  }
  // Reprodução da revisão 01a2517b: modificador na macro de evento ou no predicado muda a comparação.
  const variant=(fn)=>{const j=JSON.parse(gt(t).match(/var data = ([\s\S]*?);\n\}\)\(\);/)[1]);fn(j.resource);return "(function(){var data = "+JSON.stringify(j,null,1)+";\n})();";};
  for(const [nome,fn] of [
   ["convert_case_to na macro",r=>{r.macros[0].convert_case_to=2}],
   ["macro de evento com outra função",r=>{r.macros[0].function="__v"}],
   ["negate no predicado",r=>{r.predicates[0].negate=true}],
   ["ignore_case no predicado",r=>{r.predicates[1].ignore_case=true}],
   ["arg0 com 3 itens",r=>{r.predicates[0].arg0=["macro",0,"x"]}],
   ["índice de predicado não inteiro",r=>{r.rules[0][0][1]="0"}]]){
   const r=avaliar(variant(fn));
   assert.equal(r.find(c=>c.nome.startsWith("Regras de ativação")).estado,"INCONCLUSIVO",nome);
   assert.ok(!r.some(c=>c.estado==="OK"&&c.obrigatorio&&!/conhecidas|repetida|Destino/.test(c.nome)),nome+": nenhum OK");
  }
  // Reprodução da revisão 01a251f0: macro desconhecida, mesmo sem referência, ou macro conhecida fora da forma.
  for(const [nome,fn] of [
   ["macro desconhecida sem referência",r=>{r.macros.push({function:"__unknown"})}],
   ["__c com campo extra",r=>{r.macros.push({function:"__c",vtp_value:"x",vtp_extra:1})}],
   ["__u sem campo",r=>{r.macros.push({function:"__u",vtp_component:"URL"})}],
   ["macro não objeto",r=>{r.macros.push("__e")}],
   ["macros ausentes",r=>{delete r.macros}]]){
   const r=avaliar(variant(fn));
   assert.equal(r.find(c=>c.nome.startsWith("Só tags conhecidas")).estado,"INCONCLUSIVO",nome);
   assert.ok(!r.some(c=>c.estado==="OK"&&c.obrigatorio&&!/conhecidas|repetida|Destino/.test(c.nome)),nome+": nenhum OK");
  }
  // As formas publicadas de __c, __u e __f são aceitas.
  assert.equal(avaliar(variant(r=>{r.macros.push({function:"__c",vtp_value:"x"},{function:"__f",vtp_component:"URL"},{function:"__u",vtp_component:"URL",vtp_enableIgnoreEmptyQueryParam:true,vtp_enableMultiQueryKeys:false})})).find(c=>c.nome.startsWith("Só tags conhecidas")).estado,"OK");
  // Mesma configuração com a regra no formato real: tudo OK (o teste acima não passa por acaso).
  assert.deepEqual(avaliar(gt(t)).filter(c=>c.obrigatorio&&c.estado!=="OK").map(c=>c.nome),[]);}
 // Tag repetida ou desconhecida contamina o resultado: nenhum OK global.
 for(const t of [mod(t=>{t.push({function:"__gct",vtp_trackingId:"G-QGH5GMDCHL"})}),mod(t=>{t.push({function:"__ccd_em_outbound"})})]){
  const r=avaliar(gt(t));assert.ok(r.some(c=>c.estado==="INCONCLUSIVO"));
  assert.ok(!r.some(c=>c.estado==="OK"&&/Cliques|Interações|Ocultação|Detecção|Páginas/.test(c.nome)),"formato duvidoso não deixa nenhuma checagem em OK");
 }
 // Formato: tag desconhecida, destino adicional e arquivo ilegível nunca viram OK.
 assert.equal(est(mod(t=>{t.push({function:"__ccd_em_outbound"})}),"Só tags conhecidas"),"INCONCLUSIVO");
 assert.equal(est(mod(t=>{t.push({function:"__ogt_user_data_v3",vtp_isEnabled:true})}),"Só tags conhecidas"),"INCONCLUSIVO");
 assert.equal(est(mod(t=>{T("__gct")(t).vtp_extra="AW-123456789"}),"Destino único"),"PENDENTE");
 assert.equal(est(mod(t=>{t.splice(t.findIndex(x=>x.function==="__dest_ga"),1)}),"Destino único"),"INCONCLUSIVO");
 assert.equal(est("gtag sem bloco de dados","Formato"),"INCONCLUSIVO");
 assert.equal(est("var data = {nada\n};","Formato"),"INCONCLUSIVO");
 // Base inteira: o único obrigatório pendente é a detecção automática na tag.
 assert.deepEqual(avaliar(gt(base())).filter(c=>c.obrigatorio&&c.estado!=="OK").map(c=>c.nome),["Detecção automática de dados do usuário desligada na tag"]);
}
// Nenhum evento da página se declara conversão confirmada.
assert.ok(!/generate_lead|['"]purchase['"]|['"]conversion['"]/.test(js));
console.log("Orçamento: 4 formulários, origem dos pedidos, mensagens, privacidade, duplicidade, cliques e bloqueio do GA4 fora da produção validados.");

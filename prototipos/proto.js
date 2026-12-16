/* Protótipos da Fase 2.1 — comportamento comum às propostas A e B.
   Sem Analytics: os protótipos não carregam site.js nem gtag.js. Na implementação definitiva, o site.js
   (privacidade do GA4, eventos comerciais e formulários) continua sendo a única fonte desse comportamento. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* Tema: claro/escuro, guardado só neste navegador. */
  var KEY = 'narciso-proto-tema';
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var applyTheme = function (t) {
    root.setAttribute('data-theme', t);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(t === 'dark'));
      b.setAttribute('aria-label', t === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    });
  };
  applyTheme(saved || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(t);
      try { localStorage.setItem(KEY, t); } catch (e) {}
    });
  });

  /* Abre e fecha painéis (menu, departamentos, busca): botão com aria-controls. */
  var closeAll = function (except) {
    document.querySelectorAll('[data-toggle][aria-expanded="true"]').forEach(function (b) {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.classList.remove('is-open');
    });
    root.classList.remove('has-overlay');
  };
  document.querySelectorAll('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (!p) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      closeAll(b);
      b.setAttribute('aria-expanded', String(open));
      p.classList.toggle('is-open', open);
      if (open && b.hasAttribute('data-overlay')) root.classList.add('has-overlay');
      if (open) { var f = p.querySelector('input, a, button'); if (f && b.hasAttribute('data-focus')) f.focus(); }
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-toggle], .is-open')) closeAll();
  });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeAll(); }); });
  /* Links do menu móvel fecham o menu. */
  document.querySelectorAll('.is-menu a, [data-menu] a').forEach(function (a) { a.addEventListener('click', function () { closeAll(); }); });

  /* Busca: mesmo índice de páginas da home atual (assets/home.js). */
  var pages = [
    ['Cimento, areia, brita e alvenaria', '/materiais/construcao-alvenaria/', 'Categoria', 'cimento areia brita bloco blocos tijolo tijolos alvenaria pedra cal concreto massa obra base fundacao laje reboco'],
    ['Ferramentas', '/materiais/ferramentas/', 'Categoria', 'ferramenta furadeira parafusadeira martelo serra esmerilhadeira trena nivel chave broca disco pa enxada carrinho'],
    ['Hidráulica', '/materiais/hidraulica/', 'Categoria', 'hidraulica cano canos tubo tubos conexao conexoes registro torneira caixa dagua agua esgoto pvc joelho luva caixa gordura ralo chuveiro vaso sanitario pia'],
    ['Materiais elétricos e cabos', '/materiais/eletrica/', 'Categoria', 'eletrica eletrico fio fios cabo cabos tomada interruptor disjuntor quadro lampada eletroduto conduite bitola'],
    ['Pisos e revestimentos', '/materiais/revestimentos/', 'Categoria', 'piso pisos revestimento revestimentos porcelanato ceramica azulejo rejunte argamassa colante nivelamento cunha espacador'],
    ['Tintas e pintura', '/materiais/tintas/', 'Categoria', 'tinta tintas pintura acrilica latex esmalte massa corrida selador rolo pincel textura impermeabilizante parede'],
    ['Churrasqueiras', '/churrasqueiras-vila-velha/', 'Categoria', 'churrasqueira churrasqueiras churrasco area gourmet lazer pre moldada giratoria bafo'],
    ['Todas as categorias de materiais', '/materiais/', 'Categoria', 'materiais categorias todos produtos catalogo'],
    ['Calculadora de concreto', '/calculadoras/concreto/', 'Calculadora', 'concreto volume m3 metro cubico laje viga sapata calcular'],
    ['Calculadora de tijolos e blocos', '/calculadoras/tijolos/', 'Calculadora', 'tijolo tijolos bloco blocos parede m2 metro quadrado calcular quantos'],
    ['Calculadora de argamassa', '/calculadoras/argamassa/', 'Calculadora', 'argamassa colante assentamento saco sacos kg calcular'],
    ['Calculadora de pisos', '/calculadoras/pisos/', 'Calculadora', 'piso pisos porcelanato ceramica caixas area m2 calcular'],
    ['Calculadora de tinta', '/calculadoras/tinta/', 'Calculadora', 'tinta litros demaos pintura parede rendimento calcular'],
    ['Todas as calculadoras', '/calculadoras/', 'Calculadora', 'calculadora calculadoras calcular quantidade'],
    ['Lista de materiais para reforma', '/blog/lista-de-materiais-para-reforma/', 'Guia', 'lista reforma etapas planejamento'],
    ['Como organizar a lista de materiais da obra', '/blog/como-organizar-lista-materiais-obra-vila-velha/', 'Guia', 'lista orcamento obra organizar'],
    ['Como planejar uma reforma com R$ 10 mil', '/blog/reforma-com-10-mil-reais/', 'Guia', 'reforma barata economizar 10 mil orcamento'],
    ['Como planejar sua reforma para 2027', '/blog/como-planejar-reforma-2027/', 'Guia', 'reforma planejar 2027'],
    ['Reforma Casa Brasil em Vila Velha', '/blog/reforma-casa-brasil-vila-velha/', 'Guia', 'reforma casa brasil programa credito'],
    ['Infiltração na parede: causas e solução', '/blog/infiltracao-na-parede/', 'Guia', 'infiltracao umidade mofo parede impermeabilizacao vazamento'],
    ['Manta líquida ou manta asfáltica', '/blog/manta-liquida-ou-asfaltica/', 'Guia', 'manta impermeabilizacao laje telhado asfaltica liquida'],
    ['Proteger a casa das chuvas de verão', '/blog/proteger-casa-chuvas-verao-vila-velha/', 'Guia', 'chuva chuvas calha telhado goteira infiltracao'],
    ['Onde comprar cimento em Vila Velha', '/blog/onde-comprar-cimento-vila-velha/', 'Guia', 'cimento comprar entrega frete'],
    ['Área gourmet simples e barata', '/blog/area-gourmet-simples-e-barata/', 'Guia', 'area gourmet quintal churrasqueira lazer'],
    ['Churrasqueira pré-moldada ou de tijolos', '/blog/churrasqueira-pre-moldada-ou-tijolos/', 'Guia', 'churrasqueira pre moldada tijolos'],
    ['Guia de reforma em Cobilândia', '/blog/material-de-construcao-cobilandia/', 'Guia', 'cobilandia bairro reforma'],
    ['Obras e imóveis no Vale Encantado', '/blog/vale-encantado-mercado-imobiliario-obras-vila-velha/', 'Guia', 'vale encantado imoveis obras bairro'],
    ['Todos os guias de construção e reforma', '/blog/', 'Guia', 'guias blog dicas artigos'],
    ['Ofertas e campanhas', '/ofertas/', 'Ofertas', 'oferta ofertas promocao promocoes desconto preco precos campanha black friday'],
    ['Loja no Vale Encantado', '/material-construcao-vale-encantado/', 'Loja', 'loja endereco vale encantado visitar'],
    ['Material de construção perto de mim', '/material-de-construcao-perto-de-mim/', 'Loja', 'perto proximo loja vila velha'],
    ['Pedir orçamento pelo WhatsApp', '#orcamento', 'Orçamento', 'orcamento whatsapp pedido preco cotacao lista']
  ];
  var accents = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  var fold = function (s) { return s.normalize('NFD').replace(accents, '').toLowerCase(); };
  var stem = function (w) {
    if (w.length <= 3) return w;
    if (/[oa]es$/.test(w)) return w.slice(0, -3) + 'ao';
    if (/[rz]es$/.test(w)) return w.slice(0, -2);
    if (/[^s]s$/.test(w)) return w.slice(0, -1);
    return w;
  };
  var STOP = {de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, para: 1, com: 1, em: 1, a: 1, o: 1, um: 1, uma: 1};
  var words = function (t) { return fold(t).split(/[^a-z0-9]+/).filter(function (w) { return w && !STOP[w]; }).map(stem); };
  var index = pages.map(function (p) { return {label: p[0], href: p[1], type: p[2], words: words(p[0] + ' ' + p[3])}; });
  var search = function (q) {
    var qs = words(q);
    if (!qs.length) return [];
    return index.map(function (it) {
      var s = 0;
      qs.forEach(function (w) { it.words.forEach(function (x) { if (x === w) s += 3; else if (x.indexOf(w) === 0 && w.length >= 3) s += 1; }); });
      return {it: it, s: s};
    }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 6).map(function (r) { return r.it; });
  };
  document.querySelectorAll('[data-search]').forEach(function (form) {
    var input = form.querySelector('input[type=search]');
    var list = form.querySelector('[data-results]');
    var status = form.querySelector('[data-status]');
    var render = function () {
      var q = input.value.trim();
      var res = q ? search(q) : [];
      list.innerHTML = '';
      res.forEach(function (r) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = r.href;
        var t = document.createElement('span'); t.className = 'res-type'; t.textContent = r.type;
        var l = document.createElement('span'); l.className = 'res-label'; l.textContent = r.label;
        a.appendChild(t); a.appendChild(l); li.appendChild(a); list.appendChild(li);
      });
      form.classList.toggle('has-results', q.length > 0);
      if (status) status.textContent = q ? (res.length ? res.length + ' resultado' + (res.length > 1 ? 's' : '') + ' para “' + q + '”' : 'Nada encontrado para “' + q + '”. Envie sua lista pelo WhatsApp: a loja confere.') : '';
    };
    input.addEventListener('input', render);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = list.querySelector('a');
      if (first) location.href = first.getAttribute('href'); else render();
    });
  });

  /* Orçamento: mesma mensagem do formulário da home atual (assets/site.js, quoteForm). */
  var form = document.getElementById('quoteForm');
  if (form) {
    var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = [
        'Olá! Gostaria de solicitar um orçamento na Narciso Material de Construção.',
        val('personName') && 'Meu nome: ' + val('personName'),
        'Categoria: ' + val('productCategory'),
        val('itemsList') && 'Materiais que procuro:\n' + val('itemsList'),
        'Podem me informar valores e disponibilidade?'
      ].filter(Boolean).join('\n\n');
      window.open('https://wa.me/5527999259494?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
  /* Atalhos de orçamento: escolhem a categoria e levam ao formulário. */
  document.querySelectorAll('[data-category]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('productCategory');
      if (sel) sel.value = a.getAttribute('data-category');
      setTimeout(function () { var t = document.getElementById('itemsList'); if (t) t.focus({preventScroll: true}); }, 400);
    });
  });

  /* Catálogo com imagem que acompanha a categoria em foco (proposta B). */
  var fig = document.querySelector('[data-catalog-figure]');
  if (fig) {
    var img = fig.querySelector('img'), cap = fig.querySelector('figcaption');
    var items = document.querySelectorAll('[data-catalog-item]');
    var show = function (el) {
      items.forEach(function (i) { i.classList.toggle('is-active', i === el); });
      if (img.getAttribute('src') !== el.getAttribute('data-img')) {
        img.classList.add('is-swapping');
        var next = new Image();
        next.onload = function () { img.src = next.src; img.alt = el.getAttribute('data-alt'); img.classList.remove('is-swapping'); };
        next.src = el.getAttribute('data-img');
      }
      cap.textContent = el.getAttribute('data-caption');
    };
    items.forEach(function (el) {
      el.addEventListener('mouseenter', function () { show(el); });
      el.addEventListener('focusin', function () { show(el); });
    });
  }

  /* Barra de orçamento no celular: aparece depois do topo e some sobre o formulário. */
  var bar = document.querySelector('[data-mobile-bar]');
  var quote = document.getElementById('orcamento');
  var hero = document.getElementById('inicio');
  if (bar && quote && hero && 'IntersectionObserver' in window) {
    var heroOut = false, quoteIn = false, busy = new Set();
    var upd = function () { bar.classList.toggle('is-visible', heroOut && !quoteIn && busy.size === 0); };
    new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (e) { quoteIn = e[0].isIntersecting; upd(); }, {threshold: 0.15}).observe(quote);
    /* Seções marcadas com data-hide-bar já têm ações próprias: o botão fixo não as cobre. */
    var hideIo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) busy.add(e.target); else busy.delete(e.target); }); upd(); }, {rootMargin: '-35% 0px -35% 0px'});
    document.querySelectorAll('[data-hide-bar]').forEach(function (s) { hideIo.observe(s); });
  }

  var y = document.getElementById('currentYear');
  if (y) y.textContent = String(new Date().getFullYear());
})();

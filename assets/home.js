// Busca da home: filtra, no próprio navegador, uma lista fixa de páginas do site (categorias, calculadoras, guias).
// O texto digitado não sai do navegador: o campo não tem "name", nada vai para a URL nem para o GA4.
// Sem JavaScript, o botão "Buscar" leva para /materiais/ (todas as categorias).
(() => {
  'use strict';
  // As seções abaixo da dobra usam content-visibility (home.css). Antes de rolar até uma âncora, a página
  // passa a ter layout completo (classe hx-full), senão o destino pousaria fora do lugar. Endereços que já chegam
  // com # recebem a classe por um script de uma linha no <head> do index.html, antes da rolagem do navegador.
  const full = () => document.documentElement.classList.add('hx-full');
  // Endereço com #: depois que as fontes carregam, o texto muda de altura; reposiciona o destino se o visitante
  // ainda não rolou a página por conta própria.
  if (location.hash && document.fonts) {
    let moved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown', 'mousedown'].forEach(type => addEventListener(type, () => { moved = true; }, {once: true, passive: true}));
    document.fonts.ready.then(() => {
      let target = null;
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
      if (target && !moved) target.scrollIntoView();
    });
  }
  document.addEventListener('click', event => {
    const a = event.target.closest && event.target.closest('a[href^="#"], a[href^="/#"]');
    if (a) full();
  }, true);
  const form = document.getElementById('siteSearch');
  const input = document.getElementById('searchInput');
  const panel = document.getElementById('searchPanel');
  const list = document.getElementById('searchResults');
  const status = document.getElementById('searchStatus');
  if (!form || !input || !panel || !list || !status) return;

  // [rótulo, endereço, tipo, termos e sinônimos usados no balcão]
  const pages = [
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
  const accents = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  const fold = s => s.normalize('NFD').replace(accents, '').toLowerCase();
  // Plural e singular contam igual dos dois lados (busca e índice): "cimentos" acha "cimento", "disjuntores" acha
  // "disjuntor", "conexões" acha "conexão".
  const stem = w => {
    if (w.length <= 3) return w;
    if (/[oa]es$/.test(w)) return w.slice(0, -3) + 'ao';
    if (/[rz]es$/.test(w)) return w.slice(0, -2);
    if (/[^s]s$/.test(w)) return w.slice(0, -1);
    return w;
  };
  const words = text => fold(text).split(/[^a-z0-9]+/).filter(Boolean).map(stem);
  const index = pages.map(([label, href, type, terms]) => ({label, href, type, words: words(label + ' ' + terms), title: words(label).join(' ')}));
  // Palavras de ligação não pontuam ("bloco de vidro" não deve trazer tudo que contém "de").
  const units = new Set(['mm', 'cm', 'kg', 'pol', 'un']);
  const stop = new Set(['de', 'da', 'do', 'das', 'dos', 'para', 'pra', 'com', 'em', 'no', 'na', 'um', 'uma', 'e', 'o', 'a', 'os', 'as', 'por', 'que', 'quero', 'preciso']);

  const search = query => {
    // Números e unidades soltas ("10", "mm") não pontuam: "parafuso 10 mm" não deve abrir o guia "reforma com R$ 10 mil".
    const tokens = fold(query).split(/[^a-z0-9]+/).filter(t => t.length > 1 && !stop.has(t) && !/^\d+$/.test(t) && !units.has(t)).map(stem);
    if (!tokens.length) return [];
    // Termo curto que existe como palavra inteira ("cal", "pia") não puxa as palavras que só começam com ele ("calcular").
    const exact = new Set(tokens.filter(t => t.length < 4 && index.some(page => page.words.includes(t))));
    return index
      .map(page => {
        let score = 0, hits = 0;
        for (const t of tokens) {
          // Palavras que não casam (ex.: marca ou medida) não eliminam a página; só não somam pontos.
          if (page.words.some(w => exact.has(t) ? w === t : w.startsWith(t))) { hits++; score += page.title.includes(t) ? 3 : 1; }
        }
        if (!hits) return null;
        // Termo de produto ("tijolos", "argamassa") abre primeiro a categoria; a calculadora vem logo depois.
        if (page.type === 'Categoria') score += 2.5;
        if (/^Tod[oa]s /.test(page.label)) score += 0.1;   // empate: o índice geral ("Todos os guias") vem antes
        return {page, score: score + hits * 10};
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map(r => r.page);
  };

  const summary = document.getElementById('searchSummary');
  let results = [];
  const close = () => { panel.hidden = true; };
  const item = (label, href, type, track) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    if (track) a.dataset.track = 'search_result';
    a.textContent = label;
    const small = document.createElement('small');
    small.textContent = type;
    a.appendChild(small);
    li.appendChild(a);
    list.appendChild(li);
  };
  const render = () => {
    const q = input.value.trim();
    list.textContent = '';
    if (q.length < 2) { results = []; status.textContent = ''; close(); return; }
    results = search(q);
    results.forEach(page => item(page.label, page.href, page.type, true));
    // Sem resultado: a saída é o orçamento, onde a equipe consulta o item para o visitante.
    if (!results.length) item('Enviar minha lista no orçamento pelo WhatsApp', '#orcamento', 'Orçamento', false);
    const text = results.length
      ? results.length + (results.length === 1 ? ' resultado' : ' resultados')
      : 'Nenhuma página encontrada para esse termo. A equipe pode consultar o item pelo orçamento.';
    status.textContent = text;   // região aria-live sempre montada, fora do painel
    if (summary) summary.textContent = text;
    panel.hidden = false;
  };
  const firstLink = () => list.querySelector('a');

  input.addEventListener('input', render);
  // Ao voltar o foco pelo Esc, a lista continua fechada; clique, seta para baixo ou nova digitação reabre.
  let dismissed = false;
  input.addEventListener('focus', () => { if (!dismissed && input.value.trim().length >= 2) render(); dismissed = false; });
  input.addEventListener('click', () => { if (panel.hidden && input.value.trim().length >= 2) render(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && input.value.trim().length >= 2) {
      event.preventDefault();
      if (panel.hidden) render();
      if (firstLink()) firstLink().focus();
    }
    if (event.key === 'Escape') { close(); }
  });
  list.addEventListener('keydown', event => {
    const links = [...list.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && i < links.length - 1) { event.preventDefault(); links[i + 1].focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
    if (event.key === 'Escape') { event.preventDefault(); close(); dismissed = true; input.focus(); }
  });
  list.addEventListener('click', close);
  // Enter abre o primeiro link da lista (um resultado ou, sem resultado, o orçamento).
  // Campo vazio: leva às categorias, o mesmo destino do HTML sem JavaScript.
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (input.value.trim().length < 2) { window.location.assign('/materiais/'); return; }
    render();
    firstLink().click();
  });
  document.addEventListener('click', event => { if (!form.contains(event.target)) close(); });
  form.addEventListener('focusout', event => { if (!form.contains(event.relatedTarget)) setTimeout(() => { if (!form.contains(document.activeElement)) close(); }, 0); });
})();

// Interface da home (Fase 2.2). Tema, menu, formulários e eventos continuam no site.js; aqui só a apresentação.
(() => {
  'use strict';
  // A barra de orçamento depende de dois estados (menu aberto e posição na página); syncBar os combina num só lugar.
  let menuOpen = false;
  let syncBar = () => {};

  // Menu do celular: o estado (classe "open") continua no site.js. Aqui, só o foco:
  // ao abrir, o foco vai para o menu e o fundo fica inerte; ao fechar, volta ao botão que o abriu.
  const menuButton = document.getElementById('menuButton');
  const menuClose = document.getElementById('menuClose');
  const mainNav = document.getElementById('mainNav');
  if (menuButton && mainNav) {
    // A barra de orçamento fica de fora: o inert dela é calculado só por syncBar.
    const background = [...document.body.children].filter(el => el !== mainNav && !el.classList.contains('scrim') && !el.hasAttribute('data-mobile-bar') && el.tagName !== 'SCRIPT' && !(el instanceof SVGElement));
    mainNav.inert = !mainNav.classList.contains('open');
    new MutationObserver(() => {
      const open = mainNav.classList.contains('open');
      if (open === menuOpen) return;
      menuOpen = open;
      mainNav.inert = !open;
      background.forEach(el => { el.inert = open; });
      syncBar();
      if (open) { (menuClose || mainNav.querySelector('a')).focus(); return; }
      if (mainNav.contains(document.activeElement) || document.activeElement === document.body) {
        // No desktop o botão do menu está oculto: o foco vai para a busca, primeiro controle visível equivalente.
        const target = menuButton.offsetParent !== null ? menuButton : document.getElementById('searchInput');
        if (target) target.focus({preventScroll: true});
      }
    }).observe(mainNav, {attributes: true, attributeFilter: ['class']});
    // Girar o aparelho ou alargar a janela com o menu aberto: fecha pelo próprio site.js (mesmo botão).
    // Mesma condição do CSS que exibe o botão do menu (max-width: 760px): fora dela, o menu fecha.
    const mobile = window.matchMedia('(max-width: 760px)');
    const onBreakpoint = () => { if (!mobile.matches && mainNav.classList.contains('open')) menuButton.click(); };
    if (mobile.addEventListener) mobile.addEventListener('change', onBreakpoint); else mobile.addListener(onBreakpoint);
    if (menuClose) menuClose.addEventListener('click', () => {
      if (menuButton.getAttribute('aria-expanded') === 'true') menuButton.click();
    });
  }

  // Painel "Todas as categorias": abre e fecha pelo botão, Esc ou clique fora.
  const deptButton = document.getElementById('deptButton');
  const deptPanel = document.getElementById('deptPanel');
  if (deptButton && deptPanel) {
    const setDept = open => {
      deptButton.setAttribute('aria-expanded', String(open));
      deptPanel.classList.toggle('is-open', open);
    };
    deptButton.addEventListener('click', () => setDept(deptButton.getAttribute('aria-expanded') !== 'true'));
    const inside = el => el && (deptPanel.contains(el) || deptButton.contains(el));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || deptButton.getAttribute('aria-expanded') !== 'true') return;
      const back = inside(document.activeElement);
      setDept(false);
      if (back) deptButton.focus();
    });
    // Ao sair do conjunto botão + painel pelo teclado, o painel fecha e não cobre o próximo foco.
    // Em navegadores que tiram o foco no pressionamento sem passá-lo ao link, o painel não pode fechar antes do clique.
    let pressing = false;
    deptPanel.addEventListener('pointerdown', () => { pressing = true; setTimeout(() => { pressing = false; }, 600); });
    [deptButton, deptPanel].forEach(el => el.addEventListener('focusout', event => {
      if (!pressing && !inside(event.relatedTarget)) setDept(false);
    }));
    document.addEventListener('click', event => {
      if (!deptPanel.contains(event.target) && !deptButton.contains(event.target)) setDept(false);
    });
    deptPanel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDept(false)));
  }

  // Barra de orçamento do celular (.mbar) e botão flutuante de WhatsApp (.wa-fab, a partir de 761 px; o CSS mostra um
  // ou outro). As regras são medidas em altura da janela a cada rolagem:
  // - aparecem só depois que a borda inferior do hero passa pelo topo da tela;
  // - somem quando o formulário #orcamento ocupa 15% ou mais da altura da janela;
  // - a barra some quando uma área com data-hide-bar ocupa a faixa central da tela (35% a 65% da altura);
  // - o botão some quando uma área com data-hide-fab cruza a faixa do canto dele: de 82 px a 12 px acima da borda
  //   inferior da tela (54 px de botão, 20 px de margem e 8 px de folga de cada lado);
  //   data-hide-fab="estreito" (vitrine) só conta quando a margem lateral não comporta o botão (menos de 1428 px);
  // - somem com a busca ou o painel de categorias abertos.
  // A barra oculta fica invisível e inerte. O botão oculto fica transparente e sem clique, mas continua na ordem do Tab
  // e reaparece ao receber foco (como um link de "pular para"). O foco mantém o controle visível só até a próxima
  // rolagem: se, depois dela, a regra de ocultação do controle estiver satisfeita (inclusive na rolagem do próprio link
  // "Pedir orçamento" até o formulário), o foco sai do controle e ele se oculta.
  const bar = document.querySelector('[data-mobile-bar]');
  const fab = document.querySelector('[data-wa-fab]');
  const hero = document.getElementById('inicio');
  const quote = document.getElementById('orcamento');
  if (bar && hero && quote) {
    const searchPanel = document.getElementById('searchPanel');
    const deptPanelEl = document.getElementById('deptPanel');
    const wide = window.matchMedia('(min-width: 1428px)');
    const barAreas = [...document.querySelectorAll('[data-hide-bar]')];
    const fabAreas = [...document.querySelectorAll('[data-hide-fab]')];
    const inBand = el => {
      if (!el.getClientRects().length) return false;   // oculto (ex.: #qqSlot vazio no desktop)
      const r = el.getBoundingClientRect();
      return r.bottom > innerHeight * 0.35 && r.top < innerHeight * 0.65;
    };
    // Canto do botão: 54 px a 20 px da borda inferior, mais 8 px de folga.
    const underFab = el => {
      if (!el.getClientRects().length) return false;
      const r = el.getBoundingClientRect();
      return r.top < innerHeight - 12 && r.bottom > innerHeight - 82;
    };
    let scrolled = false;   // houve rolagem desde que a barra ou o botão recebeu o foco
    const update = () => {
      const heroOut = hero.getBoundingClientRect().bottom <= 0;
      const q = quote.getBoundingClientRect();
      const quoteIn = Math.min(q.bottom, innerHeight) - Math.max(q.top, 0) >= innerHeight * 0.15;
      const panels = (searchPanel && !searchPanel.hidden) || (deptPanelEl && deptPanelEl.classList.contains('is-open'));
      const base = heroOut && !quoteIn && !panels;
      const showBar = base && !barAreas.some(inBand);
      const showFab = base && !fabAreas.some(el => (el.dataset.hideFab !== 'estreito' || !wide.matches) && underFab(el));
      const active = document.activeElement;
      const barFocus = bar.contains(active), fabFocus = !!fab && fab.contains(active);
      if (scrolled && ((barFocus && !showBar) || (fabFocus && !showFab))) active.blur();
      const show = showBar || (barFocus && !scrolled);
      bar.classList.toggle('is-visible', show);
      bar.inert = !show || menuOpen;
      if (fab) fab.classList.toggle('is-visible', showFab);
    };
    let frame = 0;
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };
    syncBar = update;
    addEventListener('scroll', () => { scrolled = true; schedule(); }, {passive: true});
    [bar, fab].forEach(el => { if (el) el.addEventListener('focusin', () => { scrolled = false; }); });
    addEventListener('resize', schedule);
    bar.addEventListener('focusout', () => setTimeout(schedule, 0));
    if (searchPanel) new MutationObserver(schedule).observe(searchPanel, {attributes: true, attributeFilter: ['hidden']});
    if (deptPanelEl) new MutationObserver(schedule).observe(deptPanelEl, {attributes: true, attributeFilter: ['class']});
    update();
  }

  const mobileQuery = window.matchMedia('(max-width: 760px)');
  const onChange = (query, fn) => { if (query.addEventListener) query.addEventListener('change', fn); else query.addListener(fn); };

  // Orçamento rápido: no celular, depois da vitrine (o script inline do index.html já o moveu ao carregar);
  // do tablet para cima, de volta ao hero. Ao girar o aparelho, o foco que estava no card continua nele.
  const quick = document.getElementById('quickQuote');
  const slot = document.getElementById('qqSlot');
  const heroGrid = document.querySelector('.hero-grid');
  if (quick && slot && heroGrid) {
    const place = () => {
      const target = mobileQuery.matches ? slot : heroGrid;
      if (quick.parentElement === target) return;
      const focused = quick.contains(document.activeElement) ? document.activeElement : null;
      target.appendChild(quick);
      if (focused) focused.focus();   // sem preventScroll: se o card mudou de lugar, a página rola até o foco
    };
    place();
    onChange(mobileQuery, place);
  }

  // Calculadoras em carrossel: o foco do teclado nem sempre rola a faixa (o encaixe obrigatório desfaz a rolagem).
  // Ao receber foco, o cartão é trazido inteiro para a tela.
  const calcs = document.querySelector('.calcs');
  if (calcs) calcs.addEventListener('focusin', event => {
    const card = event.target.closest('li');
    if (card && calcs.scrollWidth > calcs.clientWidth) card.scrollIntoView({block: 'nearest', inline: 'nearest'});
  });

  // Rodapé: no celular, cada grupo é uma seção expansível (fechada ao carregar); no desktop, todos ficam abertos e
  // o título sai da ordem de tabulação. Sem JavaScript, os grupos continuam abertos (atributo open no HTML).
  const groups = [...document.querySelectorAll('.ft-group')];
  if (groups.length) {
    const applyGroups = () => groups.forEach(group => {
      group.open = !mobileQuery.matches || group.contains(document.activeElement);
      const summary = group.querySelector('summary');
      if (!summary) return;
      if (mobileQuery.matches) summary.removeAttribute('tabindex'); else summary.tabIndex = -1;
    });
    applyGroups();
    onChange(mobileQuery, applyGroups);
    groups.forEach(group => group.addEventListener('toggle', () => { if (!mobileQuery.matches && !group.open) group.open = true; }));
  }
})();

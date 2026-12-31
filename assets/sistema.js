// Comportamento comum a todas as páginas: busca, lista de materiais, menu, barra do celular e botão do topo.
// Tema, formulários e Analytics ficam no site.js.

// Busca: filtra, no próprio navegador, uma lista fixa de páginas do site (categorias, calculadoras, guias).
// O texto digitado não sai do navegador: o campo não tem "name", nada vai para a URL nem para o GA4.
// Sem JavaScript, o botão "Buscar" leva para /materiais/ (todas as categorias).
(() => {
  'use strict';
  const form = document.getElementById('siteSearch');
  const input = document.getElementById('searchInput');
  const panel = document.getElementById('searchPanel');
  const list = document.getElementById('searchResults');
  const status = document.getElementById('searchStatus');
  if (!form || !input || !panel || !list || !status) return;
  // Em página sem formulário próprio, o pedido abre o orçamento da home. O destino é o mesmo do botão do topo.
  const pedido = document.querySelector('.header-cta');
  const orcamento = pedido ? pedido.getAttribute('href') : '/#orcamento';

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
    ['Quantos tijolos para muro ou casa pequena', '/blog/quantos-tijolos-para-muro-ou-casa/', 'Guia', 'quantos tijolos muro casa milheiro parede'],
    ['Contrapiso: espessura, traço e quantidade', '/blog/contrapiso-espessura-traco-e-quantidade/', 'Guia', 'contrapiso traco espessura nivelar chao regularizacao'],
    ['Argamassa AC1, AC2 ou AC3', '/blog/argamassa-ac1-ac2-ou-ac3/', 'Guia', 'argamassa ac1 ac2 ac3 colante cola porcelanato'],
    ['Lista de material hidráulico para banheiro', '/blog/lista-material-hidraulico-banheiro/', 'Guia', 'banheiro lista hidraulico encanamento esgoto'],
    ['Como calcular cimento, areia e brita', '/blog/como-calcular-cimento-areia-e-brita/', 'Guia', 'calcular cimento areia brita concreto traco'],
    ['Qual cimento usar em cada etapa', '/blog/qual-cimento-usar-em-cada-etapa-da-obra/', 'Guia', 'qual cimento cp2 cp3 cp4 cp5 tipo'],
    ['Areia fina, média ou grossa', '/blog/areia-fina-media-ou-grossa/', 'Guia', 'areia fina media grossa reboco brita'],
    ['Como guardar cimento na obra', '/blog/como-guardar-cimento-na-obra/', 'Guia', 'guardar cimento validade empedrado'],
    ['Quais materiais comprar primeiro', '/blog/quais-materiais-comprar-primeiro-na-construcao/', 'Guia', 'comprar primeiro construcao casa etapas'],
    ['Como economizar na compra de material', '/blog/como-economizar-material-de-construcao/', 'Guia', 'economizar barato compra'],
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
    results.forEach(page => item(page.label, page.href === '#orcamento' ? orcamento : page.href, page.type, true));
    // Sem resultado: a saída é o orçamento, onde a equipe consulta o item para o visitante.
    if (!results.length) item('Enviar minha lista no orçamento pelo WhatsApp', orcamento, 'Orçamento', false);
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

// Lista de materiais: os botões acrescentam ou retiram uma linha do campo de texto que o site.js envia ao WhatsApp.
(() => {
  'use strict';
  const list = document.getElementById('itemsList');
  const status = document.getElementById('listStatus');
  const picks = [...document.querySelectorAll('[data-item]')];
  if (!list || !status || !picks.length) return;
  const lines = () => list.value.split('\n');
  const find = name => lines().findIndex(line => line === name + ':' || line.startsWith(name + ': '));
  const sync = () => picks.forEach(b => b.setAttribute('aria-pressed', String(find(b.dataset.item) !== -1)));
  picks.forEach(button => button.addEventListener('click', () => {
    const name = button.dataset.item;
    const at = find(name);
    if (at !== -1 && lines()[at].trim() !== name + ':') {
      // A linha já tem quantidade: não apaga o que a pessoa escreveu, leva o cursor até ela.
      const end = lines().slice(0, at + 1).join('\n').length;
      list.focus();
      list.setSelectionRange(end, end);
      return;
    }
    const rest = lines().filter((line, i) => i !== at);
    const next = at !== -1 ? rest.join('\n') : (list.value.trim() ? list.value.replace(/\n+$/, '') + '\n' : '') + name + ': ';
    if (next.length > list.maxLength) { status.textContent = 'A lista chegou ao tamanho máximo.'; return; }
    list.value = next;
    status.textContent = name + (at !== -1 ? ' retirado da lista.' : ' adicionado. Complete a quantidade na lista.');
    list.dispatchEvent(new Event('input', {bubbles: true}));
  }));
  list.addEventListener('input', sync);
  sync();
})();

// Menu e barra do celular. Abrir e fechar o menu continua no site.js.
(() => {
  'use strict';
  const nav = document.getElementById('mainNav');
  const button = document.getElementById('menuButton');
  // Esc com o foco dentro do menu devolve o foco ao botão (o site.js fecha em seguida).
  if (nav && button) nav.addEventListener('keydown', event => { if (event.key === 'Escape') button.focus(); });
  // A barra some enquanto o orçamento, o contato ou o topo já mostram as mesmas ações.
  const bar = document.getElementById('mobileBar');
  if (!bar || !('IntersectionObserver' in window)) return;
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => visible[entry.isIntersecting ? 'add' : 'delete'](entry.target));
    bar.classList.toggle('is-off', visible.size > 0);
  });
  document.querySelectorAll('.hero-ctas, .acoes, .lateral .btn, .obra-quote, #orcamento, #contato').forEach(el => observer.observe(el));
})();

// Um botão de orçamento por vez e o retorno visível dos atalhos.
(() => {
  'use strict';
  const swap = document.getElementById('headerSwap');
  if (swap && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible[entry.isIntersecting ? 'add' : 'delete'](entry.target));
      swap.classList.toggle('is-cta', visible.size === 0);
    });
    document.querySelectorAll('.hero-ctas, .acoes, .lateral .btn, .obra-quote, #orcamento').forEach(el => observer.observe(el));
  }
  // O atalho preenche a categoria no site.js. Aqui o campo se acende, para a pessoa ver onde a escolha foi parar.
  const flash = el => { if (!el) return; el.classList.remove('recebeu'); void el.offsetWidth; el.classList.add('recebeu'); };
  document.addEventListener('click', event => {
    const atalho = event.target.closest('[data-category]');
    const aviso = document.getElementById('listStatus');
    if (atalho && aviso) aviso.textContent = 'Categoria escolhida: ' + atalho.textContent.trim() + '.';
    if (atalho) setTimeout(() => flash(document.getElementById('productCategory')), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
    if (event.target.closest('[data-item]')) flash(document.getElementById('itemsList'));
  });
})();

// Foto do CMS que falhar no Image CDN da Netlify: volta ao arquivo original.
(() => {
  'use strict';
  const voltar = img => {
    const original = img.dataset.original;
    if (!original) return;
    delete img.dataset.original;
    img.removeAttribute('srcset');
    img.src = original;
  };
  document.querySelectorAll('img[data-original]').forEach(img => {
    if (img.complete && !img.naturalWidth && img.currentSrc) voltar(img);
    else img.addEventListener('error', () => voltar(img), { once: true });
  });
})();

// Vídeo da história, ao lado da foto da loja. No celular ele é pequeno: tocar na capa começa e abre em tela cheia, para
// dar para ler as legendas; ao fechar, pausa. No iPhone isso já é o comportamento do próprio aparelho.
(() => {
  'use strict';
  const video = document.querySelector('.loja-video video');
  if (!video || !video.requestFullscreen) return;
  const pequeno = () => video.clientWidth < 240;
  // No Android o toque na capa só mostra os controles e não vira "click", por isso pointerup (rolar a página vira
  // pointercancel). A barra de controles, embaixo, fica com o navegador; a espera deixa ele agir primeiro.
  video.addEventListener('pointerup', event => {
    if (!pequeno() || !video.paused || event.offsetY > video.clientHeight - 80) return;
    setTimeout(() => { if (video.paused) video.play().catch(() => {}); }, 300);
  });
  video.addEventListener('play', () => {
    if (pequeno() && !document.fullscreenElement) video.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && pequeno()) video.pause(); });
})();

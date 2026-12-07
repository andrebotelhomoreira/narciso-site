
  (() => {
    'use strict';
    const root = document.documentElement;
    root.classList.add('js');
    const themeButton = document.getElementById('themeButton');
    const menuButton = document.getElementById('menuButton');
    const mainNav = document.getElementById('mainNav');
    const category = document.getElementById('productCategory');
    // Tema: a escolha do visitante é preservada entre visitas quando permitido.
    let storedTheme = null;
    try { storedTheme = localStorage.getItem('narciso-theme'); } catch(e) {}
    const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    function applyTheme(theme) {
      root.dataset.theme = theme;
      const dark = theme === 'dark';
      if(themeButton) themeButton.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro');
      if(themeButton) themeButton.setAttribute('aria-pressed', String(dark));
    }
    applyTheme(storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : (systemDark ? 'dark' : 'light'));
    if(themeButton) themeButton.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {localStorage.setItem('narciso-theme', next);} catch(e) {}
    });
    // Navegação mobile com estado ARIA e fechamento por Esc.
    function closeMenu(){if(!mainNav || !menuButton)return;mainNav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menu');}
    if(menuButton && mainNav) menuButton.addEventListener('click', (event) => {
      const isOpen = mainNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded',String(isOpen));
      menuButton.setAttribute('aria-label',isOpen ? 'Fechar menu' : 'Abrir menu');
      // Aberto pelo teclado (Enter/Espaço geram clique com detail 0): os links vêm antes do botão no HTML,
      // então o foco vai para o primeiro link; Esc ou Tab para fora fecham e devolvem o fluxo normal.
      if(isOpen && event && event.detail === 0){const first = mainNav.querySelector('a');if(first) first.focus();}
    });
    if(mainNav) mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    // Foco que sai do menu aberto (Tab depois do botão ou do último link) fecha o menu: aberto, ele cobriria o
    // elemento focado logo abaixo do cabeçalho (WCAG 2.4.11).
    document.addEventListener('focusin', (event) => {
      if(!mainNav || !menuButton || !mainNav.classList.contains('open')) return;
      if(!mainNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if(event.key !== 'Escape') return;
      const wasOpen = mainNav && mainNav.classList.contains('open');
      const focusInside = mainNav && mainNav.contains(document.activeElement);
      closeMenu();
      if(wasOpen && focusInside && menuButton) menuButton.focus();
    });
    document.addEventListener('click', (event) => {if(mainNav && menuButton && !mainNav.contains(event.target) && !menuButton.contains(event.target))closeMenu();});
    // Páginas de categoria: foco de teclado (:focus-visible) parcialmente coberto pela barra fixa do celular é trazido
    // para cima dela; o navegador não rola quando o elemento já está parcialmente visível. Só age depois da rolagem do
    // próprio navegador, só se houver interseção com a barra e nunca em campos de texto com teclado virtual.
    const ctaBar = document.querySelector && document.querySelector('.cx-page .mobile-cta');
    // Navegação por teclado: layout completo (desliga o content-visibility das seções, como home.js faz antes de
    // âncoras), para a posição dos elementos não mudar depois que o foco chega neles.
    if (ctaBar) document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') document.documentElement.classList.add('hx-full');
    });
    if (ctaBar) document.addEventListener('focusin', (event) => {
      const el = event.target;
      if (!el || !el.getBoundingClientRect || ctaBar.contains(el)) return;
      const typing = el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),textarea,select');
      if (typing && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
      // Fora da tela: o próprio navegador rola até ele (respeitando o scroll-padding-bottom de categoria.css).
      const start = el.getBoundingClientRect();
      if (start.top >= window.innerHeight || start.bottom <= 0) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== el || !(el.matches && el.matches(':focus-visible')) || getComputedStyle(ctaBar).display === 'none') return;
        const box = el.getBoundingClientRect();
        const bar = ctaBar.getBoundingClientRect();
        if (box.bottom <= bar.top || box.top >= bar.bottom) return;
        window.scrollBy({top: Math.min(box.bottom - bar.top + 12, Math.max(box.top - 120, 0)), behavior: 'instant'});
      });
    });
    // Um toque numa categoria preenche automaticamente o orçamento.
    document.querySelectorAll('[data-category]').forEach(card => card.addEventListener('click', () => {
      const value=card.getAttribute('data-category');
      if(category && Array.from(category.options).some(option=>option.value===value)) category.value=value;
    }));
    const yearNode=document.getElementById('currentYear');if(yearNode)yearNode.textContent=new Date().getFullYear();
    const reveals = document.querySelectorAll('.reveal');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if('IntersectionObserver' in window && !reduceMotion) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
      }),{threshold:.06,rootMargin:'0px 0px 35px 0px'});
      reveals.forEach(el=>observer.observe(el));
    } else {reveals.forEach(el=>el.classList.add('visible'));}
  })();

(() => {
  "use strict";
  // Analytics: GA4 só na produção. Nunca envia nome, lista, medidas, telefone ou query string do visitante.
  // Etapas (lead_stage): click = clicou num link; interaction = começou a preencher; intent = montou o pedido
  // e o WhatsApp foi aberto. Venda ou mensagem recebida NÃO é medida aqui: só a loja pode confirmar.
  const track = (() => {
    const measurementId = 'G-QGH5GMDCHL';
    const isProduction = window.location.hostname === 'narcisomaterial.com.br';

    // ISOLAMENTO: toda a preparação do Analytics roda dentro de um try. Qualquer erro (navegador antigo, API ausente,
    // bloqueio) só deixa esta navegação sem medição; menu, formulários, calculadoras e WhatsApp continuam normais.
    let measuring = false;
    let pagePath = '/';
    let referrerHost = 'direct';
    let stillClean = () => false;
    // Desliga a medição até o fim desta navegação, inclusive os envios automáticos do próprio gtag.js
    // (window['ga-disable-<ID>'] é o desligamento oficial do Google Analytics).
    const stop = () => {
      measuring = false;
      try { window['ga-disable-' + measurementId] = true; } catch (e) { /* nada mais a fazer */ }
    };

    const prepare = () => {
      // PÁGINA 404: sem Analytics. O endereço digitado (que pode trazer nome, e-mail ou telefone) continua na barra do
      // navegador e ficaria visível para leituras próprias do gtag.js. A 404 funciona normalmente, só não é medida.
      if (document.documentElement.hasAttribute('data-404')) return false;
      // Fila do GA4: criada só aqui, dentro do bloco protegido (um gtag somente leitura, por exemplo, só desliga a medição).
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};

      // REFERÊNCIA DE ORIGEM (docs/politica-campanhas-ga4.md, seção 5). O endereço de quem indicou a visita nunca é
      // enviado: só uma categoria fixa. Para as origens das listas, o page_referrer é a origem fixa da categoria (o GA4
      // continua reconhecendo a origem nos relatórios). Sem referência = acesso direto (nada é enviado). Outro site =
      // "outro", sem page_referrer: o GA4 trata como acesso direto, e o evento próprio guarda referrer_host=outro.
      // Plataformas: o domínio ou um subdomínio dele (só a própria empresa cria subdomínios de google.com etc.).
      const referrerPolicy = {
        google: {origin: 'https://www.google.com/', domains: ['google.com', 'google.com.br']},
        bing: {origin: 'https://www.bing.com/', domains: ['bing.com']},
        facebook: {origin: 'https://www.facebook.com/', domains: ['facebook.com', 'fb.com', 'fb.me']},
        instagram: {origin: 'https://www.instagram.com/', domains: ['instagram.com']},
        whatsapp: {origin: 'https://web.whatsapp.com/', domains: ['whatsapp.com', 'wa.me']}
      };
      // Ferramentas de IA (GEO/AEO): só o hostname exato, conferido ANTES das plataformas acima
      // (gemini.google.com é o Gemini, não a busca do Google).
      const aiPolicy = {
        chatgpt: {origin: 'https://chatgpt.com/', hosts: ['chatgpt.com', 'chat.openai.com']},
        gemini: {origin: 'https://gemini.google.com/', hosts: ['gemini.google.com']},
        perplexity: {origin: 'https://www.perplexity.ai/', hosts: ['perplexity.ai', 'www.perplexity.ai']},
        claude: {origin: 'https://claude.ai/', hosts: ['claude.ai']},
        copilot: {origin: 'https://copilot.microsoft.com/', hosts: ['copilot.microsoft.com']}
      };
      // Aplicativos Android (referência android-app://<pacote>): só o pacote exato.
      const appPolicy = {'com.google.android.googlequicksearchbox': 'google'};
      const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
      let referrerOrigin;
      try {
        if (document.referrer) {
          const ref = new URL(document.referrer);
          const refHost = ref.hostname.toLowerCase();
          const web = ref.protocol === 'https:' || ref.protocol === 'http:';
          if (web && ref.origin === window.location.origin) {
            referrerHost = 'interno';
            referrerOrigin = window.location.origin + '/';
          } else {
            referrerHost = 'outro';
            let name = '';
            if (web) {
              name = Object.keys(aiPolicy).find(n => aiPolicy[n].hosts.indexOf(refHost) !== -1) ||
                Object.keys(referrerPolicy).find(n => referrerPolicy[n].domains.some(d => refHost === d || refHost.endsWith('.' + d))) || '';
            } else if (ref.protocol === 'android-app:' && own(appPolicy, refHost)) {
              name = appPolicy[refHost];
            }
            if (name) {
              referrerHost = name;
              referrerOrigin = (own(aiPolicy, name) ? aiPolicy : referrerPolicy)[name].origin;
            }
          }
        }
      } catch (e) { referrerHost = 'outro'; referrerOrigin = undefined; }

      // POLÍTICA DE PARÂMETROS DE CAMPANHA (fonte única; documentação em docs/politica-campanhas-ga4.md).
      // Nada é detectado ou adivinhado: só passa o que está nas listas abaixo, e o resto é descartado sem substituto.
      //  - utm_*: valor exato de uma lista fechada (sem diferença de maiúsculas; sai o valor da lista). Os utm só valem
      //    em conjunto: sem utm_source E utm_medium aceitos, todos os utm_* são descartados. Listas vazias = parâmetro
      //    sempre descartado. Campanha nova: acrescentar o código aqui, no teste e no documento ANTES de divulgar o link.
      //  - utm_campaign: além da lista, só vale com a origem e a mídia para as quais foi aprovada (campaignPairs).
      //  - IDs de clique publicitários (gclid, gbraid, wbraid, dclid, fbclid, msclkid, srsltid, _gl e equivalentes):
      //    TODOS descartados (decisão do dono, opção A). Nenhum formato prova que o valor não traz nome ou telefone.
      //    Para habilitar um, quando a plataforma estiver em uso, siga a seção 3 do documento (clickIds abaixo).
      // Qualquer outro parâmetro (nome, e-mail, telefone, busca, texto) é descartado do page_location E do endereço da
      // página, antes de o gtag.js carregar.
      // FALHA SEGURA: o GA4 só é iniciado se o endereço e a referência ficaram exatamente no formato limpo.
      const campaignPolicy = {
        utm_source: ['google', 'bing', 'facebook', 'instagram', 'fb', 'ig', 'msg', 'an', 'meta', 'whatsapp', 'youtube'],
        utm_medium: ['organic', 'cpc', 'paid', 'paid_social', 'social', 'referral', 'display', 'video', 'email'],
        utm_campaign: ['google_business_profile'],
        utm_content: [],
        utm_term: [],
        utm_id: []
      };
      // Campanha aprovada → origem/mídia exigidas. Toda campanha da lista precisa estar aqui.
      const campaignPairs = {google_business_profile: 'google/organic'};
      // IDs de clique habilitados: nenhum. Habilitar = acrescentar a chave aqui (ex.: gclid: true), no teste e no documento.
      const clickIds = {};
      const pick = (list, val) => {
        const v = String(val).trim().toLowerCase();
        for (let i = 0; i < list.length; i++) if (list[i] === v) return list[i];
        return null;
      };
      // Um ID habilitado ainda precisa ter cara de token: só letras, números e _ - . ~, entre 8 e 600 caracteres.
      // Isso barra espaço, @ e %; NÃO prova ausência de dado pessoal: habilitar um ID é uma decisão consciente.
      const tokenOk = val => {
        if (val.length < 8 || val.length > 600) return false;
        for (const ch of val) {
          const ok = (ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || '_-.~'.indexOf(ch) !== -1;
          if (!ok) return false;
        }
        return true;
      };
      const campaignParams = () => {
        const out = [];
        const query = new URLSearchParams(window.location.search);
        const source = query.has('utm_source') ? pick(campaignPolicy.utm_source, query.get('utm_source')) : null;
        const medium = query.has('utm_medium') ? pick(campaignPolicy.utm_medium, query.get('utm_medium')) : null;
        const seen = Object.create(null);
        query.forEach((val, key) => {
          if (seen[key]) return; seen[key] = true;
          if (own(campaignPolicy, key)) {
            let v = source && medium ? pick(campaignPolicy[key], val) : null;
            if (v && key === 'utm_campaign' && !(own(campaignPairs, v) && campaignPairs[v] === source + '/' + medium)) v = null;
            if (v) out.push([key, v]);
          } else if (clickIds[key] === true && own(clickIds, key) && tokenOk(val)) out.push([key, val]);
        });
        return out;
      };
      // Caminho: só rotas no formato do site. Um caminho fora do formato (que poderia trazer dado pessoal) continuaria
      // na barra do navegador, visível à tag: nesse caso, sem medição. O caminho também não pode mudar depois (abaixo).
      const initialPath = window.location.pathname;
      if (!/^\/[a-z0-9/-]*(index\.html)?$/.test(initialPath)) return false;
      pagePath = initialPath;
      const allowedParams = campaignParams();
      const pageLocation = () => {
        const url = new URL(pagePath, window.location.origin);
        allowedParams.forEach(([key, val]) => url.searchParams.set(key, val));
        return url.href;
      };
      // Endereço da página: fica só com os parâmetros aceitos. O caminho não muda. O # só fica se apontar para um
      // elemento que existe nesta página (âncora do próprio site); qualquer outro fragmento é retirado.
      // Devolve true só se, depois da limpeza, o endereço estiver exatamente no formato limpo.
      const cleanAddress = () => {
        try {
          const loc = window.location;
          if (loc.pathname !== initialPath) return false; // caminho alterado depois da carga: não há como limpar
          const clean = new URLSearchParams();
          allowedParams.forEach(([key, val]) => clean.set(key, val));
          const query = clean.toString() ? '?' + clean.toString() : '';
          let hash = '';
          if (loc.hash.length > 1) {
            let id = '';
            try { id = decodeURIComponent(loc.hash.slice(1)); } catch (e) { id = ''; }
            if (id && document.getElementById(id)) hash = loc.hash;
          }
          if (loc.search !== query || loc.hash !== hash) {
            if (!window.history || typeof window.history.replaceState !== 'function') return false;
            window.history.replaceState(window.history.state, '', loc.pathname + query + hash);
          }
          return loc.search === query && loc.hash === hash;
        } catch (e) { return false; }
      };
      // A referência também: o gtag.js lê document.referrer por conta própria (mesmo com page_referrer vazio), então
      // a página passa a expor só o valor controlado acima. Se isso não puder ser garantido, não há medição.
      const safeReferrer = referrerOrigin || '';
      let referrerLocked = false;
      const cleanReferrer = () => {
        try {
          // Travada sempre na primeira vez, mesmo quando o valor já é o seguro (vazio ou origem fixa): não configurável,
          // nenhum outro script consegue trocá-la depois (a tentativa falha). Se outro código já a travou, sem medição.
          if (!referrerLocked) {
            Object.defineProperty(document, 'referrer', {configurable: false, get: () => safeReferrer});
            referrerLocked = true;
          }
          return document.referrer === safeReferrer;
        } catch (e) { return false; }
      };
      if (!(cleanAddress() && cleanReferrer())) return false;

      // ALTERAÇÕES POSTERIORES DO ENDEREÇO (fragmento digitado, voltar/avançar, página restaurada do cache): a mesma
      // limpeza roda de novo e também antes de cada evento. Se não se confirmar, a medição para nesta navegação.
      stillClean = () => cleanAddress() && cleanReferrer();
      const recheck = () => { if (measuring && !stillClean()) stop(); };
      ['hashchange', 'popstate', 'pageshow'].forEach(type => window.addEventListener(type, recheck));

      if (!window.__narcisoGaInitialized) {
        window.__narcisoGaInitialized = true;
        window.gtag('js', new Date());
        window.gtag('config', measurementId, {send_page_view: true, page_location: pageLocation(), page_referrer: referrerOrigin});
        if (isProduction) {
          const tag = document.createElement('script');
          tag.async = true;
          tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
          document.head.appendChild(tag);
        }
      }
      return true;
    };
    try { measuring = prepare() === true; } catch (e) { measuring = false; }
    if (!measuring) stop();

    return (name, extra = {}) => {
      if (!measuring) return; // navegação sem medição (falha segura)
      if (!stillClean()) { stop(); return; }
      try {
        window.gtag('event', name, {
          page_path: pagePath,
          page_title: document.title,
          referrer_host: referrerHost,
          interaction_source: 'website',
          transport_type: 'beacon',
          ...extra
        });
      } catch (e) { /* medir nunca pode impedir o pedido de orçamento */ }
    };
  })();

  // Origem do pedido de orçamento (fase 3). Os valores vêm de atributos escritos no HTML do site, nunca do visitante,
  // e só saem se estiverem nas listas fechadas abaixo: categoria da página (data-page-category no <body>), posição do
  // botão (data-cta no próprio link ou num elemento que o contém) e item fixo do cartão (data-cta-item).
  // Valor fora da lista é descartado. Nova categoria ou novo item: acrescentar aqui e no teste.
  // Clique no WhatsApp continua sendo só intenção (lead_stage), nunca venda confirmada.
  const pageCategories = ['construcao_alvenaria'];
  const ctaPlaces = ['topo', 'produto', 'secao', 'barra_mobile', 'formulario'];
  const ctaItems = ['cimento', 'areia', 'brita', 'blocos_tijolos', 'argamassas', 'outros_insumos', 'cimento_nassau', 'argamassa_aciii'];
  const allowed = (list, val) => typeof val === 'string' && list.indexOf(val) !== -1;
  const ctaOrigin = el => {
    const out = {};
    const category = document.body && document.body.dataset ? document.body.dataset.pageCategory : '';
    if (allowed(pageCategories, category)) out.page_category = category;
    const box = el && el.closest ? el.closest('[data-cta]') : null;
    const place = box && box.dataset ? box.dataset.cta : '';
    if (allowed(ctaPlaces, place)) {
      out.cta_location = place;
      if (allowed(ctaItems, box.dataset.ctaItem)) out.cta_item = box.dataset.ctaItem;
    }
    return out;
  };

  // Cliques em WhatsApp, telefone, e-mail e rotas. Só medição: o link sempre segue o comportamento nativo.
  const onLinkActivate = event => {
    const link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    let target;
    try { target = new URL(link.href, window.location.href); } catch (e) { return; }
    // Navegação entre conteúdos (home): o tipo vem de uma lista fixa (data-track) e o item_id é o destino do próprio
    // link, uma rota do site ou uma âncora desta página. Nunca leva texto digitado nem parâmetros da URL.
    const kind = (link.dataset || {}).track;
    if (/^(category|stage|calculator|guide|offer|search_result)$/.test(kind || '') && target.origin === window.location.origin) {
      const samePage = target.pathname === window.location.pathname && target.hash;
      const item = samePage ? target.hash.slice(1) : target.pathname;
      // Só rotas editoriais conhecidas e âncoras fixas da home; qualquer outro destino não gera evento.
      const route = /^\/(materiais|calculadoras|blog|ofertas)\/([a-z0-9-]{1,80}\/)?$|^\/(churrasqueiras-vila-velha|material-construcao-vale-encantado|material-de-construcao-perto-de-mim)\/$/;
      const anchor = /^(produtos|etapas|orcamento|calculadoras|ofertas|guias|sobre|materiais-vila-velha|duvidas|contato)$/;
      if (samePage ? anchor.test(item) : route.test(item)) track('select_content', {content_type: kind, item_id: item});
    }
    const host = target.hostname.toLowerCase();
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com') {
      // Só o domínio e valores fixos: o texto do pedido (?text=) nunca entra no evento. O link segue nativo.
      track('whatsapp_click', {link_host: host, lead_stage: 'click', ...ctaOrigin(link)});
    } else if (target.protocol === 'tel:' || target.protocol === 'mailto:') {
      track('contact_click', {contact_type: target.protocol.slice(0, -1)});
    } else if (host === 'maps.google.com' || (host.endsWith('.google.com') && target.pathname.startsWith('/maps')) || host === 'maps.app.goo.gl' || host === 'waze.com' || host.endsWith('.waze.com')) {
      track('click_directions', {link_host: host});
    }
  };
  document.addEventListener('click', onLinkActivate, true);
  // Botão do meio (abre em nova aba sem disparar click): mesmo evento, mesma regra.
  document.addEventListener('auxclick', event => { if (event.button === 1) onLinkActivate(event); }, true);

  // Formulários de orçamento: uma única implementação para as cinco páginas.
  // Sem JavaScript, o próprio HTML abre o WhatsApp da loja (action) levando só a lista (name="text").
  // Os demais campos não têm "name" de propósito: assim nunca vão parar na URL do site.
  (() => {
    const value = id => document.getElementById(id).value.trim();
    const forms = {
      quoteForm: {
        category: 'productCategory',
        categories: ['Materiais para construção em geral', 'Materiais básicos e alvenaria', 'Ferramentas', 'Pisos e revestimentos', 'Hidráulica', 'Tintas e pintura', 'Elétrica e cabos'],
        message: () => [
          'Olá! Gostaria de solicitar um orçamento na Narciso Material de Construção.',
          value('personName') && 'Meu nome: ' + value('personName'),
          'Categoria: ' + value('productCategory'),
          value('itemsList') && 'Materiais que procuro:\n' + value('itemsList'),
          'Podem me informar valores e disponibilidade?'
        ]
      },
      'pt-quote-form': {
        category: 'pt-item',
        categories: ['Tinta emborrachada Carfort 18L', 'Tintas para paredes internas', 'Tintas para fachadas', 'Acessórios de pintura', 'Outros materiais para pintura'],
        message: () => [
          'Olá! Vim pela página de tintas da Narciso em Vila Velha e gostaria de consultar um orçamento.',
          'Produto: ' + value('pt-item'),
          value('pt-area') && 'Área aproximada: ' + value('pt-area') + ' m²',
          value('pt-comment') && 'Detalhes: ' + value('pt-comment'),
          'Podem confirmar preço, opções e disponibilidade?'
        ]
      },
      hydQuoteForm: {
        category: 'hydProduct',
        categories: ['Caixa de gordura Fortlev', 'Tubos e conexões', 'Acessórios hidráulicos', 'Outros materiais para instalação'],
        valid: () => {
          if (value('hydItems').length >= 3) return true;
          document.getElementById('hydItems').focus();
          return false;
        },
        message: () => [
          'Olá! Vim pela página de materiais hidráulicos da Narciso em Vila Velha e gostaria de um orçamento.',
          'Categoria: ' + value('hydProduct'),
          value('hydSpecs') && 'Medidas/especificações: ' + value('hydSpecs'),
          'Lista: ' + value('hydItems'),
          'Podem confirmar preço e disponibilidade?'
        ]
      },
      'alv-quote-form': {
        category: 'alv-material',
        categories: ['Lista completa da obra', 'Cimento', 'Areia', 'Brita', 'Blocos e tijolos', 'Argamassas'],
        valid: () => {
          const items = document.getElementById('alv-items');
          const ok = value('alv-items').length >= 3;
          document.getElementById('alv-form-error').hidden = ok;
          if (ok) items.removeAttribute('aria-invalid');
          else { items.setAttribute('aria-invalid', 'true'); items.focus(); }
          return ok;
        },
        message: () => [
          'Olá! Vim pela página de cimento, areia, brita e alvenaria da Narciso em Vila Velha e gostaria de um orçamento.',
          'Material principal: ' + value('alv-material'),
          'Etapa da obra: ' + value('alv-stage'),
          'Lista: ' + value('alv-items'),
          value('alv-district') && 'Bairro da obra: ' + value('alv-district'),
          'Podem confirmar preço e disponibilidade?'
        ]
      },
      've-quote-form': {
        category: 've-type',
        categories: ['Materiais para obra ou reforma', 'Ferramentas', 'Pisos e revestimentos', 'Hidráulica', 'Tintas e pintura', 'Materiais elétricos'],
        valid: () => {
          const items = document.getElementById('ve-items');
          const ok = Boolean(value('ve-items'));
          document.getElementById('ve-form-error').hidden = ok;
          if (ok) items.removeAttribute('aria-invalid');
          else { items.setAttribute('aria-invalid', 'true'); items.focus(); }
          return ok;
        },
        message: () => [
          'Olá! Vim pela página de material de construção no Vale Encantado da Narciso.',
          'Gostaria de consultar um orçamento para minha obra/reforma.',
          value('ve-name') && 'Meu nome: ' + value('ve-name'),
          'Categoria: ' + value('ve-type'),
          'Materiais:\n' + value('ve-items'),
          'Podem confirmar preço, disponibilidade e se meu bairro está na área de entrega sem frete?'
        ]
      }
    };

    Object.entries(forms).forEach(([id, config]) => {
      const form = document.getElementById(id);
      if (!form) return;
      let started = false;
      let opening = false;
      if (id === 've-quote-form' || id === 'alv-quote-form') form.noValidate = true; // usam a mensagem de erro própria da página
      form.addEventListener('input', () => {
        if (started) return;
        started = true;
        track('quote_form_start', {form_id: id, lead_stage: 'interaction', ...ctaOrigin(form)});
      });
      form.addEventListener('submit', event => {
        if (event.defaultPrevented) return; // página antiga em cache, com o script próprio dela
        if (opening || (config.valid && !config.valid())) { event.preventDefault(); return; }
        // A mensagem é montada antes de cancelar o envio nativo: se algo falhar, o HTML ainda abre o WhatsApp.
        const url = 'https://wa.me/5527999259494?text=' + encodeURIComponent(config.message().filter(Boolean).join('\n\n'));
        event.preventDefault();
        // Duplo toque não gera dois eventos nem duas navegações.
        opening = true;
        setTimeout(() => { opening = false; }, 3000);
        // quote_category vem da lista fechada do formulário, nunca de texto digitado; fora da lista vira "outro".
        const chosen = document.getElementById(config.category).value;
        track('quote_request', {form_id: id, quote_category: allowed(config.categories, chosen) ? chosen : 'outro', lead_stage: 'intent', ...ctaOrigin(form)});
        // Abre a conversa na aba atual; evita bloqueio de pop-up ou abas duplicadas.
        window.location.assign(url);
      });
    });

    [['ve-items', 've-form-error', 1], ['alv-items', 'alv-form-error', 3]].forEach(([field, error, min]) => {
      const items = document.getElementById(field);
      if (items) items.addEventListener('input', () => {
        if (items.value.trim().length < min) return;
        items.removeAttribute('aria-invalid');
        document.getElementById(error).hidden = true;
      });
    });
  })();
})();

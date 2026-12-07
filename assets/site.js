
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
    if(menuButton && mainNav) menuButton.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded',String(isOpen));
      menuButton.setAttribute('aria-label',isOpen ? 'Fechar menu' : 'Abrir menu');
    });
    if(mainNav) mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {if(event.key === 'Escape') closeMenu();});
    document.addEventListener('click', (event) => {if(mainNav && menuButton && !mainNav.contains(event.target) && !menuButton.contains(event.target))closeMenu();});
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
      // Origem aceita SOZINHA (decisão do dono, 07/12/2026): o ChatGPT acrescenta utm_source=chatgpt.com aos links, sem
      // utm_medium. Só vale como único parâmetro de campanha, uma única vez; com qualquer outro utm_* da política, ou
      // repetido, todos os utm_* são descartados. Não entra em utm_source: nunca forma combinação com mídia ou campanha.
      const sourceOnly = ['chatgpt.com'];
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
        // Chave da política repetida (ex.: dois utm_source): todos os utm_* descartados, sem "a primeira vale".
        const repeated = Object.keys(campaignPolicy).some(k => query.getAll(k).length > 1);
        const source = !repeated && query.has('utm_source') ? pick(campaignPolicy.utm_source, query.get('utm_source')) : null;
        const medium = !repeated && query.has('utm_medium') ? pick(campaignPolicy.utm_medium, query.get('utm_medium')) : null;
        // Origem sozinha: utm_source deve ser o ÚNICO parâmetro utm_* do endereço (inclusive não padrão, como utm_extra).
        const utmKeys = [];
        query.forEach((val, key) => { if (key.toLowerCase().indexOf('utm_') === 0) utmKeys.push(key); });
        const alone = !repeated && utmKeys.length === 1 && utmKeys[0] === 'utm_source' ? pick(sourceOnly, query.get('utm_source')) : null;
        const seen = Object.create(null);
        query.forEach((val, key) => {
          if (seen[key]) return; seen[key] = true;
          if (own(campaignPolicy, key)) {
            if (alone) { if (key === 'utm_source') out.push([key, alone]); return; }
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

  // Cliques em WhatsApp, telefone, e-mail e rotas.
  document.addEventListener('click', event => {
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
      track('whatsapp_click', {link_host: host, lead_stage: 'click'});
    } else if (target.protocol === 'tel:' || target.protocol === 'mailto:') {
      track('contact_click', {contact_type: target.protocol.slice(0, -1)});
    } else if (host === 'maps.google.com' || (host.endsWith('.google.com') && target.pathname.startsWith('/maps')) || host === 'maps.app.goo.gl' || host === 'waze.com' || host.endsWith('.waze.com')) {
      track('click_directions', {link_host: host});
    }
  }, true);

  // Formulários de orçamento: uma única implementação para as quatro páginas.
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
      if (id === 've-quote-form') form.noValidate = true; // usa a mensagem de erro própria da página
      form.addEventListener('input', () => {
        if (started) return;
        started = true;
        track('quote_form_start', {form_id: id, lead_stage: 'interaction'});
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
        track('quote_request', {form_id: id, quote_category: config.categories.indexOf(chosen) !== -1 ? chosen : 'outro', lead_stage: 'intent'});
        // Abre a conversa na aba atual; evita bloqueio de pop-up ou abas duplicadas.
        window.location.assign(url);
      });
    });

    const veItems = document.getElementById('ve-items');
    if (veItems) veItems.addEventListener('input', () => {
      if (!veItems.value.trim()) return;
      veItems.removeAttribute('aria-invalid');
      document.getElementById('ve-form-error').hidden = true;
    });
  })();
})();

# Fase 3: categoria piloto (Construção e alvenaria)

**Página:** `/materiais/construcao-alvenaria/`
**Branch:** `fase-3-categorias`
**Status:** Draft PR, ainda não publicada em produção.

O diagnóstico e a escolha do piloto estão em [fase-3-diagnostico.md](fase-3-diagnostico.md). A especificação da central de ofertas está em [fase-3-central-ofertas.md](fase-3-central-ofertas.md).

## 1. O que mudou na página

A página segue a mesma ordem de leitura da home: escolher, calcular, cotar.

1. **Cabeçalho da home.** Inclui:
   - a busca (`componentes.js`, antigo `home.js`, com o mesmo comportamento);
   - o menu atualizado;
   - a faixa de categorias, com "Cimento e alvenaria" marcada como página atual (`aria-current`).
2. **Hero comercial.** Mantém o mesmo H1 e o mesmo parágrafo. Tem:
   - o CTA "Pedir orçamento", com a mesma mensagem de WhatsApp de antes;
   - o link "Calcular quantidades";
   - atalhos para cada material;
   - endereço e rota.
   - A imagem é a mesma de antes, com a legenda "Imagem divulgada pela Narciso".
3. **Faixa de confiança.** Só contém fatos já publicados no site: loja física, orçamento pelo WhatsApp, calculadoras e mix da categoria. **Não fala de entrega.**
4. **Subcategorias.** São 6 cartões: cimento, areia, brita, blocos e tijolos, argamassas e outros insumos.
   - Mantêm o texto original.
   - Cada um traz "Informe no pedido", o botão de cotação e, quando existe, a calculadora correspondente.
5. **Vitrine "Produtos já divulgados pela loja".** Tem só dois itens, ambos já publicados pela loja e sem preço:
   - cimento Nassau 50 kg, da imagem desta página e da campanha de 27/11/2026;
   - argamassa ACIII 20 kg, da campanha de 27/11/2026, sem marca, porque o anúncio não informou.
   - A seção avisa que a vitrine não é estoque em tempo real.
6. **"Qual material para cada etapa?"** Quatro etapas ligadas às calculadoras e aos guias:
   - fundação;
   - paredes;
   - contrapiso;
   - assentamento de pisos.
   - A nota de segurança técnica original fica logo abaixo.
7. **Calculadoras:** tijolos, concreto e argamassa.
8. **"Antes de cotar":** os 3 blocos originais, incluindo a frase de entrega original, sem alteração.
9. **Orçamento contextual.** Contém:
   - o título e o texto originais;
   - o botão direto de WhatsApp original;
   - o formulário `alv-quote-form` com material principal, etapa, lista e bairro (opcional).
   - O formulário monta a mensagem e abre o WhatsApp. Nada é salvo no site.
10. **FAQ.** As 4 perguntas originais e 3 novas, todas sobre fatos já publicados:
    - a marca Nassau, que aparece na imagem e na campanha;
    - a calculadora de tijolos;
    - a calculadora de concreto, que dá o volume e não o número de sacos.
11. **Guias, ofertas e outras categorias.** Mantêm os textos originais, mais links para:
    - o guia do cimento;
    - a lista de materiais;
    - a organização da lista.
12. **Rodapé da home** e **barra fixa no celular**, com "Calcular" e "Orçamento de alvenaria".
    - O link do rodapé para o guia do cimento diz só "Onde comprar cimento em Vila Velha". A frase de frete aparece uma única vez na página, no texto original.
    - Teclado: um elemento parcialmente coberto pela barra é trazido para cima dela, e o primeiro Tab ativa o layout completo. Verificado em navegador (360 e 390 px, 160 Tabs, nenhum elemento coberto depois da rolagem). **Limites:** em aparelho de toque com teclado físico, campos de texto ficam por conta da rolagem nativa (o ajuste não age neles para não brigar com o teclado virtual), e telas muito baixas não foram testadas. Também não foi testado em aparelho real.

**Preservado e verificado por `scripts/test-categoria-piloto.mjs`:**
- URL, title, description, robots, canonical, H1, Open Graph e Twitter;
- os nós JSON-LD `CollectionPage` e `BreadcrumbList`, estruturalmente idênticos (o teste compara os objetos já interpretados);
- os 18 títulos e os 34 destinos de links internos;
- os 5 links de WhatsApp;
- 22 blocos de texto anteriores.

**Acrescentado em dados estruturados:** só o `FAQPage`, com o mesmo texto das perguntas visíveis. Não há `Product`, `Offer`, `Review` nem `AggregateRating`.

**Removido:**
- o desenho decorativo `construction-art`, que tinha `aria-hidden`;
- o arquivo `assets/construcao-alvenaria.css`, que não tem mais uso.

O cabeçalho e o rodapé antigos foram trocados pelos da home. Todos os destinos antigos continuam presentes.

## 2. Componentes reutilizáveis

**Divisão dos arquivos:**

| Arquivo | Carregado por | Responsabilidade |
|---|---|---|
| `site.css` / `site.js` | Todas as páginas | Base do site, menu, tema, formulários e medição |
| `componentes.css` | Home e categoria (`body.hx-page`) | Sistema `hx-` compartilhado: tokens, cabeçalho com busca, faixa de categorias, hero, confiança, seções, calculadoras, guias, ofertas, rodapé, foco, impressão e `content-visibility` |
| `componentes.js` | Home e categoria | Busca do cabeçalho e âncoras (ativa o layout completo antes do salto) |
| `home.css` | Só a home (`body.home`) | Vitrine de categorias com fotos, fechamento das etapas e o foco próprio dos links da home |
| `categoria.css` | Só as categorias (`body.cx-page`) | Componentes `cx-` abaixo |

- A categoria **não carrega mais `home.css` nem `home.js`**. O antigo `home.js` virou `componentes.js` (renomeado, sem mudança de comportamento).
- As regras comuns saíram de `home.css` e da cópia que existia em `categoria.css` para `componentes.css`, presas a `.hx-page`. Não há mais regra duplicada entre home e categoria.
- **Verificação:** os estilos computados de todos os elementos da home e da categoria são idênticos antes e depois da divisão.
  - Larguras de 360, 390, 768, 1024, 1200, 1300 e 1440 px.
  - Temas claro e escuro, incluindo o estado de foco forçado.
  - Resultado: 0 diferenças.

**Ativação:** `<body class="cx-page hx-page" data-page-category="slug_da_categoria">`.
- Estilos `site.css`, `componentes.css` e `categoria.css`, nessa ordem.
- Scripts `site.js` e `componentes.js` com `defer`.

**De `componentes.css`:**

| Componente | Uso |
|---|---|
| `hx-search` (busca) | Exige os ids `siteSearch`, `searchInput`, `searchPanel`, `searchResults` e `searchStatus` (lidos por `componentes.js`; `searchSummary` é opcional). Sem resultado, a busca sugere `#orcamento`. Toda categoria precisa ter essa âncora |
| `hx-catbar` | Faixa de categorias. Marcar a atual com `aria-current="page"` |
| `hx-hero` | Hero |
| `hx-trust` | Faixa de confiança |
| `hx-head` | Cabeçalho de seção |
| `hx-steps` | Etapas |
| `hx-tools` / `hx-calcs` | Calculadoras |
| `hx-guide-list` | Guias |
| `hx-offers` | Bloco de ofertas |
| `hx-footer` | Rodapé |

**Novos em `categoria.css`, com prefixo `cx-`:**

| Componente | Uso |
|---|---|
| `cx-subcats` / `cx-subcat` | Cartões de subcategoria: ícone, título, texto, `cx-need` ("Informe no pedido") e ações |
| `cx-quote-link` / `cx-calc-link` | Ação de cotação (WhatsApp) e de cálculo dentro do cartão, com alvo de 44 px |
| `cx-showcase` / `cx-product` | Vitrine de produtos **já divulgados**. Sem preço |
| `cx-stages` + `cx-safety` | Etapas da obra e nota técnica |
| `cx-tips` | Passos numerados ("Antes de cotar") |
| `cx-quote` / `cx-quote-direct` / `cx-field-hint` / `cx-field-error` | Orçamento contextual (base: `.quote` / `.quote-form` de `site.css`). Bordas dos campos com 3,9:1 e mensagem de erro associada ao campo (`aria-describedby`, `aria-invalid`) |
| `cx-crosslinks` / `cx-related` | Outras categorias, com `hx-chip` |

**Contrato com os scripts**, verificado por `test-categoria-piloto.mjs`:
- ids exigidos: `siteSearch`, `searchInput`, `searchPanel`, `searchResults`, `searchStatus` (`componentes.js`); `menuButton`, `mainNav`, `themeButton`, `currentYear` (`site.js`);
- âncoras `#conteudo`, `#orcamento` e `#calcular`;
- `site.js` e `componentes.js` carregados com `defer`;
- estilos exatamente `site.css`, `componentes.css` e `categoria.css`, sem `home.css` nem `home.js`.

Se um id da busca mudar, as sugestões param e o envio cai em `/materiais/`, perdendo o termo digitado. Por isso o teste falha antes de publicar.

**Renderização sob demanda:** as seções abaixo da dobra usam `content-visibility:auto` (reserva de 900 px por bloco), como na home. O layout completo (classe `hx-full`) é ativado por:
- um script de uma linha no `<head>`, quando o endereço tem `#`;
- `componentes.js`, antes de cliques em âncoras;
- `site.js`, no primeiro Tab (só nas páginas `.cx-page`).

Na impressão, todas as seções aparecem, mas as respostas do FAQ fechadas continuam recolhidas. Mudança de `#` sem clique (por exemplo, voltar no histórico) não ativa o layout completo. As animações de entrada continuam exclusivas da home.

**Manutenção:** uma mudança em `componentes.css` vale para a home e para as categorias ao mesmo tempo. Exclusivos da home ficam em `home.css`, e exclusivos das categorias em `categoria.css`.

**Próximas categorias:** copiar a estrutura do piloto e trocar:
- `data-page-category`;
- o item marcado na faixa;
- subcategorias, calculadoras e guias pertinentes;
- o formulário (id e mensagem próprios em `site.js`).

Só depois de aprovação, categoria a categoria.

## 3. Medição (GA4)

**Eventos existentes preservados:**
- `whatsapp_click`;
- `quote_form_start`;
- `quote_request`;
- `select_content` (agora também com as calculadoras e os guias da categoria);
- `contact_click` / `click_directions`.

**Parâmetros novos.** `page_category` vai em todo `whatsapp_click`, `quote_form_start` e `quote_request` de uma página com `data-page-category` (hoje só o piloto). `cta_location` e `cta_item` vão só quando o botão está dentro de um bloco com `data-cta`:

| Parâmetro | Origem | Valores |
|---|---|---|
| `page_category` | `<body data-page-category>` | `construcao_alvenaria` |
| `cta_location` | `data-cta` no bloco do botão | `topo`, `produto`, `secao`, `barra_mobile`, `formulario` |
| `cta_item` | `data-cta-item` | `cimento`, `areia`, `brita`, `blocos_tijolos`, `argamassas`, `outros_insumos`, `cimento_nassau`, `argamassa_aciii` |

- Os valores vêm do HTML do site e passam por **listas fechadas** em `site.js` (`pageCategories`, `ctaPlaces`, `ctaItems`). Qualquer outro valor é descartado, mesmo com formato válido. Uma nova categoria ou um novo item precisa ser acrescentado à lista e ao teste.
- `quote_category` (todos os 5 formulários) também passa por uma lista fechada por formulário, igual às opções do `<select>`. O teste confere que lista e HTML são iguais. Um valor fora da lista vira `outro`.
- **Os campos do formulário nunca vão para o GA4:** texto digitado, lista, bairro, telefone e conteúdo da mensagem. Isso é verificado em `test-orcamento.mjs` e no teste de navegador.
- **Privacidade:** a regra completa está em [politica-campanhas-ga4.md](politica-campanhas-ga4.md), com valores, impactos na atribuição e configurações obrigatórias do painel. Em resumo:
  - campanhas só com valores autorizados, incluindo a URL exata do Perfil da Empresa no Google (`google_business_profile`, só com `google`/`organic`);
  - IDs de clique publicitários descartados;
  - referência só por categoria, incluindo ChatGPT, Gemini, Perplexity, Claude e Copilot por hostname exato;
  - GA4 iniciado só depois da limpeza confirmada do endereço e da referência (falha segura), com a preparação isolada do resto do site;
  - endereço limpo de novo a cada mudança (fragmento, voltar/avançar, cache) e antes de cada evento;
  - página 404 sem GA4.
- `referrer_host`, parâmetro já existente, passa a levar a categoria (`google`, `bing`, `facebook`, `instagram`, `whatsapp`, `chatgpt`, `gemini`, `perplexity`, `claude`, `copilot`, `outro`, `interno`, `direct`) em vez do domínio.
- Clique no WhatsApp e envio do formulário são **intenção** (`lead_stage`), não venda nem orçamento recebido.
- As outras páginas continuam enviando exatamente os mesmos parâmetros de antes.

**Ação sua no GA4 (eu não faço):** para ver os novos parâmetros nos relatórios, registre em *Administrador → Definições personalizadas → Dimensões personalizadas*, escopo **evento**:
- `page_category`;
- `cta_location`;
- `cta_item`.

Sem o registro, os dados só aparecem no DebugView e nas explorações a partir do registro: o GA4 não preenche dados retroativos.

## 4. Testes

| Teste | O que cobre |
|---|---|
| `node scripts/test-categoria-piloto.mjs` | Preservação de SEO e conteúdo, `FAQPage` igual ao visível, links obrigatórios, `data-cta` na lista, cada WhatsApp com o próprio ancestral `data-cta`, rótulos ligados a campos existentes, mensagem de erro associada, ids exigidos pelos scripts, frase de frete exatamente uma vez, ausência de preço, avaliação, horário, estoque e condição comercial nova |
| `node scripts/test-orcamento.mjs` | 5 formulários: mensagens, campos vazios, mensagem de erro da alvenaria, duplicidade, origem do pedido, listas fechadas (`page_category`, `cta_item`, `quote_category`), sincronia das listas com o HTML e privacidade. Também:<br>- a política de campanha: casos aceitos e recusados, codificação e repetição;<br>- o descarte de todos os IDs de clique;<br>- as categorias de referência;<br>- a limpeza do endereço e do fragmento;<br>- a falha segura (sem History API, com erro ou sem efeito);<br>- a 404 sem GA4;<br>- a nova limpeza depois da carga (`hashchange`, `popstate`, `pageshow`, antes de cada evento) e o desligamento oficial;<br>- o isolamento (sem `URLSearchParams`: formulários funcionando, sem GA4);<br>- a campanha do Perfil da Empresa só com `google`/`organic`;<br>- as ferramentas de IA por hostname exato e os domínios parecidos;<br>- o verificador do painel sem falso `OK`;<br>- os links de WhatsApp nativos, com eventos sem texto;<br>- a igualdade entre o código e as tabelas de `politica-campanhas-ga4.md` |
| `node scripts/test-seo-regression.mjs` | 33 páginas, 412 verificações, com 5 aprovações "Fase 3" só para esta página |
| `test-home-busca`, `test-home-preservacao`, `test-guia-obra` | A home e as calculadoras não mudaram |
| `node scripts/verificar-ga4-painel.mjs` | Configuração **efetiva da tag** do GA4, lida de campos exatos do `gtag.js` público. Resultado `OK`, `PENDENTE` ou `INCONCLUSIVO`: formato, tag ou destino desconhecido nunca vira `OK`. Não envia eventos. A lógica é testada em `test-orcamento.mjs` com configurações fictícias |

**Navegador**, local, com GA e WhatsApp bloqueados:
- a 390 px, 13 dos 14 links de WhatsApp clicados por script: os 11 do conteúdo e da barra (com `data-cta`), mais o telefone da faixa superior (oculto nessa largura) e o ícone do rodapé, sem posição. Todos enviam `whatsapp_click` com `page_category`, e os 11 também com `cta_location` e, nos cartões, `cta_item` corretos;
- formulário vazio ou só com espaços bloqueado, com mensagem de erro associada, `aria-invalid` e foco na lista;
- formulário preenchido abre a mensagem certa, sem texto digitado nos eventos;
- busca: resultados e fallback;
- âncoras, barra fixa, foco visível e contraste acima de 4,5:1 nos componentes `cx-`, nos temas claro e escuro;
- fluxo categoria → tijolos, concreto e argamassa, com resultado;
- as 33 páginas carregadas com parâmetros e fragmento fictícios: nenhum erro de JavaScript, endereço limpo em todas e links de WhatsApp com a mensagem completa;
- WhatsApp aberto com a mensagem completa em nova aba e na mesma aba, e `href` completo na página (menu de contexto, cópia, arraste).

**Requisições reais do GA4** (07/12/2026, 13h30, depois da auditoria administrativa do painel).
- O `gtag.js` verdadeiro foi usado, com a configuração atual da propriedade.
- As requisições da página ao Google e as navegações da aba principal ao WhatsApp foram interceptadas e **canceladas antes de sair da máquina**, com o método da seção 12 de `politica-campanhas-ga4.md`.
- **Limites da captura:**
  - o download da biblioteca `gtag.js` e das fontes foi liberado, porque é o que permite testar a biblioteca real, e não leva dados da visita;
  - abas novas abertas por Ctrl+clique e pelo botão do meio (WhatsApp) não passam pela interceptação, mas só levam dados fictícios ao WhatsApp, nunca ao Google.
- Todos os dados são fictícios.

Visita de teste: `utm_*` não aprovados, `utm_source` repetido com nome, `gclid=Maria_Silva_27-90000-0000`, `msclkid`, `fbclid`, `nome`, `email`, `tel`, `q` e o fragmento `#nome=Joana%20Sentinela&tel=...`.

Na página foram feitos:
- busca, nome, bairro, e-mail, telefone e endereço digitados e enviados nos formulários;
- WhatsApp com clique, Ctrl+clique e botão do meio.

| Cenário | `dl` enviado | `dr` enviado | Eventos | Termos fictícios nas requisições |
|---|---|---|---|---|
| Categoria, referência Google com busca | `/materiais/construcao-alvenaria/?utm_source=google&utm_medium=organic` | `https://www.google.com/` | `page_view`, `whatsapp_click` ×3, `quote_form_start`, `quote_request` | nenhum |
| Categoria, ChatGPT com caminho e busca | igual | `https://chatgpt.com/` | `page_view`, `whatsapp_click` | nenhum |
| Categoria, subdomínio com nome e telefone | igual | nenhum | `page_view`, `whatsapp_click` | nenhum |
| Categoria, `#nome=...&tel=...` digitado depois da carga | igual. O fragmento saiu da barra, e a âncora `#orcamento` ficou | nenhum | `page_view`, `whatsapp_click` | nenhum |
| Home, URL exata do Perfil da Empresa | `/?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile` | `https://www.google.com/` | `page_view`, `quote_form_start`, `quote_request` | nenhum |
| 404 com e-mail e telefone no caminho | **nenhuma requisição ao Google**: `gtag.js` não carregado, fila vazia, desligamento oficial ativo | — | — | nenhum |
| Tintas, formulário de outra página | `/materiais/tintas/` | nenhum | `page_view`, `quote_form_start`, `quote_request` | nenhum |

Resultado das verificações:
- **Sem eventos automáticos de saída ou de formulário:** nenhum `click` de saída, `form_start` ou `form_submit` automático em nenhum cenário.
- **Sem dados do usuário:** nenhuma chave de dados fornecidos pelo usuário (`em`, `ec_mode` ou `user_data`), mesmo com e-mail, telefone e endereço fictícios enviados nos formulários.
  - As chaves presentes são as da biblioteca: `_eu`, `gcd`, `pscdl` e as demais de sessão e dispositivo.
- **Destinos:** `/g/collect` e o diagnóstico `googletagmanager.com/a`, os dois sem termos fictícios.
  - A biblioteca envia a dois endereços de coleta do Google (`google-analytics.com` e `google.com`), também em produção. A divisão varia: no PR e na produção, alguns eventos foram aos dois, e outros, como `whatsapp_click`, só ao primeiro. Todos foram interceptados.

**Comparação com o site em produção, mesma visita e mesma interceptação:** a página de categoria em produção é a antiga, então os cliques do roteiro não se aplicam a ela. Ainda assim, só com o carregamento, a produção hoje envia ao Google:
- o endereço com nome, telefone, IDs de clique e UTMs não aprovados (`dl` com `tel=27999990000`, `utm_term=Maria_Silva` etc.);
- a referência completa, como o subdomínio com o nome;
- na 404, o telefone digitado no caminho.

O PR elimina os três casos.

**`form_start` e `quote_form_start`:**
- Nenhum HTML do site, nem em produção, tem Google Tag Manager ou outra tag. O único destino configurado na tag é `G-QGH5GMDCHL`.
- O código do site não envia `form_start`. O `form_start` que aparece nos relatórios é o evento automático da medição otimizada, cujo desligamento no painel foi confirmado na auditoria administrativa de 07/12/2026.
  - Na madrugada anterior, ele ainda disparava nos testes.
  - Hoje, o emissor não existe mais na tag publicada.
  - Os registros são históricos.
- `quote_form_start` é o evento próprio do site: dispara na primeira digitação num dos 5 formulários, em produção e no PR. Isso foi conferido nas requisições interceptadas da home e da página de tintas.
  - A falta de registros recentes é compatível com pouca digitação nos formulários: a maioria dos pedidos usa os botões de WhatsApp.
  - Não há defeito na instrumentação.
  - Nenhuma conversão fictícia foi enviada.

## 5. Mudanças que valem para todas as páginas

`site.js` é compartilhado. Além do que é exclusivo das páginas `.cx-page`, mudam em todo o site:
- **Menu do celular:**
  - aberto pelo teclado, leva o foco ao primeiro link;
  - fecha quando o foco sai dele, porque aberto cobriria o elemento focado abaixo do cabeçalho (WCAG 2.4.11);
  - Esc devolve o foco ao botão.
- **`quote_category`:** sai da lista fechada de cada formulário. Um valor fora dela vira `outro`, e os 22 valores atuais continuam iguais.
- **Privacidade no GA4:** veja [politica-campanhas-ga4.md](politica-campanhas-ga4.md).
  - Só `utm_*` autorizados chegam ao `page_location`, e todos os IDs de clique publicitários são descartados.
  - A referência vira uma categoria fixa. A página também expõe só esse valor em `document.referrer`, porque o `gtag.js` lê esse campo por conta própria.
  - O endereço é limpo antes de o `gtag.js` carregar. O `#` só fica se for uma âncora existente.
  - Se a limpeza não puder ser confirmada, o GA4 não inicia naquela navegação, e o resto do site funciona normalmente.
  - A preparação do GA4 é isolada: um erro nela só desliga o Analytics. Formulários, calculadoras, menu e WhatsApp continuam funcionando.
  - Depois da carga, o endereço é limpo de novo a cada mudança e antes de cada evento. Se não der, a medição para, com o desligamento oficial do Google Analytics. Isso inclui um caminho alterado depois da carga.
  - Caminho fora do formato das rotas do site: sem GA4 naquela página.
  - A referência controlada fica travada: nenhum outro script consegue trocá-la depois.
  - **A página 404 deixa de ser medida**, porque o caminho digitado ficaria visível para a tag.
  - Ferramentas de IA viram categorias próprias. O Perfil da Empresa no Google mantém a campanha.
- **Links de WhatsApp:** nativos, como em produção, com a mensagem no `href`.
  - O site só mede o clique e nunca altera nem cancela a navegação.
  - O botão do meio do mouse agora também gera `whatsapp_click`. Antes não era medido.
- **Home:**
  - carrega `componentes.css` antes de `home.css` e `componentes.js` no lugar de `home.js`;
  - a página é visualmente idêntica (estilos computados iguais);
  - LCP dentro do ruído (seção 6).

## 6. Desempenho medido

**Método:**
- Chrome sem interface, com 4G lento emulado (562,5 ms de latência, 180 KB/s).
- CPU 4× mais lenta, salvo onde indicado.
- Produção e Deploy Preview em ordem intercalada, na mesma rede e no mesmo momento.
- Mediana de 7 a 9 cargas.
- GA, WhatsApp e o script de colaboração da Netlify bloqueados. Esse script só existe no preview.
- A home serve de controle: só a troca de arquivos de estilo a diferencia.
- Medido em 07/12/2026, versões `704ef5b` (primeira tabela) e `0964b05` (tabela final, com o `sizes` ajustado). São medições de laboratório, não dados de usuários reais.

| Página | Largura | Produção (LCP) | Preview (LCP) | Diferença | Transferido | CLS |
|---|---|---|---|---|---|---|
| Alvenaria | 390 px | 1968 ms (H1) | 2116 ms (H1) | +148 ms | 285 → 243 KB | 0 → 0 |
| Alvenaria | 1440 px, CPU 4× | 2256 ms (imagem) | 2520 ms (imagem) | +264 ms | 224 → 192 KB | 0 → 0 |
| Alvenaria | 1440 px, CPU normal | 2036 ms (imagem) | 1816 ms (imagem) | **−220 ms** | 224 → 192 KB | 0 → 0 |
| Home, controle | 390 px | 1980 ms | 2008 ms | +28 ms | 381 → 386 KB | 0 |
| Home, controle | 1440 px | 2440 ms | 2420 ms | −20 ms | 365 → 370 KB | 0,009 |

**Medição final** (`0964b05`, mesma rede e mesmo método):

| Página | Largura | Produção (LCP) | Preview (LCP) | Diferença |
|---|---|---|---|---|
| Alvenaria | 390 px, CPU 4×, 9 cargas | 2108 ms | 2236 ms | +128 ms. Em outra rodada de 7 cargas: 2072 → 2084 ms, +12 ms |
| Alvenaria | 1440 px, CPU 4× | 2436 ms | 2600 ms | +164 ms. Antes do ajuste: +264 ms |
| Alvenaria | 1440 px, CPU normal, 9 cargas | 2064 ms | 1836 ms | **−228 ms** |
| Home, controle | 390 px, 9 cargas | 2100 ms | 2112 ms | +12 ms |
| Home, controle | 1440 px | 2248 ms | 2284 ms | +36 ms |

- A primeira rodada da home a 390 px deu +332 ms, com amostras em dois patamares nas duas versões. A repetição com 9 cargas deu empate, então era ruído.
- As mudanças seguintes, em `site.js` (privacidade), rodam depois da primeira pintura, porque o script é `defer`. Elas não mudam o HTML nem o CSS.

**Investigação do aumento de LCP.** Testes A/B com o HTML reescrito só no navegador do teste. Nada foi publicado.

- **Imagem do hero no desktop:** **corrigido.**
  - Com densidade 1, a imagem é exibida com 470 px, mas o `srcset` só oferecia 420 e 720 px. O navegador baixava 108 KB, disputando a rede com o CSS e os scripts novos.
  - A variante de 480 px (58 KB) foi acrescentada ao `srcset` e ao `preload`. Ela ainda é maior que o tamanho exibido, então não há perda de qualidade.
  - Celular e telas de alta densidade continuam escolhendo 720 ou 960 px.
  - Resultado: com CPU normal, o LCP do desktop ficou 220 ms **melhor** que o da produção.
- **O que sobra só aparece com CPU 4× mais lenta**, e é tempo de layout da primeira pintura.
  - A página nova tem 564 elementos e cerca de 9,1 mil caracteres de texto no HTML inicial, contra 243 elementos e 4,1 mil caracteres da antiga.
  - Cortar o HTML depois do hero recupera toda a diferença. Esconder seções com `display:none` também.
  - Esconder qualquer seção isolada recupera só 50 a 130 ms: o custo está espalhado pelo conteúdo.
  - Recuperar o resto exigiria tirar conteúdo indexável do HTML inicial, o que não foi autorizado. **Não foi feito.**
- **Hipóteses testadas e descartadas** (diferença dentro do ruído):
  - prioridade e remoção dos scripts;
  - fontes da web;
  - decodificação síncrona da imagem;
  - sombra, máscara e moldura do hero;
  - sprite de ícones;
  - `text-wrap:balance`;
  - `content-visibility` em outras formas;
  - reserva da barra de rolagem;
  - tamanho do HTML na rede (o mesmo HTML com as seções num comentário carrega como o hero sozinho).
- **CLS** acumulado rolando a página inteira, em passos de 400 px, 3 cargas: 0,0000 no celular e 0,0003 no desktop, contra 0,0000 e 0,0000 em produção.

## 7. Modelos e revisão

- **Implementação:** Claude (Opus 5.5).
- **Revisão independente:** Codex (gpt-6.2-sol). O nível de esforço foi conferido no log local de cada sessão (`~/.codex/sessions/.../rollout-*.jsonl`, campo `effort`).

| Etapa | Esforço (conferido no log) | Sessão | Resultado |
|---|---|---|---|
| Diagnóstico | high | 01a24da2 | Escolha do piloto |
| Implementação, rodada 1 | high | 01a24dc4 | Reprovado, 7 achados, corrigidos em `c46ce19` |
| Implementação, rodada 2 | high | 01a24dcc | Reprovado: rolagem do foco, testes e documentos. Corrigido em `64862d9` |
| Auditoria final | xhigh | 01a24deb | Reprovado: 2 bloqueios (UTM e menu). Menu corrigido em `17151e6`; UTM resolvido em `2e102be` (opção A) |
| Auditoria final 2 | xhigh | 01a24eab | Reprovado: referência lida pelo `gtag.js`, texto do WhatsApp em cliques automáticos, IDs de clique e falha segura. Corrigido em `0964b05` |
| Auditoria final 3 | xhigh | 01a2508e | Reprovado. Resolvidos: WhatsApp nativo, IDs de clique e `sizes`. Bloqueios: verificador com falso `OK` possível, 404 com o caminho visível à tag, endereço não revalidado depois da carga e falha anterior à limpeza desligando os formulários. Corrigidos em `ff11e1c` |
| Revisão focada | xhigh | 01a25169 | Reprovado, sem riscos críticos. 404 resolvida. Restavam:<br>- o verificador, que ignorava as regras de ativação, aparava espaços como a tag não faz e aceitava tag repetida;<br>- o caminho alterado depois da carga e a referência redefinível;<br>- o `gtag` criado fora do bloco protegido;<br>- a pendência da tag (administrativa).<br>Os itens técnicos foram corrigidos em `0089cd0` |
| Confirmação | xhigh | 01a25174 | Reprovado, sem riscos críticos. Fechados: o caminho alterado, a referência e o `gtag` isolado. Restava uma regra de ativação impossível (`if` com duas condições) aceita pelo verificador. Corrigida no commit seguinte, com a forma estrita das regras e a referência travada mesmo quando o valor já é seguro (`95de072`) |
| Confirmação final | xhigh | 01a2517b | Reprovado, sem riscos críticos. Referência: fechada. Restava um modificador na macro de evento (`convert_case_to`) aceito pelo verificador. Corrigido no commit seguinte, com a forma exata de predicados e macro. Ainda não reconfirmado pelo Codex: o processo foi interrompido por falta de memória depois de concluir a revisão |

## 8. Condições para publicar e pendências

**Painel do GA4: auditoria administrativa de 07/12/2026, 12h32**, feita por quem administra a propriedade (563369120, fluxo 16304228679). Confirmados:
- cliques de saída, interações com formulários, pesquisa no site e páginas por mudança no histórico **desligados**;
- ocultação de e-mail e do parâmetro `text` **ligadas**;
- coleta de dados fornecidos pelo usuário **desligada** na propriedade;
- dimensões `page_category`, `cta_location` e `cta_item` registradas;
- `quote_request` como evento principal.

**Conferência técnica independente, 13h30** (`node scripts/verificar-ga4-painel.mjs` e requisições interceptadas, seção 4):

| Configuração | Tag publicada | Requisições interceptadas |
|---|---|---|
| Cliques de saída | OK: emissor ausente | nenhum `click` automático |
| Interações com formulários | OK: emissor ausente | nenhum `form_start` ou `form_submit` |
| Páginas por mudança no histórico | OK: emissor removido depois da mudança no painel | — |
| Ocultação do parâmetro `text` e de e-mail | OK: `text` e e-mail | — |
| Destino único, sem Google Ads ou GTM | OK | só `G-QGH5GMDCHL` |
| **Detecção automática de dados do usuário** | Às 13h30: **PENDENTE** (`vtp_isEnabled=true`, `vtp_isAutoEnabled=true`). **Versão 2 da tag (14h32): OK, desativada** (`vtp_isEnabled=false`, com a saída antecipada comprovada no modelo servido) | nenhum dado do usuário enviado, nem antes nem depois da versão 2 |

**Versão 2 da tag do Google (07/12/2026, 14h32):** recurso de dados fornecidos pelo usuário e detecção automática desativados, e ocultação ampliada para 16 chaves.
- Conferido no arquivo servido às 15h20 (horário de Brasília), com `version: 2` em duas cópias idênticas.
- O verificador reconhece a nova forma: só `vtp_isEnabled=false`, sem `vtp_isAutoEnabled`.
- Aprova só porque o modelo da tag encerra antes de ler a detecção automática. Isso é exigido no código servido, e não deduzido da ausência do campo.
- Requisições interceptadas com a versão 2: nenhum vazamento nos 7 cenários deste PR.
- **Não há pendência administrativa obrigatória.**

**PR técnico de privacidade separado:** as correções de privacidade também estão no PR #15, a partir da `main`, sem o redesign. Ele pode ser publicado antes deste.

**Decisões pendentes (não bloqueiam):**
- **`utm_source=chatgpt.com`:** o ChatGPT costuma acrescentar esse parâmetro aos links, sem `utm_medium`. Hoje ele é descartado, e a atribuição vem da referência, quando enviada. Aceitá-lo exige uma regra própria, só para a origem. Veja a seção 7 da política.
- **Ocultação complementar:** a versão 2 já oculta 16 chaves. Ficaram de fora `e-mail`, `tel`, `whatsapp`, `q`, `s`, `search`, `query` e `busca`. É recomendado, e o site já os retira do endereço antes de o GA4 carregar.

**Não bloqueiam:**
- **Search Console:** diagnóstico inicial em [diagnostico-search-console-2026-12.md](diagnostico-search-console-2026-12.md), para uma correção futura de SEO técnico, fora deste PR.
- **Cabeçalho fixo:** plano em [cabecalho-fixo-plano.md](cabecalho-fixo-plano.md), para uma etapa isolada.
- **LCP com CPU 4× mais lenta:** a diferença restante vem do conteúdo indexável a mais (seção 6) e foi mantida, como aprovado.
- **Teto do `srcset` do hero (960w):** é anterior a esta rodada.
  - Telas de alta densidade que exibem mais de 960 pixels físicos usam a maior variante disponível.
  - Acrescentar uma variante de 1120w (a imagem original tem 1122 px) é uma melhoria opcional.

## 9. Reversão

- Toda a mudança está num único PR. `git revert` do merge restaura:
  - a página;
  - `assets/construcao-alvenaria.css`;
  - `home.css` e `home.js` como antes;
  - `site.js`.
- `site.js` é compatível nos dois sentidos: sem `data-page-category` e `data-cta`, os eventos ficam idênticos aos de antes.
- **A privacidade é a exceção.** Depois de um revert:
  - os `utm_*` e os IDs de clique voltam à regra antiga;
  - a referência volta a ser enviada como domínio;
  - o endereço deixa de ser limpo;
  - a falha segura deixa de existir;
  - a 404 volta a ser medida com o caminho digitado visível à tag;
  - as categorias de IA e a campanha do Perfil da Empresa deixam de existir.
- As configurações do painel do GA4 não dependem do código e continuam valendo.
- A baseline de SEO volta junto com o revert, porque as aprovações "Fase 3" estão no mesmo PR.

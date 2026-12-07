# Fase 3: categoria piloto (Construção e alvenaria)

**Página:** `/materiais/construcao-alvenaria/`
**Branch:** `fase-3-categorias`
**Status:** Draft PR, ainda não publicada em produção.

O diagnóstico e a escolha do piloto estão em [fase-3-diagnostico.md](fase-3-diagnostico.md). A especificação da central de ofertas está em [fase-3-central-ofertas.md](fase-3-central-ofertas.md).

## 1. O que mudou na página

A página segue a mesma ordem de leitura da home: escolher, calcular, cotar.

1. **Cabeçalho da home.** Inclui:
   - a busca (`home.js`, sem alteração);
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

**Ativação:** `<body class="cx-page" data-page-category="slug_da_categoria">`, com os estilos `site.css`, `home.css` e `categoria.css`, nessa ordem, e os scripts `site.js` e `home.js`.

**De `home.css`, sem alteração:**

| Componente | Uso |
|---|---|
| `hx-search` (busca) | Exige os ids `siteSearch`, `searchInput`, `searchPanel`, `searchResults` e `searchStatus` (lidos por `home.js`; `searchSummary` é opcional). Sem resultado, a busca sugere `#orcamento`. Toda categoria precisa ter essa âncora |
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
- ids exigidos: `siteSearch`, `searchInput`, `searchPanel`, `searchResults`, `searchStatus` (`home.js`); `menuButton`, `mainNav`, `themeButton`, `currentYear` (`site.js`);
- âncoras `#conteudo`, `#orcamento` e `#calcular`;
- `site.js` e `home.js` carregados com `defer`.

Se um id da busca mudar, as sugestões param e o envio cai em `/materiais/`, perdendo o termo digitado. Por isso o teste falha antes de publicar.

**Renderização sob demanda:** as seções abaixo da dobra usam `content-visibility:auto` (reserva de 900 px por bloco), como na home. O layout completo (classe `hx-full`) é ativado por:
- um script de uma linha no `<head>`, quando o endereço tem `#`;
- `home.js`, antes de cliques em âncoras;
- `site.js`, no primeiro Tab (só nas páginas `.cx-page`).

Na impressão, todas as seções aparecem, mas as respostas do FAQ fechadas continuam recolhidas. Mudança de `#` sem clique (por exemplo, voltar no histórico) não ativa o layout completo. As animações de entrada continuam exclusivas da home.

**Manutenção:** a primeira parte de `categoria.css` repete, para `.cx-page`, as regras da home que dependem da classe `.home`: tokens, menu, foco e link de salto. **Se a home mudar essas regras, atualize os dois arquivos.**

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
- **Limite anterior, não alterado nesta fase:** os parâmetros `utm_*` da URL entram em `page_location` quando têm formato de código (letras, números e `-_.|`, sem espaços e com menos de 8 dígitos). Um `utm_term=nome_sobrenome` escrito por quem montou o link passaria. A regra é da fase 0 e vale para o site inteiro. Fica registrada para revisão futura.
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
| `node scripts/test-orcamento.mjs` | 5 formulários: mensagens, campos vazios, mensagem de erro da alvenaria, duplicidade, origem do pedido, listas fechadas (`page_category`, `cta_item`, `quote_category`), sincronia das listas com o HTML e privacidade |
| `node scripts/test-seo-regression.mjs` | 33 páginas, 412 verificações, com 5 aprovações "Fase 3" só para esta página |
| `test-home-busca`, `test-home-preservacao`, `test-guia-obra` | A home e as calculadoras não mudaram |

**Navegador**, local, com GA e WhatsApp bloqueados:
- a 390 px, 13 dos 14 links de WhatsApp clicados por script: os 11 do conteúdo e da barra (com `data-cta`), mais o telefone da faixa superior (oculto nessa largura) e o ícone do rodapé, sem posição. Todos enviam `whatsapp_click` com `page_category`, e os 11 também com `cta_location` e, nos cartões, `cta_item` corretos;
- formulário vazio ou só com espaços bloqueado, com mensagem de erro associada, `aria-invalid` e foco na lista;
- formulário preenchido abre a mensagem certa, sem texto digitado nos eventos;
- busca: resultados e fallback;
- âncoras, barra fixa, foco visível e contraste acima de 4,5:1 nos componentes `cx-`, nos temas claro e escuro;
- fluxo categoria → tijolos, concreto e argamassa, com resultado.

## 5. Mudanças que valem para todas as páginas

`site.js` é compartilhado. Além do que é exclusivo das páginas `.cx-page`, mudam em todo o site:
- **Menu do celular:**
  - aberto pelo teclado, leva o foco ao primeiro link;
  - fecha quando o foco sai dele, porque aberto cobriria o elemento focado abaixo do cabeçalho (WCAG 2.4.11);
  - Esc devolve o foco ao botão.
- **`quote_category`:** sai da lista fechada de cada formulário. Um valor fora dela vira `outro`, e os 22 valores atuais continuam iguais.

## 6. Desempenho medido

**Método:**
- Chrome sem interface, com 4G lento emulado (562,5 ms de latência, 180 KB/s) e CPU 4× mais lenta.
- Produção e Deploy Preview em ordem intercalada, na mesma rede e no mesmo momento.
- Mediana de 5 a 7 cargas.
- GA, WhatsApp e o script de colaboração da Netlify bloqueados. Esse script só existe no preview.
- A home serve de controle: ela é igual nos dois ambientes.
- Medido em 06/12/2026, versão `64862d9`. São medições de laboratório, não dados de usuários reais.

| Página | Largura | Produção (LCP) | Preview (LCP) | Diferença | Transferido | CLS |
|---|---|---|---|---|---|---|
| Alvenaria | 390 px | 2216 ms (H1) | 2396 ms (H1) | +180 ms | 285 → 243 KB | 0 → 0 |
| Alvenaria | 1440 px | 2376 ms (imagem) | 2612 ms (imagem) | +236 ms | 224 → 243 KB | 0 → 0 |
| Home, controle | 390 px | 2220 ms | 2272 ms | +52 ms | igual | 0 |
| Home, controle | 1440 px | 2432 ms | 2500 ms | +68 ms | igual | 0,009 |

**Leitura dos números:**
- A página nova tem mais conteúdo e carrega `home.css`, `categoria.css` e `home.js`.
- No celular, transfere 15% menos dados que a antiga, porque a imagem do hero agora é escolhida pelo tamanho real.
- O custo líquido, descontado o controle, é de cerca de 130 a 170 ms de LCP nessas condições extremas.
- Antes do `content-visibility`, a diferença no celular era de cerca de 600 ms.
- CLS acumulado rolando a página inteira, em passos de 400 px, 3 cargas: 0,0000 no celular e 0,0003 no desktop, contra 0,0000 e 0,0000 em produção. A reserva de 900 px por seção não provoca deslocamentos visíveis.

## 7. Modelos e revisão

- **Implementação:** Claude (Opus 5.5).
- **Revisão independente:** Codex (gpt-6.2-sol). O nível de esforço foi conferido no log local de cada sessão (`~/.codex/sessions/.../rollout-*.jsonl`, campo `effort`).

| Etapa | Esforço (conferido no log) | Sessão | Resultado |
|---|---|---|---|
| Diagnóstico | high | 01a24da2 | Escolha do piloto |
| Implementação, rodada 1 | high | 01a24dc4 | Reprovado, 7 achados, corrigidos em `c46ce19` |
| Implementação, rodada 2 | high | 01a24dcc | Reprovado: rolagem do foco, testes e documentos. Corrigido em `64862d9` |
| Auditoria final | xhigh | 01a24deb | Reprovado: 2 bloqueios (UTM e menu); veja a seção 8 |

## 8. Pendências para decisão

1. **Parâmetros UTM no GA4.** Esta regra é anterior, da fase 0, e vale para o site inteiro:
   - `page_location` leva os `utm_*` da URL quando eles têm formato de código;
   - um link montado com `utm_term=Maria_Silva` enviaria esse texto ao GA4.
   - **Não foi alterado neste PR**, porque muda a medição de campanhas em todas as páginas.
   - Opções:
     - (a) aceitar só valores de uma lista de campanhas aprovadas;
     - (b) enviar só `utm_source`, `utm_medium` e `utm_campaign` e descartar `utm_term` e `utm_content`;
     - (c) manter como está e orientar quem cria os links.
2. **Cabeçalho fixo.** O cabeçalho é `position:sticky`, mas não fica fixo em nenhuma página, nem na home publicada, porque `body{overflow-x:hidden}` anula o sticky. É anterior à fase 3 e não foi alterado.
3. **Dimensões no GA4.** Registrar `page_category`, `cta_location` e `cta_item` (seção 3).

## 9. Reversão

- Toda a mudança está num único PR. `git revert` do merge restaura a página, `assets/construcao-alvenaria.css` e `site.js`.
- `site.js` é compatível nos dois sentidos: sem `data-page-category` e `data-cta`, os eventos ficam idênticos aos de antes.
- A baseline de SEO volta junto com o revert, porque as aprovações "Fase 3" estão no mesmo PR.

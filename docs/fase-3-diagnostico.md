# Fase 3: categorias e ofertas (diagnóstico e planejamento)

Data: 06/12/2026. Branch: `fase-3-categorias`, criada a partir da `main` publicada (`a8dbfda`) com o registro da publicação da fase 2 (`df0118f`).

**Nenhum arquivo do site foi alterado nesta etapa.** Este documento fica em `docs/`, que o build não publica.

**Atenção:** as observações abaixo descrevem o site **antes do piloto**. A alvenaria já mudou desde então; veja [fase-3-piloto.md](fase-3-piloto.md). Os modelos da seção 7, como vitrine com fotos e formulário pré-selecionado, são proposta, não descrição do que foi entregue.

## 1. Fontes e limites

| Fonte | Situação |
|---|---|
| HTML, CSS e JS do repositório | Lidos e analisados |
| Produção (`narcisomaterial.com.br`) | Capturas em 360, 390 e 1440 px, nos temas claro e escuro. Verificações de acessibilidade no navegador e medição de desempenho em 4G lento com CPU 4×. GA4, WhatsApp e o script da Netlify ficaram bloqueados: nada foi enviado |
| Google Search Console | **Sem acesso.** Não há impressões, cliques, posições nem consultas por página |
| GA4 | **Sem acesso aos relatórios.** Não há sessões, engajamento nem eventos de orçamento por página |
| OpenSEO ou outra ferramenta de palavras-chave | **Sem acesso.** Não há volume de busca nem dificuldade |
| Perfil da Empresa no Google | **Sem acesso** |

Por isso, tudo o que envolve **demanda, tráfego e conversão é hipótese**. O que está marcado como **comprovado** foi verificado no código ou no site publicado.

## 2. Panorama medido

O desempenho foi medido em produção em 06/12/2026, num celular emulado de 390 px com 4G lento e CPU 4×. Cada página foi carregada 5 vezes e a tabela mostra a mediana. A home entrou como controle. O peso é o da carga inicial, sem rolar a página.

| Página | Palavras | Links internos de saída | Recebe links de | Perguntas visíveis | JSON-LD | LCP | Elemento LCP | CLS | Peso inicial |
|---|---|---|---|---|---|---|---|---|---|
| `/materiais/` | 439 | 9 | 22 páginas | 0 | CollectionPage, ItemList, Breadcrumb | 2,59 s | texto | 0,000 | **599 KB** |
| Alvenaria | 522 | 8 | 14 | 4 | CollectionPage, ItemList, Breadcrumb | 2,38 s | H1 | 0,000 | 285 KB |
| Hidráulica | **1.386** | 9 | 15 | 8 | WebPage, ImageObject, Breadcrumb, **FAQPage** | 2,55 s | H1 | 0,031 | 268 KB |
| Elétrica | **321** | 6 | 13 | 2 | WebPage, Breadcrumb | 2,19 s | H1 | 0,000 | 331 KB |
| Revestimentos | **334** | 6 | 16 | 2 | WebPage, Breadcrumb | 2,38 s | H1 | 0,000 | 213 KB |
| Tintas | 1.027 | 7 | 16 | 5 | WebPage, ImageObject, Breadcrumb | 2,85 s | texto | 0,000 | 247 KB |
| Ferramentas | **342** | 6 | 14 | 2 | WebPage, Breadcrumb | 2,18 s | H1 | 0,025 | 195 KB |
| Churrasqueiras | 538 | 6 | **4** | 5 | CollectionPage, ItemList, Breadcrumb | 2,24 s | texto | 0,004 | 224 KB |
| `/ofertas/` | 712 | 10 | 6 | 4 | CollectionPage, ItemList, Breadcrumb, FAQPage | 2,20 s | H1 | 0,000 | 95 KB |
| Home (controle) | — | — | — | — | — | 2,20 s | H1 | 0,000 | 382 KB |

Leitura:
- **O desempenho não é o gargalo [C].** Todas as páginas ficam abaixo de 3 s nesse perfil lento, e o maior elemento da tela é texto, não foto. O CLS está bem abaixo de 0,1.
- **O peso do índice `/materiais/` é o ponto fora da curva**: 599 KB, por carregar 7 fotos logo de início.
- **Variação de rede:** a home deu 1,94 s na medição de 06/12 às 18h50 e 2,20 s agora. Diferenças de até cerca de 0,3 s entre páginas não são conclusivas.

O mesmo levantamento verificou no navegador, em 360, 390 e 1440 px e nos dois temas:
- um H1 por página e nenhum salto na ordem dos títulos;
- todas as imagens com `alt` e dimensões;
- nenhuma rolagem horizontal da página;
- tema escuro aplicado;
- nenhum link ou botão sem nome nas categorias.

Em todas as cargas, o GA4 e o WhatsApp ficaram bloqueados.

## 3. Diagnóstico por categoria

Legenda: **[C]** comprovado no código ou no site publicado; **[H]** hipótese que precisa de dados.

### 3.1 Construção e alvenaria (`/materiais/construcao-alvenaria/`)

- **Visual [C]:** foto real de cimento Nassau, blocos, areia e brita no topo. Depois disso, seis cartões só com texto (cimento, areia, brita, blocos, argamassas, outros) e nenhuma outra imagem. O bloco "Ofertas e histórico de preços" aparece **sem estilo**: usa a classe `of-link-strip`, mas a página não carrega `ofertas.css`.
- **Conteúdo [C]:** 522 palavras. Os textos dos cartões são genéricos ("consulte tipos e marcas"). Há 4 perguntas frequentes visíveis.
- **Intenção:** comercial e local, como "cimento em Vila Velha" e "areia e brita Vila Velha" [H, sem dados de busca].
- **Produtos confirmados no site [C]:**
  - cimento Nassau: foto e anúncio de 27/11/2026;
  - argamassa ACIII 20 kg e telha Brasilit 2,44 × 1,10 m: anúncios de 27/11/2026, sem link para esta página no caso da telha.
- **Links [C]:**
  - Recebe links de 14 páginas, inclusive das calculadoras de tijolos e concreto.
  - **Não envia links para nenhuma calculadora.** Envia para um só guia, a lista de materiais. O guia "Onde comprar cimento em Vila Velha" liga para esta página, mas a página não liga de volta.
- **Orçamento [C]:** dois botões de WhatsApp com mensagem pronta. Não há formulário, e a barra fixa do celular leva ao formulário genérico da home.
- **Dados estruturados [C]:** `CollectionPage`, `ItemList` com 6 grupos e `BreadcrumbList`. As perguntas visíveis não estão marcadas como `FAQPage`.
- **Entrega [C]:** diz "a entrega não tem cobrança de frete nos bairros atendidos". A home, as ofertas e o guia do cimento dizem o mesmo. A hidráulica diz apenas que as condições "precisam ser consultadas" (ver 4.3).

### 3.2 Hidráulica (`/materiais/hidraulica/`)

- **Visual [C]:** é a página mais completa: foto real da caixa de gordura Fortlev, faixa de benefícios, tabelas, passos, ambientes e formulário. Tem CSS próprio (`pagina-hidraulica.css`, 8 KB). Em 360 px, as duas tabelas rolam na horizontal dentro da própria caixa.
- **Conteúdo [C]:** 1.386 palavras, 8 perguntas frequentes e um bom roteiro por ambiente (banheiro, cozinha, lavanderia).
- **Produtos confirmados [C]:**
  - caixa de gordura Fortlev;
  - tubos PVC de 20, 25 e 100 mm, anunciados em 27/11/2026 sem marca. Esses tubos não são citados na página.
- **Links [C]:** recebe links de 15 páginas e envia para as outras categorias, para a página do Vale Encantado, para 2 guias e para as ofertas. Não há calculadora de hidráulica no site, então esta página não tem lacuna nesse ponto.
- **Orçamento [C]:** formulário "Monte seu pedido" que abre o WhatsApp, com os eventos `quote_form_start` e `quote_request`, e 7 links de WhatsApp.
- **Dados estruturados [C]:** `WebPage`, `ImageObject`, `BreadcrumbList` e `FAQPage` com as 8 perguntas visíveis.
- **Situação:** é o melhor modelo atual, mas o visual é anterior à home nova.

### 3.3 Tintas (`/materiais/tintas/`)

- **Visual [C]:** foto real da tinta emborrachada Carfort de 18 L, tabela de escolha, passos e formulário. Tem CSS próprio (`pagina-tintas.css`, 10,7 KB).
- **Conteúdo [C]:** 1.027 palavras e 5 perguntas frequentes.
- **Produtos confirmados [C]:**
  - Carfort emborrachada 18 L;
  - tinta Gekril Estações 16 L e massa Gekril 20 kg, anunciadas em 27/11/2026 e não citadas na página.
- **Links [C]:**
  - recebe links de 16 páginas e envia para as outras categorias, para a página do Vale Encantado e para um guia, a lista de materiais;
  - **não liga para a calculadora de tinta**, embora a calculadora ligue para esta página.
  - **não liga para o guia de infiltração**, embora a página avise que "pintura não resolve infiltração" e o guia ligue para cá.
- **Dados estruturados [C]:** `WebPage`, `ImageObject` e `BreadcrumbList`. As 5 perguntas visíveis não estão marcadas.
- **Intenção:** "loja de tintas Vila Velha" é o título [C]. O volume é hipótese [H].

### 3.4 Materiais elétricos (`/materiais/eletrica/`)

- **Visual [C]:** foto real de cabos Corfio no topo. Depois, só cartões de texto curtos e muitos vazios no desktop.
- **Conteúdo [C]:** **321 palavras**, a página mais rala. Usa o mesmo modelo de revestimentos e ferramentas, com textos quase idênticos ("Os produtos mostrados representam a vitrine da loja…", "Envie sua lista. A Narciso confere.").
- **Produtos confirmados [C]:** cabos Corfio.
- **Links [C]:** recebe links de 13 páginas. Só envia para as outras categorias e o índice: nenhum guia, calculadora ou oferta. A barra fixa do celular leva ao formulário genérico da home.
- **Dados estruturados [C]:** apenas `WebPage` e `BreadcrumbList`. Tem 2 perguntas visíveis sem marcação.
- **Orçamento [C]:** dois botões de WhatsApp, sem formulário.

### 3.5 Pisos e revestimentos (`/materiais/revestimentos/`)

- **Visual e conteúdo [C]:** mesmo modelo ralo da elétrica, com 334 palavras e foto real de cunhas de nivelamento.
- **Descompasso de intenção [C + H]:** o título promete "pisos e revestimentos", mas a página só confirma **acessórios de nivelamento**. Quem busca "porcelanato Vila Velha" espera peças [H]. O site **não confirma** que a loja vende porcelanato ou cerâmica, embora a busca da home leve esses termos para esta página [C].
- **Links [C]:** recebe links de 16 páginas, entre elas as calculadoras de pisos e de argamassa, mas **não liga para nenhuma das duas** nem para guias.
- **Dados estruturados [C]:** apenas `WebPage` e `BreadcrumbList`.
- **Produtos confirmados [C]:** cunhas de nivelamento Cortag, identificadas na home. A argamassa ACIII foi anunciada em 27/11/2026, mas aparece ligada à alvenaria.

### 3.6 Ferramentas (`/materiais/ferramentas/`)

- **Visual e conteúdo [C]:** mesmo modelo ralo, com 342 palavras e foto real de uma parafusadeira Black+Decker. A marca aparece na foto, mas não no texto.
- **Produtos confirmados [C]:** a parafusadeira Black+Decker 12 V da foto, identificada na home. O texto fala em "furadeiras e parafusadeiras" de forma genérica.
- **Links, dados estruturados e orçamento [C]:** iguais aos da elétrica. Recebe links de 14 páginas, mas só envia para as outras categorias. Tem `WebPage` e `BreadcrumbList` e dois botões de WhatsApp.

### 3.7 Churrasqueiras (`/churrasqueiras-vila-velha/`)

- **Visual [C]:** três fotos reais (pré-moldada, giratória e portátil a bafo). É a página de categoria com mais produtos mostrados.
- **Conteúdo [C]:** 538 palavras e 5 perguntas frequentes.
- **Links [C]:**
  - recebe links de apenas **4 páginas**: home, materiais e 2 guias de área gourmet;
  - não aparece no rodapé das páginas de categoria, que lista só as 6 categorias de `/materiais/`. O rodapé da home, desde a fase 2, já a inclui;
  - não liga para os 2 guias de churrasqueira que ligam para ela.
- **Dados estruturados [C]:** `CollectionPage`, `ItemList` com os 3 modelos e `BreadcrumbList`.
- **Sazonalidade [H]:** procura provavelmente maior no fim do ano e no verão.

### 3.8 Índice de categorias (`/materiais/`)

- **Situação [C]:**
  - hub com 7 cartões com foto, `CollectionPage`, `ItemList` e `BreadcrumbList`;
  - recebe links de 22 páginas;
  - 439 palavras.
- **Problema [C]:** é o hub, mas não liga para calculadoras nem ofertas. É também a página de categoria mais pesada: 599 KB na carga inicial, porque carrega as 7 fotos.

### 3.9 Ofertas (`/ofertas/` e `/ofertas/black-friday-2026/`)

- **Situação atual [C]:**
  - a Black Friday de 27/11/2026 aparece como encerrada e com valores históricos, no HTML e no `ofertas.js`;
  - nenhuma oferta é apresentada como vigente;
  - os dados estruturados usam `ItemList` com descrição textual dos preços, sem `Offer`, o que é correto para valores vencidos.
- **Riscos [C]:**
  - a data `2026-11-27` está fixa no código de `ofertas.js`, que só serve para uma campanha;
  - o estado inicial do HTML diz "Validade exclusiva…", sem afirmar "encerrada", e depende do JavaScript para mostrar "Promoção encerrada";
  - cada nova campanha exige HTML escrito à mão, e o Pages CMS não gerencia ofertas.

## 4. Problemas comuns a várias páginas

### 4.1 Visual: as categorias ainda não falam a língua da home [C]

- **Cabeçalho antigo.** O menu das categorias tem Início, Materiais, Guias, A Narciso e Contato. O da home tem busca, faixa de categorias, Calculadoras e Ofertas. Quem entra pela home e abre uma categoria perde a busca e o atalho para as calculadoras.
- **Cinco modelos convivem:**
  - `cat-*`: alvenaria, elétrica, revestimentos e ferramentas;
  - `hd-*`: hidráulica;
  - `pt-*`: tintas;
  - `bbq-*`, com CSS embutido: churrasqueiras;
  - `hub-*`: o índice.
- **Uma foto por página.** Cada categoria em `/materiais/` tem uma única imagem, a do topo. O acervo real disponível é pequeno: 9 fotos de produto no total. Não há nada em `assets/uploads`.
- **Ofertas.** O topo é azul escuro, contra a regra de visual claro do `DESIGN.md`. Os preços encerrados aparecem em laranja grande, com o mesmo destaque de uma oferta vigente. O aviso "Promoção encerrada" está correto, mas o visual ainda parece promoção ativa.
- **Alvenaria.** O bloco de ofertas aparece sem estilo (ver 3.1).

### 4.2 Escolher, calcular e cotar: o caminho só funciona num sentido [C]

As 5 calculadoras ligam para as categorias, mas nenhuma categoria liga de volta:

| Calculadora | Liga para | A categoria liga de volta? |
|---|---|---|
| Tijolos e concreto | alvenaria | Não |
| Pisos e argamassa | revestimentos | Não |
| Tinta | tintas | Não |

As calculadoras já montam uma mensagem de WhatsApp com o resultado estimado, então são o melhor gancho de orçamento que o site tem. O Codex chegou à mesma conclusão de forma independente.

### 4.3 Informações comerciais com redação diferente [C]: preciso da sua confirmação

| Página | O que diz sobre entrega |
|---|---|
| Home, alvenaria, ofertas e guia do cimento | "Entrega sem cobrança de frete nos bairros atendidos" |
| Hidráulica (pergunta frequente) | As condições "precisam ser consultadas" conforme produto e endereço |
| Black Friday | Os valores "não incluem condições de frete não informadas nos anúncios" |

Não decidi qual redação vale. Também faltam no site, e não devem ser inventados:
- horário de funcionamento: hoje o site remete ao Google;
- lista de bairros atendidos;
- prazo de entrega.

### 4.4 Acessibilidade [C]

- **Foco do teclado e link de salto.** O ajuste de contraste da fase 2 vale só para a home (`.home`). Nas categorias continuam os estilos globais de `site.css`, segundo o cálculo do Codex a partir do CSS:
  - o contorno de foco `#FF922E` sobre branco tem **2,23:1**;
  - o link "Pular para o conteúdo" tem branco sobre `#F26B1D`, **3,05:1**.
  O correto é a mesma solução da home, levada ao modelo.
- **O que passou nas 11 páginas medidas no navegador:**
  - um H1 por página;
  - nenhum salto na ordem dos títulos;
  - todas as imagens com `alt`, `width` e `height`;
  - nenhuma rolagem horizontal da página em 360 px;
  - tema escuro aplicado em todas.
- **Tabelas.** As de hidráulica e tintas rolam dentro da própria caixa no celular. Falta verificar se a rolagem é percebida e funciona pelo teclado.
- **Índice.** Em cada cartão do índice, a foto e "Ver categoria" são dois links seguidos para o mesmo lugar.

### 4.5 Medição [C]

- As categorias não têm `select_content`. O evento só existe na home.
- `whatsapp_click` não distingue se o clique veio do topo, de um produto ou da barra fixa.
- Na alvenaria, na elétrica, em revestimentos e em ferramentas, a barra fixa do celular leva ao formulário genérico da home, e a categoria se perde.
- Sem medir isso, não dá para saber qual parte do modelo novo gera orçamento. Nenhuma mudança de evento será feita sem sua aprovação, e os nomes atuais da fase 1 serão mantidos.

### 4.6 Dados estruturados [C]

- Todos os blocos JSON-LD são válidos, sem IDs duplicados.
- 5 páginas têm perguntas visíveis sem `FAQPage`. Desde 2023 o Google mostra o resultado enriquecido de perguntas frequentes quase só para sites de governo e saúde. Por isso a marcação serve à leitura por mecanismos de resposta e IA (AEO e GEO), não ao visual no Google, e tem prioridade baixa.
- **Não proponho `Product` nem `Offer` nas categorias.** Sem preço vigente confirmado, essas marcações seriam incompletas ou enganosas.

## 5. Matriz de prioridades

Impacto comercial e demanda são **hipóteses [H]** até termos Search Console e GA4. Esforço, risco e lacunas são **comprovados [C]** no código.

| # | Página | Lacuna comprovada [C] | Impacto provável [H] | Esforço | Risco |
|---|---|---|---|---|---|
| 1 | **Construção e alvenaria** | Cartões genéricos, uma foto, sem calculadoras, bloco de ofertas sem estilo, barra do celular genérica | **Alto**: itens básicos e de maior volume da obra. Na home, "Cimento, areia e blocos" é o primeiro atalho. Tem 2 itens na Black Friday e 3 calculadoras relacionadas | Médio | Médio: preservar title, H1, URL e a relação com o guia do cimento |
| 2 | **Tintas** | Sem link para a calculadora e para o guia de infiltração; produtos Gekril não citados; cabeçalho antigo | Alto: "loja de tintas" é intenção comercial clara | Baixo a médio: o conteúdo já é bom | Baixo: preservar o formulário |
| 3 | **Pisos e revestimentos** | Título promete pisos, mas a página só confirma acessórios; sem calculadoras | Médio a alto, **se** a loja vender pisos | Baixo, depois do modelo pronto | **Alto** se prometer produto não confirmado |
| 4 | **Central de ofertas** | Data fixa no código, CMS sem ofertas, visual de promoção em preços encerrados | Alto para confiança e para as próximas campanhas | Médio a alto: CMS, build e agenda | Médio: preço vencido não pode parecer vigente |
| 5 | **Elétrica** | A página mais rala (321 palavras); só Corfio confirmado | Médio | Baixo | Médio: não ampliar o catálogo sem confirmação |
| 6 | **Ferramentas** | Rala; só Black+Decker 12 V confirmado | Médio | Baixo | Médio, pelo mesmo motivo |
| 7 | **Hidráulica** | Já é a mais completa; falta só alinhar o visual e citar os tubos PVC já anunciados | Médio, com pouca lacuna incremental | Médio | Médio: não perder profundidade nem `FAQPage` |
| 8 | **Índice `/materiais/`** | 599 KB, sem calculadoras e sem ofertas, links duplicados por cartão | Médio e indireto | Baixo | Baixo |
| 9 | **Churrasqueiras** | Só 4 páginas ligam para ela; fora do rodapé; não liga para os 2 guias | Médio e sazonal [H] | Baixo | Baixo |

O Codex propôs uma ordem parecida, com alvenaria em 1º e churrasqueiras por último. Ele pôs revestimentos à frente de tintas e não incluiu as ofertas, que avaliou em separado.

## 6. Categoria piloto proposta

**Proposta: Construção e alvenaria (`/materiais/construcao-alvenaria/`).** O Codex, sem ver minha análise, chegou à mesma escolha.

Por quê:
1. **É a página que mais exercita o modelo [C].** Tem subcategorias reais (cimento, areia, brita, blocos e tijolos, argamassas) e 3 calculadoras (tijolos, concreto e argamassa). Também tem um guia de compra (onde comprar cimento), histórico de oferta (cimento Nassau e argamassa ACIII) e entrega. Se o modelo funcionar aqui, serve para as outras categorias com pouca adaptação.
2. **Relevância comercial [H].** São os itens básicos de qualquer obra, de compra recorrente e em volume, e o primeiro atalho da home. Os dados do Search Console e do GA4 confirmariam ou não isso.
3. **A lacuna é grande e verificável [C].** Tem cartões genéricos, uma foto, nenhum link para calculadora, um bloco sem estilo e uma barra genérica no celular.

Riscos e cuidados:
- Pode ser a categoria com mais tráfego orgânico hoje [H]. Por isso:
  - **title, description, canonical, H1, URL e os 6 grupos do `ItemList` ficam como estão**, salvo aprovação;
  - o teste de regressão de SEO continua obrigatório.
- A página não pode passar a competir com o guia "Onde comprar cimento". A categoria cota e o guia ensina a comparar, e os dois devem se ligar.
- Entrega e frete: só uso a redação que você confirmar (ver 4.3).

Alternativa de menor risco: **Elétrica**. É rala, com pouco a perder, mas tem só um produto confirmado e não testa calculadoras nem subcategorias, então ensina pouco sobre o modelo.

## 7. Modelo de página de categoria

Esta é uma estrutura proposta, para aprovação. Nada foi implementado.

| Bloco | Conteúdo | Regra |
|---|---|---|
| Cabeçalho | O mesmo da home: busca, faixa de categorias, Calculadoras e Ofertas | Reaproveitar o CSS e o JS da home, sem biblioteca nova |
| Topo | Kicker local, H1 atual, frase de apoio, foto real e dois CTAs: orçamento com a categoria pré-preenchida e "Calcular quantidade" | H1, title e meta preservados |
| Faixa de confiança | Somente fatos confirmados: endereço, loja física, orçamento pelo WhatsApp e, se você confirmar, entrega | Nada de avaliações, horários ou prazos sem confirmação |
| Subcategorias | Cartões com âncora para cimento, areia, brita, blocos e tijolos, argamassas. Cada um diz para que serve, em que unidade se compra (saco, m³, peça) e o que informar no orçamento | Texto específico, nunca genérico. Marca só quando já divulgada (Nassau) |
| Produtos divulgados | Vitrine com as fotos reais existentes e a etiqueta "Produto divulgado pela Narciso. Consulte disponibilidade" | Sem preço. Sem estoque |
| Calcule antes de cotar | Cartões para as calculadoras de tijolos, concreto e argamassa | A calculadora já devolve a mensagem para o WhatsApp |
| Orçamento contextual | Formulário curto que abre o WhatsApp (o mesmo de hidráulica e tintas), com a categoria e o item pré-selecionados | Mesmos eventos da fase 1 (`quote_form_start`, `quote_request`, `whatsapp_click`). Nenhum dado pessoal ao GA4 |
| Como escolher | Guia curto: tipo de cimento por uso, areia fina ou média, brita por serviço, bloco ou tijolo | Sempre com "siga o projeto ou o profissional". Nada de dosagem técnica inventada |
| Perguntas frequentes | As 4 atuais mais as novas, todas com resposta confirmada | `FAQPage` só se o texto visível for idêntico |
| Conteúdos relacionados | Guia do cimento, lista de materiais, ofertas e histórico | Ligação nos dois sentidos |
| Outras categorias | Faixa com as 7 categorias, incluindo churrasqueiras | Mesmo componente da home |
| Dados estruturados | `CollectionPage`, `ItemList` e `BreadcrumbList` mantidos; `FAQPage` coerente | **Sem `Product` ou `Offer` enquanto não houver preço vigente** |

Requisitos de entrega:
- **Celular primeiro:** testes em 320, 360, 390, 768, 1024 e 1440 px, nos temas claro e escuro;
- **Acessibilidade:** foco e link de salto como na home;
- **Desempenho:** LCP e peso no máximo iguais aos atuais, medidos lado a lado;
- **Testes:** regressão de SEO, orçamento, busca e preservação da home.

## 8. Central de ofertas

Esta é uma estrutura proposta, para aprovação. O Codex propôs essencialmente o mesmo desenho.

**1. Cadastro no Pages CMS.** Uma nova coleção `content/ofertas/`, com um JSON por campanha.
- Campos da campanha: título, endereço (slug, fixo depois de publicado), publicar sim ou não, início, fim, resumo, condições gerais e fonte (por exemplo "arte do Instagram de dd/mm").
- Campos de cada item: nome, marca e especificação **como anunciadas**, unidade, preço, forma de pagamento, categoria relacionada e foto opcional.
- Nada é preenchido automaticamente. O que não estiver no anúncio fica em branco.

**2. Build.**
- O script atual de artigos ganha uma etapa que valida e gera as páginas. A validação confere:
  - datas reais, com o fim depois do início;
  - preço em formato válido;
  - endereço único;
  - link de categoria existente.
- A partir da mesma fonte, gera `/ofertas/` (vigentes no topo e histórico abaixo), as páginas de cada campanha e o sitemap.
- Toda comparação usa o fuso `America/Sao_Paulo`.
- A campanha vale do primeiro minuto do início ao último minuto do dia final.
- **`/ofertas/` e `/ofertas/black-friday-2026/` são preservadas**, com os 8 registros, as datas e o canonical atuais. A Black Friday seria migrada para o novo formato, com teste de que o HTML gerado mantém o mesmo conteúdo e os mesmos metadados.

**3. Encerramento automático.** O site é estático, então o build não roda sozinho na virada do dia. A proposta tem três camadas:
- **(a) No HTML:** toda campanha mostra a data de validade por extenso, e o texto continua correto mesmo depois de vencer ("Válida até dd/mm. Depois disso, os valores são históricos").
- **(b) No navegador:** um `ofertas.js` genérico lê a data de cada campanha no próprio HTML, e não fixa a data no código. Ele move a campanha para o histórico e troca o CTA na abertura da página, na virada e quando a aba volta a ficar visível.
- **(c) Republicação agendada:** um novo build no dia seguinte ao fim de cada campanha, para que o HTML servido aos buscadores também mude.
  - O agendamento exige um *build hook* da Netlify mais um agendador (uma função agendada da Netlify ou uma ação do GitHub).
  - **Isso é uma mudança de configuração de produção, que só farei com sua autorização expressa.** Sem ela, ficam só as camadas (a) e (b), que já impedem uma oferta vencida de aparecer como vigente.

**4. Visual.**
- Vigentes: preço em destaque e selo "Válida até".
- Histórico: preço em cinza, selo "Encerrada em" e CTA "Consultar preço atual".
- Quando não houver campanha vigente, a página diz isso e oferece o orçamento.

**5. WhatsApp.**
- Vigentes: mensagem pré-preenchida com campanha, item e unidade, pedindo confirmação de preço e disponibilidade.
- Históricas: "Gostaria do preço atual de …".
- No GA4, só identificadores fixos de campanha e item, nunca o texto digitado.

**6. Dados estruturados.**
- Índice: `CollectionPage` e `ItemList`.
- Campanhas: `WebPage` e `ItemList` com descrições datadas, como hoje.
- `Offer` com `priceValidUntil` só para campanha vigente, e somente se você quiser e houver identificação clara do item. Ao vencer, o `Offer` sai e o registro histórico fica.
- Mesmo assim, o Google pode exibir um preço antigo até recolher a página de novo. Por isso a regra (a) é a principal.

## 9. Dados necessários

Sem esses dados, a matriz acima ordena por lacunas comprovadas e por hipóteses comerciais. Com eles, ordena por demanda real.

| Fonte | O que exportar | Para decidir |
|---|---|---|
| **Search Console** | Desempenho dos últimos 16 meses: **consulta × página × dispositivo** (cliques, impressões, CTR e posição) das 9 URLs desta fase, mais a home e o guia do cimento. Também a "Inspeção de URL" (canonical escolhido pelo Google) dessas páginas. Basta exportar em CSV ou planilha | Demanda real por categoria; se alvenaria e o guia do cimento disputam as mesmas buscas; se "porcelanato" ou "piso" traz impressões para revestimentos; sazonalidade das churrasqueiras |
| **GA4** | Últimos 90 dias e desde 06/12/2026, por **página de destino**: sessões, sessões engajadas, `whatsapp_click`, `quote_form_start` e `quote_request` (com `form_id` e `quote_category`), por dispositivo e origem. Também `select_content` da home por `item_id` | Quais categorias geram intenção de orçamento; quanto a home leva às categorias |
| **OpenSEO ou similar** | Volume e dificuldade, geolocalizados no Espírito Santo ou em Vila Velha, para os termos de cada categoria (lista que eu preparo) | Priorizar subcategorias e textos |
| **Perfil da Empresa no Google** | Consultas que levaram ao perfil, cliques em rota, ligações e site, horário cadastrado | SEO local e a única fonte de horário que eu poderia citar |
| **A loja** | (1) Quais famílias e marcas vende de fato em cada categoria. (2) Se vende pisos e porcelanato. (3) A regra de entrega: bairros, frete e prazo. (4) Novas fotos reais de produtos. (5) Quais categorias geram mais orçamentos no WhatsApp, mesmo de forma aproximada | Conteúdo, vitrine e as divergências do item 4.3 |

**Não tenho acesso a Search Console, GA4, OpenSEO nem ao Perfil da Empresa.** O jeito mais simples é exportar os relatórios em CSV, colocar numa pasta e me passar o caminho. Eu leio sem enviar nada para fora.

## 10. Análise independente do Codex

**Modelo e raciocínio, conferidos no registro local:**
- modelo `gpt-6.2-sol`, com `"effort":"high"` no `turn_context` da sessão `01a24da2-99ed-71e3-b8cd-79b151bf2586`, em 06/12/2026 às 20:13;
- chamado diretamente com `--effort high`;
- somente leitura, sem rede.

O Codex recebeu as perguntas, mas não as minhas conclusões.

**Pontos em que concordamos:**
- alvenaria como piloto;
- a jornada entre categoria e calculadora só funciona num sentido;
- o risco do título de revestimentos;
- as redações diferentes de entrega;
- a data fixa em `ofertas.js`;
- não usar `Offer` em preços vencidos.

**Pontos que ele acrescentou e eu conferi:**
- **Barra fixa do celular:** nas 4 categorias do modelo `cat-*`, ela leva ao formulário genérico da home.
- **Foco e link de salto:** sem o ajuste da home nas categorias.
- **`ofertas.js`:**
  - troca o texto inteiro do aviso e apaga o elemento `<time>`;
  - usa "os valores abaixo" também no índice, onde não há valores;
  - aplica a mesma data a qualquer campanha.
- **Fotos sem versões responsivas:** a da elétrica tem 222 KB.
- **Divergência no JSON-LD da alvenaria:** "Materiais de apoio" no JSON-LD e "Outros insumos" no texto visível.

**Classificação dele:**
- **P1:** a data única das ofertas, a expectativa do título de revestimentos e a redação da entrega. Nenhum desses é defeito visível hoje em produção: a Black Friday aparece corretamente como encerrada. São P1 para o planejamento.
- **P2:** a jornada de orçamento, a medição e o foco.
- **P3:** a diferenciação editorial e as fotos.

**Testes que ele rodou:** orçamento, guia da obra, busca, preservação da home e regressão de SEO (33 páginas e 412 verificações), além da auditoria do build. Todos passaram, com zero erros e zero avisos.

Esta foi a 1ª rodada. Resta uma rodada de revisão cruzada para esta etapa, que pode ser usada no plano detalhado depois da sua aprovação.

## 11. O que depende da sua aprovação

1. **Categoria piloto:** Construção e alvenaria, ou outra.
2. **Modelo de categoria (seção 7):** aprovar ou ajustar. Inclui trocar o cabeçalho das categorias pelo da home.
3. **Central de ofertas (seção 8):** aprovar o desenho e decidir se autoriza o build agendado na Netlify (camada c).
4. **Informações comerciais:** a regra de entrega e frete, se vende pisos e porcelanato, e os produtos e marcas que posso citar.
5. **Medição:** se quer distinguir a origem do clique de orçamento (topo, produto ou barra) com um parâmetro novo, sem dados pessoais.

Até lá, nenhum arquivo do site será alterado.

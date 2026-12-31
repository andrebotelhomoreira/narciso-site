# Narciso: design system do site

Direção aprovada em 23/12/2026: **Industrial Commerce** (proposta D). Substitui a direção "editorial clean" anterior, inclusive a regra que restringia fundos azuis. O histórico das propostas está em [docs/proposta-d](docs/proposta-d/README.md) e [docs/propostas-v21](docs/propostas-v21).

Público: moradores, profissionais e responsáveis por obras em Vila Velha. O site transforma interesse em pedido de orçamento pelo WhatsApp.

## A ideia

A loja acompanha a obra **da fundação ao acabamento**. Quatro regras mantêm tudo junto:

1. **Um ângulo.** O corte vem do N do logotipo: 36% da altura, sempre inclinado para a direita (`--k` e `--corte`). Só em fotos de abertura, placa de oferta e marca do menu.
2. **Uma família de letra.** Condensada em caixa alta para títulos, normal para ler e usar.
3. **Cantos retos e linhas.** Sem sombra decorativa, sem cartão arredondado.
4. **Azul é o lugar, laranja é a ação ou o dinheiro.**

## Arquivos

| Arquivo | Conteúdo | Quem carrega |
|---|---|---|
| `assets/sistema.css` | Tokens, base e componentes | Todas as páginas, por `partes/cabeca.html` |
| `assets/interna.css` | Composições por tipo de página | Todas menos a home |
| `assets/home.css` | Abertura com cinco fatias, etapas, orçamento gigante | Só a home |
| `assets/sistema.js` | Busca, lista de materiais, menu, barra do celular, botão do topo | Todas, por `partes/rodape.html` |
| `assets/site.js` | Tema, formulários, WhatsApp e GA4 | Todas. Não mudou no redesign |
| `partes/*.html` | Cabeça, topo e rodapé | Entram no build |
| `partes/faixas/*.html` | As três faixas permanentes da home | Uma por vez, escolhida em `content/loja.json` |
| `content/loja.json` | Horário, fotos reais e faixa | Build e Pages CMS ("Dados da loja") |
| `assets/fontes/` | As três fontes e a licença OFL | `sistema.css` |

**Mudar o menu ou o rodapé** é editar um arquivo só em `partes/`. As páginas guardam `<!--parte:cabeca-->`, `<!--parte:topo-->` e `<!--parte:rodape-->`; o build (`scripts/lib/partes.mjs`) insere o trecho, marca a página atual no menu e falha se faltar uma parte. Página com formulário próprio usa `<!--parte:topo orcamento="#id-do-formulario"-->`. O link de WhatsApp do topo e do rodapé leva o nome da página na mensagem; para trocar o nome, use `<!--parte:topo assunto="..."-->`.

**Largura de texto em `em`, nunca em `ch`.** A unidade `ch` muda quando a fonte termina de carregar e a página salta.

**Regra para CSS novo:** primeiro procure um componente. Se só uma página precisa, ainda assim ele entra em `interna.css`, na seção do tipo de página. Não crie `<style>` nem folha por página.

## Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--azul` | `#000062` | igual | Marca, títulos no claro |
| `--azul-fundo` | `#050642` | igual | Abertura, placa de oferta, rodapé, texto sobre laranja |
| `--laranja` | `#f26b1d` | igual | Botão principal, preço, faixa de oferta, orçamento |
| `--bg` / `--soft` / `--sheet` | `#fff` / `#eef0f6` / `#fff` | `#0a0c24` / `#141738` / `#171a40` | Fundo, apoio, formulário |
| `--ink` / `--muted` | `#141a33` / `#515973` | `#e8eaf6` / `#b0b5d0` | Texto, texto de apoio |
| `--title` | `#000062` | `#fff` | Títulos |
| `--link` | `#ad430a` | `#ffab75` | Links e números das etapas |
| `--line` / `--field` | `#cdd2e0` / `#767e97` | `#333864` / `#8c93b8` | Divisória, borda de campo |

**Superfícies.** `em-azul` e `em-laranja` trocam os papéis de tudo o que está dentro: texto, link, foco e botão. Não crie versão azul ou laranja de um componente: ponha o componente dentro da superfície.

**Regra de contraste.** Sobre laranja, texto sempre em azul fundo. Branco sobre `#f26b1d` tem 3:1 e não passa.

## Tipografia

| Papel | Fonte | Tamanho | Entrelinha |
|---|---|---|---|
| H1 | Sofia Sans Extra Condensed 800, caixa alta | `--t1` 56 a 112 px | 0,90 |
| H2 | idem | `--t2` 42 a 84 px | 0,92 |
| H3 | idem | `--t3` 29 a 36 px | 1,00 |
| Texto | Sofia Sans 400 | 18 px, 17 px no celular | 1,55 |
| Botão e rótulo | Sofia Sans 600 e 700 | 16 a 20 px | 1,20 |
| Nota | Sofia Sans 400 | 15 ou 16 px | 1,45 |

- A palavra NARCISO ao lado do logotipo continua em Barlow Condensed 800, como hoje.
- Caixa alta é feita no CSS. O HTML guarda o texto normal, que é o que buscadores e leitores de tela recebem.
- As fontes são servidas pelo próprio site. Nada vem do Google Fonts.
- As fontes de reserva no topo do arquivo têm as medidas das fontes finais, para o texto não saltar.

## Espaço e grade

`--e1` 8, `--e2` 16, `--e3` 24, `--e4` 40 px. Entre seções, `--sec` (56 a 112 px). Margem lateral `--pad` (16 a 56 px). Largura máxima `--max` 1440 px, com `.wrap`. Texto corrido até 70 caracteres por linha.

## Componentes

| Componente | Classe | Regras |
|---|---|---|
| Botão principal | `.btn .btn-main` | Um por tela. 62 px de altura |
| Botão | `.btn` | 52 px. Encolhe 3% ao toque |
| Contorno | `.btn .btn-line` | Ação secundária ao lado de um `.btn` |
| Link com seta | `.seta` | Leva a uma lista maior. A seta anda 5 px quando apontada |
| Atalho | `.ficha` | Preenche algo. Com `data-category`, escolhe a categoria do orçamento. Com `data-item`, põe ou tira o item da lista |
| Busca | `.search` | Borda de 2 px; contorno laranja quando em uso |
| Departamentos | `.deps` | Sempre à vista. No celular correm de lado |
| Menu geral | `.nav` | O que não é departamento. No celular fica no botão de menu |
| Botão alternado | `.swap` | Telefone enquanto a ação principal está na tela; botão de orçamento quando ela sai |
| Faixa com campanha | `.faixa` com `.placa` | Preço e prazo vêm de `content/campanhas/` |
| Faixa permanente | `.faixa-obra`, `.faixa-lista`, `.faixa-loja` | Entra sozinha quando a campanha termina. Nunca leva preço, prazo ou frete |
| Fatos da loja | `.loja .facts` | Endereço, horário (quando confirmado), entrega e avaliações, dentro de "A loja" |
| Mostruário | `.mostruario > .pecas` | Só foto feita na loja, sem preço legível. Cada coluna tem a largura da proporção da foto, para as três ficarem da mesma altura |
| Foto da loja | `<!--loja:foto-fachada-->`, `<!--loja:foto-interior-->` | Só com foto real em `content/loja.json`. A da fachada entra no lugar do letreiro, na visita; a do interior, embaixo do mostruário |
| Horário | `<!--loja:horario-->`, `<!--loja:horario-fato-->` | Só aparece com `horario_confirmado` ligado; o mesmo dado vai para o JSON-LD |
| Tabela de números | `table.numeros` | Continua tabela no celular. Unidade nunca em caixa alta |
| Categoria | `.cats > .cat` | Foto 4:3, nome, uma linha de texto. Área inteira clicável. Na home, em dois grupos: obra e acabamento |
| Formulário | `.sheet`, `.field`, `.picks` | Campo de 54 px, rótulo sempre visível, erro e ajuda em texto |
| Lista de leitura | `.lista` | Tipo e título, com linha acima |
| Dúvidas | `details` | Elemento nativo |

## A home, na ordem

Abertura, a loja, campanha, categorias, mostruário, orçamento, planejamento (etapas, calculadoras e guias), dúvidas e visita. Primeiro quem é a Narciso, depois o que ela tem, depois o pedido. O planejamento fica para quem ainda não está pronto para pedir.

A âncora `#orcamento` fica na ficha (`.sheet`), e não na faixa laranja: quem toca em "Pedir orçamento" cai direto no formulário, com a lista à vista.

## Rótulo das ações

| Rótulo | Destino | Ícone |
|---|---|---|
| Pedir orçamento | Formulário | nenhum |
| Chamar no WhatsApp | Conversa direta, sempre com mensagem de contexto | `icon-wa` |
| Como chegar | Rota no Google Maps | `icon-pin` |

Com vários "Chamar no WhatsApp" na mesma página, o `aria-label` diz o assunto e começa pelo texto visível. Seta é sempre `#icon-arrow`, nunca o caractere →.

## Fotografia

- Categoria sempre em 4:3. A primeira do acabamento ocupa a largura toda no celular, em 2:1.
- Fotos da loja em `assets/loja/`: recortadas para não mostrar pessoas, telefone nem etiqueta de preço.
- Abertura: cinco fatias na ordem da obra. Uma foto real do pátio, com variedade de materiais, pode substituir as cinco em `.frente` sem mexer no resto. Mínimo de 1600 px de largura.
- Sem foto gerada, sem embalagem com texto ilegível e sem legenda que sugira estoque.
- As imagens passam pelo Image CDN da Netlify com `srcset`, `width` e `height`.

## Movimento

Cada movimento responde a uma ação e dura até 0,45 s, exceto o aviso de campo preenchido.

| Onde | Para quê |
|---|---|
| Campo que acende (`.recebeu`) | Mostra onde o atalho escreveu a categoria ou o item |
| Telefone vira botão de orçamento | Mantém a ação disponível sem repetir o botão na mesma tela |
| Barra laranja no menu | Mostra o item apontado ou focado |
| Painel da busca | Liga a lista ao campo |
| Botão que encolhe | Confirma o toque |
| Foto da categoria | Mostra que a área toda é clicável |

Nenhum conteúdo começa escondido nem entra animado com a rolagem. Só dois controles reagem a ela: a barra do celular e a troca do telefone pelo botão de orçamento. Com movimento reduzido no sistema, tudo acontece sem transição.

## Larguras

| Largura | O que muda |
|---|---|
| até 559 px | Preço da oferta em cima das condições |
| até 759 px | Barra fixa de ação embaixo e topo solto. Na abertura: título, entrega, botões, fotos e só então o parágrafo |
| 760 px | Abertura em duas metades, topo fixo |
| 900 px | Categorias em quatro (obra) e três (acabamento); mostruário numa linha só |
| 1000 px | Marca, busca e ações na mesma linha; orçamento em duas colunas; etapas lado a lado (antes disso correm de lado) |
| 1240 px | Departamentos e menu geral na mesma linha, sem botão de menu |

## Páginas internas

| Tipo | Composição | Classes |
|---|---|---|
| Abertura com foto | Painel azul e uma fatia só, no ângulo do N | `.abertura.em-azul > .wrap.abertura-grade`, `.abertura-texto`, `.abertura-foto` |
| Abertura sem foto | O título ocupa a largura toda, texto e ação embaixo | `.abertura.em-azul > .wrap` |
| Categoria | "Balcão": assunto à esquerda, itens em linhas à direita | `.balcao`, `.tira`, `.vitrine`, `.tabela`, `.destaque` |
| Ofertas | Placa azul com preço grande; campanha encerrada só com contorno; preços históricos em quadro | `.campanha`, `.quadro`, `.preco`, `.placa-preco` |
| Calculadora | Medidas à esquerda, resultado em placa azul à direita, unidade gigante na abertura | `.abertura-calc[data-unidade]`, `.calc`, `.campos`, `.resultado`, `.par` |
| Artigo e guia | Leitura de até 74 caracteres, índice e chamada fixos ao lado | `.leitura`, `.texto`, `.lateral`, `.indice`, `.figura`, `.citacao` |
| Listagem de guias | O mais recente grande, os outros em três colunas | `.vitrine.guias`, `.cat.guia` |
| Loja e SEO local | O endereço em letra de título | `address`, `.local-placa` |
| Pedido com formulário | Faixa laranja com o formulário branco | `.pedido.em-laranja`, `.sheet` |
| Fecho | Faixa laranja que leva ao pedido | `.chamada.em-laranja` |

A campanha é publicada dentro de um `<div data-campanha style="display:contents">`. Por isso, não use seletor de filho direto (`>`) para estilizar o que fica dentro dela.

## O que não muda sem pedido

- Logotipo, URLs, títulos, metadados, H1, dados estruturados e canonical.
- Preço, estoque, frete, horário e avaliações: nunca inventar. Preço de campanha só em `content/campanhas/`.
- WhatsApp +55 27 99925-9494 e os eventos de medição.
- Fotos: só as reais já publicadas. Sem foto gerada.

## Antes de publicar uma mudança

1. `node scripts/build-blog.mjs`
2. Os testes de `scripts/test-*.mjs`. `test-loja-seguranca.mjs` confere CSP, cache versionado e dados da loja. O de SEO deve rodar sobre um build com data posterior às campanhas; veja [docs/homologacao/seo.md](docs/homologacao/seo.md).
3. Conferir 390, 820 e 1440 px, tema claro e escuro.

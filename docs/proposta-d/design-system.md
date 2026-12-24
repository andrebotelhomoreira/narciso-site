# Sistema de design Narciso: Industrial Commerce

Vale para a proposta D e, depois de aprovado, para as páginas internas. O código está em [fonte/sistema.css](fonte/sistema.css). O mostruário com todos os componentes, nos dois temas, abre em `http://localhost:8104/sistema/` e usa só esse arquivo.

## A ideia

A loja acompanha a obra **da fundação ao acabamento**, em ordem. Essa sequência organiza a página: as fatias de foto da abertura, as categorias, as etapas e o orçamento.

O que mantém tudo junto são quatro regras:

1. **Um ângulo.** O corte vem do N do logotipo: 36% da altura, sempre inclinado para a direita (`--k` e `--corte`). Ele aparece em três lugares: fatias da abertura, placa de oferta e marca do item de menu apontado. Em nenhum outro.
2. **Uma família de letra.** Condensada em caixa alta para títulos, normal para ler e usar.
3. **Cantos retos e linhas.** Sem sombra decorativa, sem cartão arredondado. Linhas separam, fotos seguram o peso.
4. **Azul é o lugar, laranja é a ação ou o dinheiro.** O laranja cheio cobre só a faixa de ofertas e o orçamento.

## Arquivos

| Arquivo | Conteúdo | Quem carrega |
|---|---|---|
| `sistema.css` | Tokens, base e componentes | Todas as páginas |
| `home.css` | Abertura com fatias, grade de categorias 3 + 4, letra gigante do orçamento, etapas e calculadoras | Só a home |

Página nova carrega `sistema.css` e, no máximo, um arquivo com a composição que só ela tem. Se uma segunda página precisar da mesma regra, a regra muda para `sistema.css`.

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
| Atalho | `.ficha` | Preenche algo. Com `data-category`, escolhe a categoria do orçamento |
| Busca | `.search` | Borda de 2 px; contorno laranja quando em uso |
| Departamentos | `.deps` | Sempre à vista. No celular correm de lado |
| Menu geral | `.nav` | O que não é departamento. No celular fica no botão de menu |
| Botão alternado | `.swap` | Telefone enquanto a ação principal está na tela; botão de orçamento quando ela sai |
| Faixa de oferta | `.faixa` com `.placa` | Sem oferta, a placa não existe e o texto ocupa a faixa sozinho |
| Categoria | `.cats > .cat` | Foto 4:3, nome, uma linha de texto. Área inteira clicável |
| Formulário | `.sheet`, `.field`, `.picks` | Campo de 54 px, rótulo sempre visível, erro e ajuda em texto |
| Lista de leitura | `.lista` | Tipo e título, com linha acima |
| Dúvidas | `details` | Elemento nativo |
| Página interna | `.trilha`, `.abertura`, `.texto`, `.aviso`, `.dupla`, `.grade`, `.bloco`, `.preco` | A abertura com fotos é só da home |

## Fotografia

- Categoria sempre em 4:3. A primeira ocupa a largura toda no celular, em 2:1.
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

Nada aparece com a rolagem e nenhum conteúdo começa escondido. Com movimento reduzido no sistema, tudo acontece sem transição.

## Larguras

| Largura | O que muda |
|---|---|
| até 559 px | Preço da oferta em cima das condições |
| até 759 px | Barra fixa de ação embaixo e topo solto. Na abertura: título, botão, fotos, atalhos e só então o parágrafo |
| 760 px | Abertura em duas metades, topo fixo |
| 900 px | Categorias em três grandes e quatro menores |
| 1000 px | Marca, busca e ações na mesma linha; orçamento em duas colunas |
| 1240 px | Departamentos e menu geral na mesma linha, sem botão de menu |

## Levar para as páginas internas

1. Trocar as fontes e carregar `sistema.css` no lugar de `site.css`.
2. Trocar topo e rodapé pelos da home.
3. Pôr o conteúdo em `.trilha`, `.abertura` e `.texto`.
4. Apagar o CSS próprio da página depois de conferir. Hoje são dez arquivos com cerca de 96 KB, contando `site.css`.
5. Rodar os testes do repositório e comparar o SEO da página antes e depois.

Ordem sugerida: `/ofertas/`, categorias, calculadoras, blog, Vale Encantado e tintas. Nenhuma página interna foi migrada nesta proposta. Como prova de reuso, a prévia tem `/sistema/ofertas/`: o conteúdo real de `/ofertas/` montado só com `sistema.css`, por [fonte/interna.mjs](fonte/interna.mjs). Ela tem `noindex` e não substitui a página verdadeira.

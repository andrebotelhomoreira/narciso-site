# Narciso — Direção de design e identidade do site

> Documento de contexto de design. Deve orientar futuras páginas e alterações sem substituir dados verificáveis da operação.

## Propósito

Narciso Material de Construção: loja física no Vale Encantado, Vila Velha, ES. O site apresenta categorias de materiais de obra e reforma e transforma interesse em consultas por WhatsApp. Público: moradores, profissionais e responsáveis por reformas que buscam materiais e esclarecimentos antes de se deslocar.

## Direção visual: arquitetura editorial de bairro

O visual da Narciso deve parecer sólido, profissional, clean e próximo: superfícies predominantemente claras, composição arquitetônica, fotografia real de produtos, títulos em azul, textos legíveis e CTAs diretos. Nunca parecer um marketplace genérico nem uma loja de luxo desconectada do setor de construção.

A assinatura visual se apoia no **N de tijolos** da logomarca, em linhas de projeto e no contraste controlado entre azul profundo e laranja.

### Tokens da marca

- **Azul Narciso** `#000062`: primário e blocos institucionais.
- **Azul profundo** `#050642`: hero, orçamento, rodapé e contraste.
- **Laranja da marca** `#F26B1D`: logotipo, detalhes, filetes e destaques gráficos. Para botões com texto branco usar `#BF4D10`, que garante contraste maior; para pequenos textos coloridos sobre fundo claro usar `#B3480D`.
- **Branco** `#FFFFFF`: superfícies de leitura e formulários.
- **Cinza técnico claro** `#F6F7FA`: fundo de seções e respiro. Evitar blocos grandes em azul; alternar branco e cinza claro.
- **Tinta escura** `#11172D`: texto sobre superfícies claras.

A fonte de títulos é **Barlow Condensed**, com caixa alta quando apropriado. A fonte de corpo e controles é **IBM Plex Sans**. Não adicionar novas famílias web sem necessidade mensurada.

### Composição

- Cabeçalho de navegação estável, com logo original e orçamento visível.
- Home com manchete azul sobre fundo claro à esquerda e foto real à direita, inclusive no mobile. Não usar hero azul integral.
- Faixa de benefícios em fundo neutro, com ícones e informações comprovadas.
- Categorias apresentadas com fotos de produtos reais, tamanho generoso e respiro editorial.
- Blocos explicativos com linhas discretas e hierarquia clara; usar laranja como guia, não decoração indiscriminada.
- Bloco de orçamento sobre fundo cinza claro, texto escuro e formulário branco, com destaque por borda superior laranja e WhatsApp como ação principal.
- Azul intenso concentrado no logotipo, títulos, alguns detalhes e no rodapé; preservar o azul profundo no rodapé como assinatura institucional.
- Animações discretas; respeitar preferência de movimento reduzido.

### Comportamento / produção

- **Mobile-first:** texto e imagens sem cortes de informação importante; menus e botões tocáveis; CTA fixo na base somente quando não encobrir conteúdo.
- **Acessibilidade:** teclado e foco visível, contraste adequado, rótulos nos campos, sem navegação apenas por hover.
- **Performance:** priorizar HTML/CSS/JS nativos; reutilizar imagens WebP existentes, manter `width`/`height`, `loading="lazy"` em mídia fora da dobra; evitar novas bibliotecas e fontes desnecessárias.
- **Tema claro e escuro:** respeitar tokens sem modificar imagem e logo originais.
- **SEO:** preservar URL, title, metas, heading H1, dados estruturados, canonical e sitemap. Alteração visual não deve causar mudanças inadvertidas de SEO.
- **Comércio real:** não inventar preços, estoque, entrega, avaliações, frete, horário ou categorias sem confirmação. Preferir "consultar disponibilidade" a alegações vagas.
- **WhatsApp:** +55 27 99925-9494. Preservar links e instrumentos de medição já existentes.
- **Marca:** nunca redesenhar o logo N sem pedido explícito.

## Regra editorial de cores — aprovada após revisão de mobile

As capturas mobile mostraram excesso de blocos azuis, especialmente no hero e no orçamento. A partir desta revisão, a preferência da marca é por um visual **mais claro e clean**, com o azul utilizado em pontos de identificação, não como cor de fundo dominante. Não voltar a pintar seções inteiras de azul sem necessidade visual clara. A prioridade é: página clara, fotos reais, tipografia expressiva em azul, CTA laranja de alto contraste e rodapé azul.

O design é compartilhado entre Home, categorias, blog, Vale Encantado e tintas. Regras gerais estão no final de `assets/site.css` sob **NARCISO — CLEAN VISUAL 2026**; as páginas com CSS próprio possuem complementos locais com a marca **NARCISO CLEAN**.

## Implementação

- Origem dos tokens e do design compartilhado: `assets/site.css` (seção `NARCISO DESIGN SYSTEM — EVOLUÇÃO PREMIUM 2026`).
- Páginas locais e editoriais possuem CSS complementar próprio. Não reimplementar cabeçalho, tipografia e botões em cada uma.
- Projeto estático publicado a partir da branch `main` do repositório `andrebotelhomoreira/narciso-site` pelo Netlify.
- Domínio oficial: `https://narcisomaterial.com.br/`.

## Lista de verificação para próximas mudanças

1. Conferir branch/commit atuais e estilos globais.
2. Preservar logo, conteúdo editorial e SEO existente.
3. Verificar desktop e mobile (320, 375, 768, 1024, 1440 px), menu, formulários, contraste, foco e tema escuro.
4. Confirmar CSS, imagens e JS do site inteiro após deploy; evitar substituir a árvore do GitHub por apenas arquivos modificados.
5. Conferir o commit publicado e status pronto no Netlify; não declarar inspeção visual se não houve.

## Home 2027 (fase 2): componentes e regras

A home combina três direções: **Prancheta de obra** (identidade e arquitetura da informação, com linhas de projeto e percurso por etapas), **Balcão do bairro** (orçamento sempre a um toque) e **Vitrine real** (fotos reais com recorte padronizado). Os estilos ficam em `assets/home.css`, carregado só pela home e com escopo `body.home`. Os componentes usam o prefixo `hx-` e reaproveitam os tokens, botões, cabeçalho e rodapé de `assets/site.css`. As demais páginas não mudam.

### Tokens da home

| Token | Uso |
|---|---|
| `--hx-title` | Títulos: `#000062` no claro e `#eef0ff` no escuro |
| `--hx-accent` | Pequenos textos de destaque: `#B3480D` no claro e `#FFAE79` no escuro |
| `--hx-action` / `.btn-orange` | Botões com texto branco: `#BF4D10` |
| `--hx-orange` | Filetes, marcadores e ícones: `#F26B1D`, nunca em texto pequeno. No tema escuro, também o "Vila Velha." do H1; no claro ele usa `--hx-action`, com contraste de 4,9:1 |
| `--hx-grid` | Quadriculado de projeto do hero, em 32 px e com baixa opacidade |
| `--hx-s1` a `--hx-s6` | Espaçamentos de 8, 16, 24, 32, 48 e 72 px |

### Tipografia

| Elemento | Fonte e tamanho |
|---|---|
| Títulos | Barlow Condensed 800, em caixa alta |
| H1 | `clamp(48px, 6.2vw, 96px)` |
| H2 de seção | `clamp(40px, 4.6vw, 68px)` |
| Títulos de card | 22 a 32 px |
| Corpo | IBM Plex Sans, 13,5 a 16 px, com entrelinha de 1,6 a 1,8 |
| Rótulos (kicker, eyebrow) | 10 px, em caixa alta, com espaçamento de 0,14 em |

### Componentes

- **Cabeçalho:** a mesma estrutura das outras páginas, com a busca entre o logo e a navegação. A busca roda no navegador, sobre uma lista fixa de páginas que fica em `assets/home.js`. O campo não tem `name`, e o texto digitado não sai do navegador. Sem JavaScript, o botão leva a `/materiais/`. A faixa de categorias (`.hx-catbar`) fica fora do cabeçalho fixo e, no celular, rola na horizontal.
- **Hero (`.hx-hero`):**
  - fundo claro com quadriculado, H1 azul, CTA laranja e atalhos de orçamento (`.hx-chip`) que preenchem a categoria do formulário;
  - os atalhos usam só valores existentes no `<select>`;
  - a foto real tem moldura laranja deslocada e etiqueta azul profunda;
  - no celular, o texto e o CTA vêm antes da foto.
- **Faixa de confiança (`.hx-trust`):** só fatos verificáveis. "Entrega sem frete" sempre vem acompanhada da ressalva "nos bairros atendidos".
- **Vitrine de categorias (`.hx-cat`):**
  - fotos em 4:5, ou 16:11 no destaque em mobile;
  - a imagem é decorativa (`alt=""`) e o link dela fica fora da ordem de tabulação;
  - o link textual e o "Pedir orçamento" continuam acessíveis;
  - o card de destaque (`.hx-cat--wide`) ocupa duas colunas;
  - o bloco escuro "Todas as categorias" fecha a grade.
- **Etapas da obra (`.hx-steps`):** linha de projeto com marcadores laranja e quatro etapas. Cada uma liga a categoria, a calculadora e o guia pertinentes. Links de calculadora e de guia recebem os prefixos "Calcular ·" e "Guia ·".
- **Calculadoras (`.hx-calcs`):** cartões com filete laranja à esquerda.
- **Ofertas (`.hx-offers`):** faixa discreta que leva a `/ofertas/`, sem preços nem promessa de campanha vigente.
- **Guias (`.hx-guide-list`):** grade editorial com borda fina.
- **Rodapé:** marca e CTA no topo, seguidos de quatro colunas (Explore, Categorias, Planejar a obra, Contato).

### Foco e alvos de toque

- Contorno de foco de 3 px em `--hx-accent`, ou `#FFAE79` nos fundos azuis e no tema escuro, sempre com contraste mínimo de 3:1.
- Nas listas com rolagem, o contorno é interno.
- Links e botões têm no mínimo 24 px de altura; nos menus e cards, 40 a 44 px.

### Fotografia

- **Proporção:** 4:5 nos cartões e no hero desktop, 16:10 no hero mobile.
- **Recorte:** `object-fit: cover`, com o produto no terço central.
- **Tamanhos:** usar a Image CDN da Netlify (`/.netlify/images?url=…&w=…&fm=webp&q=72`) com `srcset`, `sizes`, `width` e `height`. Só a imagem do hero usa `fetchpriority="high"` e preload. Quando houver preload, ele repete os mesmos candidatos e tamanhos do `<img>`.
- **Novas fotos:** produto real, fundo limpo, luz uniforme, sem texto sobreposto. Entregar no mínimo 1200 px no lado maior.

### Medição

Os links com `data-track` (`category`, `stage`, `calculator`, `guide`, `offer` ou `search_result`) geram `select_content` pelo `track()` de `assets/site.js`. O `item_id` é o destino do próprio link: uma rota do site, como `/materiais/hidraulica/`, ou uma âncora da página, como `orcamento`. Esses eventos medem navegação. Nunca devem ser lidos como intenção de compra, e nunca levam texto digitado.

### Testes da home

`node scripts/test-home-preservacao.mjs` exige que a home mantenha os metadados, o JSON-LD, o H1 e todos os títulos, links internos, links de WhatsApp e âncoras de antes do redesign. A home pode ganhar conteúdo, mas não pode perder.

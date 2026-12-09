# Narciso — Direção de design e identidade do site

> Documento de contexto de design. Deve orientar futuras páginas e alterações sem substituir dados verificáveis da operação.

> **Padrão vigente:** o [Design System Narciso — Direção A](#design-system-narciso--direção-a-balcão-digital-aprovada-em-07122026), aprovado em 07/12/2026, orienta as próximas etapas. Por enquanto ele está aplicado só na home. As seções "Direção visual" a "Implementação" descrevem o padrão anterior, ainda usado nas páginas internas até a migração de cada uma.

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

## Design System Narciso — Direção A "Balcão digital" (aprovada em 07/12/2026)

Padrão visual aprovado pelo dono do site após a revisão das capturas do PR #17. **Hoje vale só para a home** (`index.html`, `assets/home.css`, `assets/home.js`). As páginas internas continuam no padrão anterior, descrito nas seções acima, até serem migradas em etapas próprias. Não aplicar este padrão a outras páginas sem pedido explícito.

Caráter: varejo comercial contemporâneo, de balcão de bairro. Página clara, vitrine organizada em grade uniforme, fotos reais dos produtos, azul Narciso nos títulos e na identidade, laranja só para ação e destaque. Densidade de loja (muita informação útil, bem agrupada), sem aparência de marketplace genérico.

### Princípios

1. **Orçamento a um toque, sem gritar.** Cada dobra tem um caminho para o orçamento, mas a página não repete o mesmo botão lado a lado.
2. **A vitrine vem cedo.** No celular, as categorias aparecem logo depois do hero.
3. **Grade uniforme.** Cartões do mesmo tipo têm o mesmo tamanho, a mesma proporção de foto e a mesma estrutura.
4. **Fatos, não promessas.** Só informações confirmadas pela loja (ver "Comércio real", acima).
5. **Mesma ordem para todos.** A ordem do HTML é a ordem visual, nos dois temas e em todas as larguras. Não usar `order` nem posicionamento para reordenar conteúdo lido ou focável.
6. **Funciona sem JavaScript.** Controles que dependem de script ficam ocultos sem ele; o conteúdo e os links continuam acessíveis.

### Cores (tokens em `:root` e `[data-theme="dark"]`)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--bg` | `#ffffff` | `#0c0f1f` | Fundo da página |
| `--bg-2` | `#f3f4f7` | `#11152a` | Seções alternadas (`.sec--tint`), faixa de departamentos, campo de busca |
| `--bg-3` | `#eceef4` | `#171c36` | Fundo de ícones e etiquetas |
| `--card` | `#ffffff` | `#151a32` | Cartões, cabeçalho, painéis |
| `--line` / `--line-2` | `#e1e4ea` / `#cfd3dd` | `#252b4a` / `#343b60` | Bordas de cartão / bordas de controle e hover |
| `--field` | `#7d8298` | `#6f7699` | Borda dos campos de formulário e da busca (contraste mínimo de 3:1) |
| `--ink` / `--ink-2` / `--ink-3` | `#10142b` / `#4a5068` / `#5c6278` | `#eceef7` / `#b1b6cc` / `#8d93ad` | Texto principal / secundário / notas e placeholders |
| `--title` | `#000062` | `#f2f3fb` | Títulos e ícones de identidade |
| `--navy` | `#000062` | `#07093a` | Linha superior, botão "Todas as categorias", cartão "Todas", rodapé |
| `--orange` | `#f26b1d` | `#f26b1d` | Filetes, ícones, contorno de foco. Nunca em texto pequeno |
| `--cta` / `--cta-h` | `#bf4d10` / `#a1400c` | `#c4510f` / `#a8450c` | Botões de ação com texto branco (WhatsApp, orçamento, busca) |
| `--accent` | `#b3480d` | `#ffa56e` | Pequenos textos de destaque: kicker, links "Ver categoria", setas |
| `--hero` | `#eef0f7` | `#151a34` | Fundo do bloco principal do hero |
| `--offer` | `#fff1e7` | `#26190f` | Faixa de ofertas e selo de etapa |

Regras: o laranja de ação é sempre `--cta`, inclusive nos botões de WhatsApp (o verde do WhatsApp não entra no sistema); azul em blocos grandes só no rodapé e em cartões de destaque pontuais; nos fundos azuis, links usam `#ffb48a` e textos secundários `#c9cdf0`; o sucesso (marcadores de checagem) usa `#1f8f4e` com ícone branco.

### Tipografia

| Elemento | Especificação |
|---|---|
| Família | **Archivo** (Google Fonts, eixos `wdth` 87–100 e `wght` 400–800) em texto, títulos e controles |
| Assinatura "NARCISO" | **Barlow Condensed 800**, caixa alta, só no logotipo textual (`.brand-txt strong`), igual ao restante do site |
| H1 do hero | 800, `clamp(32px, 1.6vw + 20px, 46px)`, entrelinha 1,04, largura máxima 14ch; 32 px no celular e 29 px até 380 px |
| H2 de seção | 780, `clamp(26px, 1.1vw + 18px, 34px)`, entrelinha 1,1 |
| Títulos (todos) | `font-variation-settings: 'wdth' 88`, `letter-spacing: -.012em`, cor `--title` |
| Título de cartão | 18 px / 720 (16 px no celular); etapas 19 px; orçamento rápido 22 px / 750 |
| Corpo | 16 px, entrelinha 1,55; texto de abertura (lede) 16,5 px; textos de cartão 14–14,5 px |
| Kicker | 12,5 px, 700, caixa alta, `letter-spacing: .09em`, cor `--accent`, 8 px acima do título |
| Notas | 13–14 px, cor `--ink-3` |

Não acrescentar famílias nem pesos fora da faixa carregada.

### Espaçamento, raios e grade

- **Contêiner:** `.wrap` = `min(1280px, 100% - 48px)`; no celular, `100% - 32px`.
- **Seções:** `.sec` com 64 px verticais (44 px no celular); cabeçalho de seção (`.sec-head`) com 28 px abaixo (20 px no celular) e o link "Ver todos" alinhado à direita (abaixo do texto no celular).
- **Escala de espaços em uso:** 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 48, 56, 64 px. Preferir 8/16/24/32 em componentes novos.
- **Raios:** `--r` 12 px (cartões), `--r-lg` 16 px (hero, orçamento, ofertas), 10 px (botões, campos, ícones), 8 px (itens de painel), 999 px (chips e pílulas).
- **Sombra:** `--shadow` só em elementos sobre a página (painéis, cartão de orçamento, hover de cartão). Cartões em repouso usam só borda.
- **Pontos de quebra:** 1180 px (cabeçalho compacto, calculadoras roláveis), 1000 px (tablet: grades em 2 colunas, hero empilhado), 760 px (celular), 380 px (celular estreito). Há também regras para 1001 px ou mais.

| Grade | > 1000 px | 761–1000 px | ≤ 760 px |
|---|---|---|---|
| Categorias (`.cats`) | 4 colunas, 16 px | 2 colunas | 2 colunas, 10 px |
| Etapas (`.stages`) | 4 | 2 | 1 |
| Calculadoras (`.calcs`) | 5 (carrossel até 1180 px se faltar espaço) | carrossel, 3,35 cartões à vista | carrossel de borda a borda, 2,3 cartões à vista |
| Guias (`.guides`) | 3 | 2 | 1 |
| Faixa de confiança (`.trust`) | 4 | 2 | 2 |
| Painel de departamentos | 4 | 2 | 1 |
| Rodapé | 4 colunas | 2 colunas | grupos expansíveis |

### Botões e links

- **`.btn`**: altura mínima de 46 px, padding horizontal de 20 px, raio de 10 px, Archivo 650 a 15,5 px, ícone de 1,15 em à esquerda. Sem quebra de linha.
- **Variantes:** `.btn-cta` (ação: fundo `--cta`, texto branco, hover `--cta-h`), `.btn-ghost` (secundário: borda `--line-2`, hover em `--ink`), `.btn-dark` (azul, usado em ofertas), `.btn-block` (largura total), `.btn-lg` (54 px, envio do formulário).
- **Uma ação primária por bloco.** No desktop, o hero mostra o card de orçamento rápido e esconde o botão laranja duplicado do texto; do tablet para baixo, o botão "Pedir orçamento" volta para a primeira dobra.
- **`.link`**: texto `--accent` 650 com seta, para "Ver todas as calculadoras" e equivalentes.
- **`.chip`**: pílula de 36 px com borda `--line-2`. Os chips do orçamento rápido preenchem a categoria do formulário (`data-category`, só com valores existentes no `<select>`).
- **Ícones:** SVG em linha do sprite do `index.html` (`<use href="#i-…">`), traço de 2 px, sempre `aria-hidden="true"`.

### Cartões

- **Categoria (`.cat`):** foto 4:3 com `object-fit: cover` (link da foto fora da tabulação e `alt=""`), título com o link principal, descrição sempre visível, rodapé com "Ver categoria" e a pílula "Orçar". O cartão final "Todas as categorias" (`.cat--all`) é azul e fecha a grade.
- **Etapa (`.stages li`):** selo "Etapa N" sobre `--offer`, título, texto e lista de links (categoria, calculadora, guia) com seta.
- **Calculadora (`.calcs a`):** ícone em quadro `--bg-3`, nome, descrição e "Calcular".
- **Guia (`.guides a`):** etiqueta de tema, título e "Ler guia".
- **Contato (`.ccard`):** ícone laranja, rótulo e valor; `.ccard--dark` azul para o fechamento.
- **Informação (`.inform`):** filete laranja à esquerda, usado para "O que informar no orçamento".
- **Estados:** hover só muda borda, sombra ou um leve deslocamento (−2 px nas calculadoras). Nada depende só de hover.

### Formulários

- **Rótulo** visível acima do campo (14 px, 650). Todos os campos têm `<label for>`.
- **Campos:** altura mínima de 48 px, padding 11 × 14 px, borda de 1,5 px em `--field`, raio de 10 px, fundo `--bg`, fonte de 16 px (evita zoom no iOS). Área de texto com 128 px.
- **Foco:** borda `--cta`, halo laranja suave e contorno de 3 px em `--orange`.
- **Placeholder:** `--ink-3`, opacidade 1. Nota de privacidade centralizada abaixo do botão.
- **Envio:** o `site.js` monta a mensagem e abre o WhatsApp. Nenhum dado é armazenado e o GA4 não recebe o conteúdo digitado.

### Cabeçalho (não fixo)

- **Linha superior (`.topline`):** azul, com endereço, entrega (com ressalva) e telefone. No celular, só o telefone.
- **Barra principal (`.hd`):** logo, busca, atalhos (Calculadoras, Guias, A loja), botão de tema e "Pedir orçamento". Até 1180 px os atalhos perdem o texto; até 1000 px saem e a busca desce para uma linha inteira.
- **Celular:** botão de menu, logo, tema e ícone de WhatsApp; busca em linha inteira; faixa de categorias em pílulas roláveis, com o botão de grade que abre o painel.
- **Faixa de departamentos (`.dept`):** botão azul "Todas as categorias" (abre o painel em grade, fecha com Esc, clique fora ou saída do foco), links de categoria e, à direita, Etapas e Ofertas. A faixa rola quando falta espaço, com máscara no fim e contorno de foco interno.
- **Menu do celular (`#mainNav`):** gaveta lateral com fundo escurecido. O resto da página fica inerte enquanto ela está aberta, e o foco volta ao botão ao fechar.
- **Busca:** lista fixa de páginas em `assets/home.js`, no próprio navegador. O campo não tem `name` e o texto não sai do navegador. Os resultados abrem em painel sob o campo, com setas, Esc e Enter. Sem JavaScript, leva a `/materiais/`.
- **Cabeçalho fixo:** não usar nesta etapa.

### Hero e orçamento rápido

- **Desktop (> 1000 px):** bloco `--hero` com texto e foto lado a lado, mais o card de orçamento rápido (`#quickQuote`, 360 px; 320 px até 1180 px) com filete laranja no topo, chips de categoria e "Montar meu orçamento".
- **Tablet (761–1000 px):** o card fica abaixo do hero, em largura total.
- **Celular (≤ 760 px):** hero com texto, os dois botões ("Pedir orçamento" e "Ver categorias") e a foto 16:9. O card de orçamento rápido vem **depois da vitrine**, dentro de `#qqSlot`.
  - O próprio elemento é movido por um script em linha, e a classe `qq-late`, aplicada no `<head>`, esconde o card no hero até a mudança, sem deslocar a primeira dobra.
  - O `home.js` devolve o card ao hero quando a largura passa de 760 px. Se o foco estava no card, ele continua no mesmo controle, e a página rola até ele.
  - Sem JavaScript, o card fica no hero.

### Barra do celular e botão flutuante

- **Celular, até 760 px (`.mbar`):** barra inferior compacta com "Categorias" e "Pedir orçamento". Respeita `env(safe-area-inset-bottom)`, e o rodapé reserva espaço para ela.
- **Tablet e desktop, a partir de 761 px (`.wa-fab`):** botão redondo de 54 px na cor `--cta`, com ícone de WhatsApp, a 20 px das bordas e respeitando as áreas seguras. O destino e a mensagem são os mesmos do antigo `.floating-wa`.
- **Quando aparecem** (`assets/home.js`, calculado a cada rolagem, sempre em proporção da **altura** da janela):
  - só depois que a borda inferior do hero passa pelo topo da tela;
  - somem quando o formulário `#orcamento` ocupa 15% ou mais da altura da janela;
  - somem com a busca ou o painel de categorias abertos;
  - a barra some quando uma área com `data-hide-bar` (vitrine, card de orçamento rápido e contato) ocupa a faixa central da tela, de 35% a 65% da altura. Ela pode cobrir a borda de uma dessas áreas enquanto a área ainda não chegou à faixa central;
  - o botão some sempre que uma área com `data-hide-fab` (contato e rodapé) cruza a faixa do canto dele, de 82 px a 12 px acima da borda inferior da tela. Essa faixa corresponde aos 54 px do botão, à margem de 20 px e a 8 px de folga de cada lado. Na vitrine, `data-hide-fab="estreito"` vale abaixo de 1428 px, quando a margem lateral não comporta o botão inteiro.
- **Acessibilidade:**
  - **Barra oculta:** fica `visibility: hidden` e `inert`, e também inerte com o menu aberto. Ela não se esconde sobre o rodapé, então é alcançável pelo Tab ao fim da página.
  - **Botão oculto:** fica transparente e sem clique, mas continua na ordem do Tab, logo depois do rodapé, e reaparece ao receber foco, como um link de "pular para".
  - **Foco e rolagem:** o foco mantém o controle visível só até a próxima rolagem. Se, depois dela, a regra de ocultação estiver satisfeita, inclusive na rolagem do próprio link "Pedir orçamento" até o formulário, o foco sai do controle e ele se oculta.
  - **Menus e busca:** resultados da busca e o painel de categorias abertos ocultam os dois. Com o menu do celular aberto, a barra fica inerte, sob o fundo escurecido e a gaveta.
- **Medição:** cliques em `wa.me` geram `whatsapp_click` pelo `site.js`.

### Rodapé

- **Estrutura:** fundo `--navy` (`#07082a` no tema escuro). No topo, marca, frase e "Pedir orçamento"; abaixo, quatro grupos (Explore, Categorias, Planejar a obra, Contato com ícones sociais) e a linha final com o ano.
- **Grupos:** cada um é um `<details class="ft-group" open>` nativo com `<summary><h3>…</h3></summary>`. O HTML traz todos abertos, então tudo fica visível sem JavaScript.
- **Desktop:** com JavaScript, os grupos ficam sempre abertos, o título não recolhe e sai da ordem de tabulação. Sem JavaScript, o `summary` continua um controle nativo, com mouse e teclado.
- **Celular:** o `home.js` fecha os grupos ao carregar, e cada um vira uma linha de 52 px com "+" / "–", aberta e fechada com clique, Enter ou Espaço. Ao passar para o celular, o grupo que contém o foco continua aberto. Todos os links continuam no HTML.
- **Semântica:** o `h3` fica dentro do `summary`, o que o HTML permite. O Chrome expõe os quatro títulos como heading. Conferir com leitores de tela reais antes de reutilizar o padrão.

### Tema escuro

- **Como funciona:** os mesmos componentes, com os tokens de `[data-theme="dark"]`. O `site.js` controla o tema pelo `#themeButton` e guarda a escolha.
- **Ajustes próprios:** azuis de destaque mais claros (`#262c5c`, `#1d2250`, `#2a3060`) e o rodapé em `#07082a`.
- **Imagens e logo:** não mudam.

### Foco, toque e movimento

- **Foco:** contorno de 3 px em `--orange`, a 2 px do elemento. Em listas com rolagem (faixa de departamentos, grupos do rodapé), o contorno é interno (`outline-offset: -3px`).
- **Carrossel de calculadoras:** ao receber foco pelo teclado, o cartão é trazido inteiro para a tela.
- **Alvos de toque:** mínimo de 24 px em links de texto; 40 a 46 px em botões, ícones e linhas de menu.
- **Movimento:** transições de 0,15 a 0,25 s. Com `prefers-reduced-motion`, sem animação e sem rolagem suave.

### Fotografia

- **Proporção:** 4:3 nos cartões de categoria; 16:9 no hero do celular; no desktop, recorte livre que preenche o bloco do hero.
- **Imagens:** servidas pela Image CDN da Netlify (`/.netlify/images?url=…&w=…&fm=webp&q=72`), com `srcset` de 320, 480 e 720 px nos cartões e `sizes` medido para cada faixa de largura.
- **Hero:** só ele usa `fetchpriority="high"` e preload, com os mesmos candidatos e tamanhos do `<img>`.
- **Legenda:** a descrição de cada categoria identifica o produto da foto ("Na foto: …") e não promete estoque; a nota da vitrine lembra que preço e estoque são confirmados no orçamento.

### Medição

- **Navegação:** links com `data-track` (`category`, `stage`, `calculator`, `guide`, `offer`, `search_result`) geram `select_content` pelo `track()` do `assets/site.js`, com o destino do link como `item_id`.
- **Contato e orçamento:** WhatsApp, e-mail, rotas e formulários têm eventos próprios (`whatsapp_click`, `contact_click`, `click_directions`, `quote_form_start`, `quote_request`).
- **Limites:** nunca enviar texto digitado nem dados pessoais. A medição fica desligada fora do domínio de produção.

### Testes da home

- **Testes do repositório:**
  - `node scripts/test-home-preservacao.mjs` exige que a home mantenha metadados, JSON-LD, H1, títulos, links internos, links de WhatsApp e âncoras.
  - `node scripts/test-home-busca.mjs` cobre a busca.
  - `node scripts/test-seo-regression.mjs` compara todas as páginas com `tests/seo-baseline.json`. Mudanças intencionais entram em `approvedChanges`, com o motivo.
- **Antes de publicar uma mudança visual na home:**
  - verificar 360, 390, 768, 1000, 1024, 1180 e 1440 px nos dois temas;
  - percorrer menu, painel, busca, formulário, barra do celular e botão flutuante pelo teclado;
  - conferir a página sem JavaScript.

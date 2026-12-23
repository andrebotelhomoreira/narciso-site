# Home V2.1: três propostas

22/12/2026. Trabalho local na branch `redesign-home-v2`. Nada foi publicado, enviado ao GitHub nem mesclado. A home da V2 na raiz do projeto continua igual.

## Como abrir

```powershell
node docs/propostas-v21/montar.mjs
```

| Proposta | Endereço local |
|---|---|
| A · Industrial Premium | http://localhost:8101 |
| B · Comercial Contemporânea | http://localhost:8102 |
| C · Autoral Nexofaro | http://localhost:8103 |

Cada uma é um build completo do site em pasta própria (`.previa/`, fora do Git). Só a home muda: comparadas com a V2, as páginas internas saem idênticas arquivo por arquivo. Localmente as fotos aparecem em tamanho original; em produção a Netlify as reduz.

## Recomendação

**Estrutura da B, com a assinatura visual da C e os títulos da A.** Minha avaliação e a do Codex coincidem nesse ponto.

- **B como base:** é onde se encontra material mais rápido. Tem busca dominante, setores no menu, oferta ao lado da abertura e a menor altura de página. Sozinha, porém, ainda parece um varejista qualquer.
- **Da C, o ângulo do N:** a faixa laranja e azul da oferta e o corte da foto vêm do logotipo e dos anúncios da própria loja. É o que faz a página ser da Narciso.
- **Da A, a condensada em caixa alta:** nos títulos e nos preços. Lembra placa e embalagem, e evita o ar de estúdio que a serifa da C traz.

Essa combinação **ainda não foi construída**. Se a escolha for uma proposta pura, a ordem é B, C, A.

## As propostas

| | A · Industrial Premium | B · Comercial Contemporânea | C · Autoral Nexofaro |
|---|---|---|---|
| Letra | Sofia Sans Extra Condensed e Sofia Sans | Rubik | Bitter e Barlow |
| Abertura | Título na largura toda, foto da furadeira | Painel com foto, oferta ao lado, orçamento rápido | Foto de cimento cortada no ângulo do N |
| Categorias | Lista grande; a foto acompanha o item apontado | Oito cartões iguais | Mosaico com etiquetas inclinadas |
| Orçamento | Bloco laranja | Formulário em duas colunas | Bloco azul, título em degraus |
| Ponto fraco | A furadeira fala de ferramenta, não da loja toda | Pouca identidade própria | Alguns trechos priorizam a composição |

Capturas em [`capturas/`](capturas): página inteira, celular e desktop, claro e escuro. Comparativos: [abertura no desktop](capturas/comparativo-desktop-abertura.webp), [abertura no celular](capturas/comparativo-celular-abertura.webp), [página inteira](capturas/comparativo-pagina-inteira.webp), [tema escuro e oferta vencida](capturas/comparativo-escuro-e-oferta-vencida.webp).

## Botões: uma ação por vez

- "Pedir orçamento" aparece uma vez por tela. O topo mostra o telefone enquanto o botão da abertura ou o formulário está visível; depois, vira o botão.
- Saíram o botão do rodapé, os seis "Pedir orçamento" das categorias e a segunda chamada da oferta no topo.
- **Efeito colateral:** aqueles links das categorias já preenchiam o campo "Categoria" do formulário. Na B, os atalhos de orçamento rápido fazem isso; na A e na C, a pessoa escolhe no formulário.
- No celular, "Falar no WhatsApp" ocupa o lugar de "Ver categorias", porque o telefone do topo não aparece ali.

## Skills e referências

| Fonte | O que foi aplicado |
|---|---|
| Taste Design | Um assunto dominante na abertura; mudança de escala entre seções; sem etiquetas decorativas |
| Impeccable | Detector nas três versões finais. Corrigida a entrelinha; o restante eram alarmes falsos (respiro no elemento interno, sombra do menu) |
| UI UX Pro Max | Busca de pares de letras e padrões de loja; a paleta verde sugerida foi descartada |
| Emil Kowalski | Resposta ao toque, transições curtas; animação ao carregar só em um detalhe da C, desligada para quem prefere menos movimento |
| Meng To | Referências de composição editorial e industrial |
| GSAP | Lida e **não usada**: todo o movimento cabe em CSS, e a biblioteca só somaria peso |

Sites observados: Telhanorte (busca e barra de categorias), Hilti (chamada principal com promoções ao lado), Dinesen (assunto único) e Portobello (foto grande, pouco texto). Leroy Merlin, Screwfix e Selco bloquearam o acesso automático e não foram analisados. Nenhum layout, texto ou imagem foi copiado.

## Testes

| Verificação | A | B | C |
|---|---|---|---|
| Navegador: 8 larguras × 2 temas, axe, teclado, busca, WhatsApp, oferta válida e vencida, sem JavaScript | 55 de 55 | 56 de 56 | 56 de 56 |
| Guia da Obra, busca, preservação da home, orçamento e eventos | passam | passam | passam |
| Regressão de SEO | 21 diferenças | 21 diferenças | 21 diferenças |

Das 21 diferenças, **18 são herdadas da `main`** e 3 são da home (ordem dos títulos, texto e links repetidos). Estão em [divergencias-seo.md](divergencias-seo.md); **nenhuma foi aprovada**. O código do GA4 não mudou. Os links de setor da B usam o evento de categoria que já existia. Nenhum evento de teste foi enviado.

### Lighthouse

Medianas de rodadas alternadas entre os sites, no mesmo computador e com o GA4 bloqueado. V2 e propostas rodam em servidor local que imita a Netlify; a produção vem pela internet, então serve só de referência. Boas práticas e SEO: 100 em todos.

**Celular, 5 rodadas**

| | Desempenho (mín–máx) | Acessibilidade | LCP | Bloqueio | Deslocamento | Peso |
|---|---|---|---|---|---|---|
| Produção atual | 77 (70–80) | 97 | 1,90 s | 952 ms | 0,000 | 348 KB |
| V2 | 78 (65–89) | 100 | 2,08 s | 839 ms | 0,000 | 336 KB |
| **A** | 81 (73–85) | 100 | 1,62 s | 777 ms | 0,000 | 229 KB |
| **B** | 81 (79–95) | 100 | 1,65 s | 734 ms | 0,000 | 207 KB |
| **C** | 73 (70–94) | 100 | 2,30 s | 1244 ms | 0,000 | 331 KB |

**Desktop, 3 rodadas**

| | Desempenho (mín–máx) | Acessibilidade | LCP | Bloqueio | Deslocamento | Peso |
|---|---|---|---|---|---|---|
| Produção atual | 94 (86–98) | 100 | 0,73 s | 80 ms | 0,056 | 332 KB |
| V2 | 90 (79–98) | 100 | 0,70 s | 207 ms | 0,002 | 395 KB |
| **A** | 96 (77–100) | 100 | 0,52 s | 161 ms | 0,009 | 317 KB |
| **B** | 97 (91–98) | 100 | 0,50 s | 128 ms | 0,051 | 226 KB |
| **C** | 91 (88–95) | 100 | 0,56 s | 238 ms | 0,001 | 409 KB |

O antivírus do Windows ocupou o processador durante parte das medições. Isso derrubou a nota de todos, inclusive da produção, e explica a faixa larga: diferenças de poucos pontos não significam nada. O que se repete é que **B e A são mais leves e abrem mais rápido no celular, e a C é a mais pesada das três**, com peso parecido ao da V2.

## Parecer do Codex

Texto completo em [parecer-codex.md](parecer-codex.md). Notas do Codex, dadas antes das correções:

| | Visual | Personalidade | Comercial | Celular | Acessibilidade | Desempenho provável |
|---|---|---|---|---|---|---|
| A | 8 | 8,5 | 7 | 7,5 | 8 | 8 |
| B | 7,5 | 5,5 | 9 | 8,5 | 8 | 8,5 |
| C | 8 | 9 | 7,5 | 7 | 7,5 | 7,5 |

| Achado | Situação |
|---|---|
| WhatsApp direto sumia da primeira tela no celular | Corrigido nas três |
| Links de setor da B sem rastreio | Corrigido |
| Faixa laranja vazia na C em navegador antigo | Corrigido |
| Atalhos da B cortados no celular | Corrigido, quebram linha |
| Títulos da A grandes demais no celular | Reduzidos |
| Oferta não aparece sem JavaScript | Mantido de propósito: sem script não há como conferir a data, e preço vencido no ar é pior. "Ver ofertas e campanhas" continua visível |
| Busca e formulário reduzidos sem JavaScript | Herdado da V2, não alterado |
| Trocar a furadeira por cimento na A | Não aplicado: é decisão de direção |

O Codex não reviu o código depois das correções; elas foram conferidas pelos testes acima.

## Levar o desenho às páginas internas

1. **Base comum:** cores, letras, botões, topo e rodapé em um arquivo compartilhado. Hoje cada família de página tem CSS próprio.
2. **Topo e rodapé em todo o site,** para a navegação não mudar ao sair da home.
3. **Categorias e ofertas,** onde está a intenção de compra. É também a hora de resolver ofertas com prazo.
4. **Calculadoras,** preservando as fórmulas e os testes atuais.
5. **Guias e artigos,** pelo modelo de `build-blog.mjs`, sem tocar no conteúdo do Pages CMS.
6. **Loja e páginas locais,** de preferência já com fotos reais.

Cada etapa em uma mudança separada, com os testes de SEO e Lighthouse antes e depois, sem mexer em URL, título ou dados estruturados.

## Pendências

- **Até 24/12:** a oferta some sozinha da home, mas o texto é fixo em `/ofertas/`, na página da promoção, na do Vale Encantado e no artigo do cimento. Sem edição, continuará anunciada como vigente.
- Escolher a direção.
- Decidir sobre as 18 divergências herdadas.
- Fotos reais da loja e da equipe. As atuais são imagens de produto.

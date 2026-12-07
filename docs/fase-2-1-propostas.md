# Fase 2.1: redesign profissional da home (propostas A e B)

Status: **protótipos para aprovação visual**. Nada aqui foi implementado no site. A home publicada (`index.html`) não foi alterada.

## Onde ver

- Comparação: `prototipos/index.html`
- Proposta A: `prototipos/a/` (`index.html`, `a.css`)
- Proposta B: `prototipos/b/` (`index.html`, `b.css`)
- Comportamento comum: `prototipos/proto.js` (tema, menu, busca, formulário de orçamento)
- Imagens: `prototipos/img/`, recortes das imagens atuais do site sem os textos promocionais; as fotos das churrasqueiras são as fotos reais já publicadas.

Os protótipos têm `noindex,nofollow`, não entram no sitemap e não carregam `site.js` nem o Google Analytics.

## Pesquisa de referências (07/12/2026)

| Site | Acesso | O que foi aproveitado como princípio (sem copiar layout) |
|---|---|---|
| Telhanorte | Direto (1440 e 390 px) | Cabeçalho em 3 camadas (faixa de serviço, logo + busca larga + ações, barra de departamentos); no celular, busca em largura total logo abaixo do logo. Antipadrão observado: pop-ups empilhados. |
| Home Depot | Direto bloqueado (Access Denied); vista pelo Internet Archive | Busca grande com botão de cor da marca; barra clara de departamentos; grade uniforme "Shop by category". |
| Obramax | Tela de desafio anti-robô (parcial) | Faixa "Orçamento para sua obra: envie sua lista de materiais", o mesmo modelo de venda da Narciso. |
| Leroy Merlin | Tela de desafio anti-robô (parcial) | Rodapé com departamentos e cartões de canal (WhatsApp/telefone). |
| Lowe's | Bloqueado; não acessado | — |

Bloqueios de robô não foram contornados.

## Diagnóstico da home atual (capturas reais)

- No celular, a primeira tela é tomada por um H1 condensado em caixa alta muito grande, sem imagem nem ação de orçamento visível.
- Os cartões de categoria usam cartazes promocionais com slogans embutidos, logos e mãos, em proporções diferentes.
- O cabeçalho mistura navegação, busca e ações sem uma hierarquia clara.

## As duas direções

| | A · Balcão digital | B · Armazém do Vale |
|---|---|---|
| Conceito | Varejo comercial contemporâneo: a loja grande, organizada e direta. | Varejo regional premium: a loja de bairro estabelecida, com curadoria. |
| Tipografia | Archivo (uma família, eixo de largura): títulos 88% de largura, peso 780–800. | Source Serif 4 (títulos, itálico de destaque) + Schibsted Grotesk (interface). |
| Cor | Branco e cinza-azulado; azul-marinho da marca em faixas e títulos; laranja de ação `#BF4D10`. | Fundo de pedra calcária `#F5F2EC`, tinta azul-noite `#14183A`, tijolo `#B5471B` como cor de texto; laranja só em detalhes. |
| Cabeçalho | Faixa de serviço (endereço, entrega, WhatsApp) → logo + busca larga + atalhos + "Pedir orçamento" → barra de departamentos com painel "Todas as categorias". | Linha fina de serviço → logo + menu de texto centralizado + busca (painel) + tema + "Pedir orçamento". |
| Primeira tela | Hero compacto (H1, texto, CTAs, imagem) + cartão "Orçamento rápido" com 3 passos e atalhos por categoria. | Hero editorial: H1 serifado, ficha da loja (endereço, WhatsApp, entrega) e mosaico de três imagens; logo abaixo, "balcão" com busca e atalhos. |
| Categorias | Grade uniforme 4×2 (2 colunas no celular), cartões de mesma proporção com "Ver categoria" e "Orçar". | Índice numerado 01–07; a imagem grande acompanha o item em foco (hover/teclado); miniaturas no celular. |
| Etapas | Quatro cartões com links para categoria, calculadora e guia. | Linha do tempo I–IV com os mesmos links. |
| Orçamento | Faixa com cartão de formulário; checklist "O que informar" ao lado. | "Folha de pedido" com área de texto pautada; notas "O que informar" ao lado. |
| Calculadoras | Cinco cartões com ícone. | Tabela de linhas (nome, descrição, "Calcular"). |
| Guias | Grade 3×2. | Guia em destaque + lista editorial. |
| Celular | Busca em largura total, departamentos em pílulas com rolagem, barra inferior "Categorias / Pedir orçamento". | Hero tipográfico, lista com miniaturas, botão flutuante "Orçamento". |
| Fotografia | Funciona bem com as imagens atuais. | Pede fotos profissionais da loja para atingir todo o potencial. |

Nenhuma das duas usa cabeçalho fixo.

## Proteções mantidas nos protótipos

Verificadas por teste automatizado (`scratchpad/fase21/test21.mjs`, fora do repositório):

- Mesmo H1 ("Material de construção em Vila Velha."), único.
- Todos os títulos H2 da home atual.
- Todos os links internos da home atual.
- Todos os pares `data-track` + destino.
- Ids `#orcamento`, `#quoteForm`, `#personName`, `#productCategory`, `#itemsList` e as âncoras das seções.
- JSON-LD da home copiado sem alteração.
- Formulário gera exatamente a mesma mensagem de WhatsApp da home (`site.js`, `quoteForm`).
- Busca usa o mesmo índice de `assets/home.js`.
- Nenhuma requisição ao Google Analytics.
- Campos com fonte ≥ 16 px.
- Alvos de toque ≥ 24 px.
- Todas as imagens com `alt`.
- Botões com nome acessível.
- Menu do celular fecha com Esc.
- Sem rolagem horizontal de 360 a 1440 px, nos temas claro e escuro.

Na implementação definitiva (depois da escolha), `site.js` volta a ser a única fonte de privacidade do GA4, eventos e formulários; metadados, canonical e dados estruturados da home permanecem os atuais.

## Testes do site nesta branch

- `build-blog.mjs`: aprovado.
- `test-guia-obra`, `test-home-busca`, `test-home-preservacao`: aprovados.
- `test-orcamento`: aprovado numa cópia LF do repositório. No checkout Windows com `core.autocrlf=true` ele falha por causa do CRLF no `docs/politica-campanhas-ga4.md`, inclusive na `main`.
- `test-seo-regression`: as 33 páginas existentes estão idênticas à baseline. As três únicas diferenças são as rotas novas `/prototipos/`, `/prototipos/a/` e `/prototipos/b/`, que existem só nesta branch e não serão mescladas.

## Crítica de direção de arte (Codex, esforço xhigh, 07/12/2026)

O Codex avaliou as capturas reais (1440, 768, 390 e 360 px, claro e escuro), comparando com a home atual e com as referências.

- **Veredito:** as propostas são de fato diferentes. A é a melhor base comercial: notas mais altas em densidade comercial, navegação e facilidade de orçamento. B é a mais autoral: notas mais altas em maturidade visual e confiança. Recomendação do Codex: A como principal e B como segunda direção.
- **Bloqueador apontado e corrigido:** na B, o formulário de orçamento demorava a aparecer no celular. A folha agora é compacta e aparece logo após a introdução.
- **Pontos importantes corrigidos:**
  - A: painel de orçamento com uma frase em vez de três passos; sem CTA laranja duplicado no hero do desktop; placeholder curto; botão fixo de categorias no celular; esmaecimento na faixa de departamentos; Instagram movido para o contato; barra inferior com 56 px.
  - B: foto real da churrasqueira como imagem principal do mosaico, com imagens que levam às categorias; busca visível abaixo do cabeçalho até 1000 px e lupa com rótulo no desktop; "Pedir orçamento" sempre visível em cada categoria; botão flutuante oculto nas seções que já têm ações.
  - Nas duas: a mesma assinatura "NARCISO" da home atual (Barlow Condensed 800); artigo de crescimento imobiliário movido do bloco de contato para o rodapé.
- **Não alterado:** o parágrafo do hero, por ser texto indexado da home atual.
- **Verificação final do Codex:** iniciada, mas interrompida pelo sistema por falta de memória antes da conclusão.

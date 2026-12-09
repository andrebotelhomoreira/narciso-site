# Fase 2.2: home na direção A "Balcão digital"

Status: **implementada em branch para revisão** (`fase-2-2-home-proposta-a`). Não publicada.

- Escolha do dono: Proposta A, em 07/12/2026.
- Protótipos de referência: PR #16, `prototipos/a/`.
- Pesquisa, comparação e crítica de direção de arte: `docs/fase-2-1-propostas.md`, na branch `fase-2-1-redesign-profissional`.

## O que mudou

| Arquivo | Mudança |
|---|---|
| `index.html` | `<head>` idêntico ao anterior, exceto fontes (Archivo + Barlow Condensed 800), folha de estilo e preload da imagem principal. Corpo novo, na estrutura da Proposta A. |
| `assets/home.css` | Reescrito. A home deixa de carregar `site.css` e usa só este arquivo. Temas claro e escuro pelos mesmos `html[data-theme]`. |
| `assets/home.js` | Busca sem alteração. Ganhou só a interface da nova home: botão "Fechar" do menu, painel "Todas as categorias" e barra de orçamento do celular. |
| `assets/home/*.webp` | Recortes das imagens já publicadas, sem os textos promocionais, servidos pela Image CDN da Netlify (480/720/960 px). |
| `tests/seo-baseline.json` | Atualizadas só as quatro aprovações da home que já existiam (títulos, texto principal, links internos, links de WhatsApp), com o motivo "Fase 2.2". Nenhum outro campo da baseline mudou. |
| `CLAUDE.md` | Regras de segurança operacional (encerrar só processos com PID comprovadamente da tarefa). |

As demais páginas do site não foram alteradas e continuam com `site.css`. Levar a direção A ao restante do site é a etapa de reconstrução do Design System.

## O que foi preservado

- `site.js` continua sendo a única fonte de:
  - tema (`#themeButton`, chave `narciso-theme`);
  - menu do celular (`#menuButton`, `#mainNav`);
  - formulário de orçamento;
  - eventos comerciais e privacidade do GA4.
- Os ids e atributos de que ele depende estão mantidos (`#quoteForm`, `#personName`, `#productCategory`, `#itemsList`, `data-category`, `data-track`).
- O formulário sem JavaScript continua indo ao `wa.me` só com o campo `text`.
- Título, descrição, canonical, robots, Open Graph, Twitter, JSON-LD e o H1 estão idênticos.
- Todos os títulos, links internos, links de WhatsApp e âncoras anteriores estão mantidos (`scripts/test-home-preservacao.mjs`).
- Textos da home anterior mantidos, com três frases recolocadas depois da comparação palavra a palavra:
  - "Abra a rota no mapa e venha até a Narciso.";
  - o link do crescimento imobiliário no bloco local;
  - "Na foto: cimento Nassau".
- Sem cabeçalho fixo.

## Verificação

- Testes:
  - `build-blog`: aprovado;
  - `test-guia-obra`: aprovado;
  - `test-home-busca` (33 casos): aprovado;
  - `test-home-preservacao`: aprovado;
  - `test-seo-regression`: 0 diferenças;
  - `test-orcamento`: aprovado em cópia LF.
- Navegador (headless, wa.me e Google bloqueados, dados fictícios):
  - um único H1; só `home.css` carregado;
  - busca: "cano" leva a Hidráulica;
  - painel de departamentos abre e fecha com Esc;
  - tema e atalho de categoria funcionam pelo `site.js`;
  - a mensagem do WhatsApp sai idêntica;
  - nenhuma requisição ao Google Analytics fora da produção;
  - o menu do celular abre com véu e fecha pelo botão, por Esc e ao tocar em link;
  - a barra de orçamento aparece fora do topo e some sobre o formulário;
  - campos com fonte ≥ 16 px; alvos de toque ≥ 24 px; sem rolagem horizontal de 360 a 1440 px nos dois temas.

## Revisão do Codex (xhigh, sessão 01a2527b) e correções

Veredito da primeira rodada: **REPROVADO** (sete achados importantes e dois detalhes, nenhum bloqueador). Todos foram corrigidos:

| # | Achado | Correção |
|---|---|---|
| 1 | O menu do celular abria sem mover o foco. | Ao abrir, o foco vai para "Fechar" e o fundo fica `inert`. Ao fechar, por Esc, pelo botão ou por link, o foco volta ao botão do menu e o estado anterior de cada bloco é restaurado. O estado do menu continua no `site.js`. |
| 2 | A barra de orçamento recolhida recebia foco. | A barra recolhida fica `inert` e com `visibility: hidden`. |
| 3 | Entre 1001 e 1180 px, os atalhos ficavam sem nome e a faixa estourava. | Atalhos com `aria-label`. A lista de departamentos rola até 1180 px e mantém "Etapas da obra" e "Ofertas" visíveis. |
| 4 | O painel "Todas as categorias" ficava fora de ordem e cobria o foco seguinte. | O painel vem logo depois do botão na ordem de foco e fecha quando o foco sai do conjunto. Esc só devolve o foco ao botão se o foco estiver no painel. |
| 5 | Contrastes ficavam abaixo do mínimo. | Texto auxiliar `#5c6278` (5,5:1). Hover do botão no tema escuro `#a8450c` (5,96:1). Bordas de campo com token próprio (≥ 3:1 contra o branco e os fundos escuros). |
| 6 | A vitrine do celular escondia descrições. | A introdução e as descrições dos cartões ficam sempre visíveis, sem corte. |
| 7 | Havia lacunas no GA4. | `data-track` nos links equivalentes do painel, do menu, dos atalhos e da faixa, com os tipos fixos já aceitos pelo `site.js` (`category`, `calculator`, `guide`, `offer`, `stage`). Nenhum listener novo. |
| 8 | Sem JavaScript, havia botões inoperantes e o menu continuava focável. | Os botões que dependem de script ficam ocultos (com o espaço reservado), e o menu fechado fica `visibility: hidden` também sem JS. |
| 9 | O atributo `sizes` divergia do layout. | `sizes` da imagem principal corrigido para 1001–1180 px. Os cartões ganharam a variante de 320 px e `sizes` por faixa. |

Verificação depois das correções:

- Suítes: as mesmas da seção anterior, todas aprovadas.
- Teste funcional completo: aprovado.
- Teste de teclado e foco:
  - foco no menu e fundo inerte;
  - Tab preso no menu;
  - Esc devolve o foco;
  - barra recolhida inerte;
  - descrições visíveis;
  - atalhos com nome;
  - faixa cabe em 1100 px;
  - Tab entra no painel e o fecha ao sair;
  - Esc fora do painel não move o foco;
  - `data-track` nos links novos;
  - controles ocultos sem JS.
- Capturas em 1440, 1280, 1100, 768, 390 e 360 px, nos dois temas, sem rolagem horizontal.

### Verificação do Codex (xhigh, sessão 01a25284)

Resultado: **REPROVADO**.

- Resolvidos: 4, 5, 6 e 7.
- Parciais: 1, 2, 3, 8 e 9.
- Achados novos: quatro.

Correções:

- **Menu × barra de orçamento:** o `inert` da barra passa a ser calculado num único ponto (`!visível || menu aberto`). O menu não restaura mais estados antigos.
- **Troca de largura:** com o menu aberto, ao passar de 760 px (por exemplo, girando o aparelho), ele fecha pelo próprio botão do `site.js`. O foco vai para a busca, e a página deixa de ficar inerte.
- **Foco da busca:** `:focus-visible` com contorno de 3 px, sem depender da cor da borda (o contraste da borda em foco era de 1,04:1 no tema escuro).
- **Faixa de departamentos:**
  - rola em qualquer largura acima de 1000 px quando falta espaço;
  - o contorno de foco é desenhado por dentro, sem recorte;
  - a máscara de esmaecimento some enquanto há foco na lista.
- **Sem JavaScript:** o botão de tema também fica oculto. O acesso ao catálogo sem JS continua pelos links da própria faixa e pelo "Ver categorias" do topo.
- **`sizes`** calculado a partir das larguras medidas no navegador:
  - imagem principal: 275 px em 1001 px de largura, 385 px em 1280 e 414 px no máximo;
  - cartões: 221 px em 1001, 290 px em 1280 e 306 px no máximo.

Testes acrescentados e aprovados:

- a barra fica inerte com o menu aberto e volta a ser operável ao fechar;
- o menu fecha e a página é liberada ao alargar para 1280 px, com o foco indo para a busca;
- contorno de foco da busca no tema escuro.

### Verificação final do Codex (xhigh, sessão 01a2528c)

Resultado: **APROVADO COM RESSALVAS**.

- Resolvidos: 2, 3, 4, 6 e 7, além de N2, N3 e N4.
- As ressalvas apontadas foram tratadas neste commit:
  - **Campos do orçamento:** contorno de foco de 3 px nos dois temas. O placeholder usa a cor de texto auxiliar do tema, em vez da cor do navegador.
  - **Painel "Todas as categorias":** pressionar um link dentro dele não o fecha antes do clique.
  - **Gaveta do menu:** fica inerte assim que fecha, inclusive durante a animação de saída.
  - **Fechamento do menu:** segue a mesma condição que exibe o botão (`max-width: 760px`), sem lacuna em larguras fracionárias.
  - **Faixa de departamentos:** o contorno de foco também fica por dentro no tablet.
  - **`sizes` da imagem principal entre 761 e 1000 px:** `calc(40vw - 19px)`, 40% do contêiner.
- Fica como está: sem JavaScript, o envio da busca abre `/materiais/`, o catálogo completo. É o comportamento da home anterior, e o link para o catálogo também está na faixa e no topo.

Os testes das ressalvas foram acrescentados e passam, junto com todas as suítes e os testes funcionais.

## Refinamentos finais após a aprovação visual (07–08/12/2026)

O dono do site aprovou a Proposta A como direção visual definitiva e pediu quatro refinamentos antes da publicação. O desktop aprovado não mudou, exceto pelo botão flutuante de WhatsApp.

1. **Celular: orçamento rápido depois da vitrine.**
   - O card `#quickQuote` sai do hero e vai para `#qqSlot`, logo depois de `#produtos`. É o próprio elemento que muda de lugar, então a ordem do DOM continua igual à ordem visual.
   - Um script de uma linha no `<head>` (classe `qq-late`) evita que o card apareça no hero antes de ser movido. Não há deslocamento na primeira dobra.
   - O botão "Pedir orçamento" continua na primeira dobra.
   - Sem JavaScript, o card fica no hero.
2. **Acesso fixo ao orçamento.**
   - A barra inferior do celular (`.mbar`) já existia. Ela não aparecia nas capturas porque só surge depois do hero, e as capturas de página inteira mostram o hero o tempo todo.
   - O botão flutuante de WhatsApp da produção (`.floating-wa`) não tinha sido trazido. Voltou como `.wa-fab`, a partir de 761 px, na cor de ação do sistema e com o mesmo destino e a mesma mensagem. A aprovação de `/ waLinks` em `tests/seo-baseline.json` registra o link.
3. **Rodapé no celular:** quatro grupos em `<details>` nativos. Abertos no HTML e no desktop, fechados no celular, com todos os links no HTML.
4. **Calculadoras:**
   - o carrossel mostra parte do próximo cartão: 2,3 cartões à vista no celular, de borda a borda, e 3,35 entre 761 e 1000 px;
   - ao receber foco pelo teclado, o cartão é trazido inteiro para a tela, porque o encaixe obrigatório desfazia a rolagem do foco.
5. **DESIGN.md:** consolida o Design System da Direção A. Ele substitui a seção "Home 2027 (fase 2)", que descrevia a home anterior. As páginas internas continuam no padrão antigo até a migração.

### Revisão focada do Codex (xhigh), restrita aos componentes alterados

- **Sessão 01a25389 (commit 190970f): REPROVADO, 7 achados.** Correções no commit d6296f5:
  1. o botão aparecia com o hero abaixo da tela em janelas baixas; agora exige que o hero tenha passado pelo topo e some com a busca ou o painel de categorias abertos;
  2. o botão cobria o "Orçar" da vitrine entre 761 e 1427 px; agora some ali quando a margem não o comporta;
  3. o botão ficava fora do Tab quando visível; agora, oculto, fica transparente mas continua no Tab e reaparece com o foco. A barra deixou de sumir sobre o rodapé, que já reserva espaço para ela;
  4. o foco ficava fora da tela ao mover o card;
  5. o grupo do rodapé com o foco fechava ao virar celular;
  6. sem JavaScript, os títulos do rodapé no desktop não respondiam ao mouse;
  7. as regras documentadas não batiam com o código. As regras passaram a ser medidas na altura da janela, a cada rolagem.
- **Sessão 01a25396: APROVADO COM RESSALVAS.** O foco mantinha a barra ou o botão visíveis onde deveriam sumir, inclusive a barra sobre o formulário depois do clique no próprio "Pedir orçamento". Agora o foco vale só até a próxima rolagem (commit cef982b).
- **Sessão 01a2539a: APROVADO COM RESSALVAS.** A documentação prometia mais do que a regra da faixa central garantia para o botão. O botão passou a sumir sempre que a área marcada cruza o canto dele (commit 0ffe83e).
- **Sessão 01a253a0: APROVADO COM RESSALVAS**, só de redação: os limites exatos da faixa do botão, de 82 a 12 px acima da borda inferior. Corrigido no commit fd5f1d9, sem mudança de comportamento.

### Verificação

- **Suítes do repositório:** as cinco passam (`test-orcamento` numa cópia com finais de linha LF).
- **Testes funcionais e de teclado das rodadas anteriores:** passam.
- **Verificações novas:** 107 em Chrome sem interface, nos dois temas, cobrindo:
  - posição do card e CLS;
  - barra e botão em cada seção, varredura da vitrine a cada 40 px em 900, 1100 e 1366 px, janela de 900 × 180 px e foco seguido de rolagem;
  - rodapé por teclado e com mudança de largura;
  - calculadoras com Tab;
  - larguras de 360 a 1280 px;
  - página sem JavaScript;
  - árvore de acessibilidade: os quatro `h3` do rodapé continuam expostos como heading.
- **Teste de teclado do painel "Todas as categorias":** a simulação de pressionar, tirar o foco e soltar falha de forma intermitente, também no commit 1101be2, anterior a estes refinamentos. Cliques reais nos links do painel funcionaram em 10 de 10 tentativas nas duas versões.

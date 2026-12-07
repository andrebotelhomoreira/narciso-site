# Cabeçalho fixo: investigação e plano

**Situação:** só investigação e planejamento, como autorizado. Nada aqui foi implementado no PR #14. A implementação fica para uma etapa isolada, depois da aprovação do piloto.

## 1. O que existe hoje (medido no build do PR, igual à produção)

- `assets/site.css` já declara o cabeçalho como fixo: `.header{position:sticky;top:0;z-index:100}`.
- **Ele não fica fixo em nenhuma das 33 páginas.** Ao rolar 1.500 px, o topo do cabeçalho fica em −1.462 px, ou seja, ele sai da tela.
- **Causa:** `body{overflow-x:hidden}`.
  - Como `html` também tem `overflow-x:clip`, o `overflow` do `body` não passa para a janela.
  - O `body` vira então um contêiner de rolagem próprio.
  - O `sticky` passa a se referir ao `body`, e o `body` nunca rola: quem rola é a janela.
- **Teste:** só no navegador do teste, o `overflow-x:hidden` do `body` foi retirado.
  - O cabeçalho passou a ficar fixo (topo em 0) em 360, 390, 768, 1024 e 1440 px, na home e na categoria.
  - Nenhuma página ganhou rolagem horizontal, porque o `overflow-x:clip` do `html` já cuida disso.

| Largura | Faixa superior (`.utility`) | Cabeçalho (`.header`) | Barra de categorias | Barra inferior do WhatsApp |
|---|---|---|---|---|
| 360 e 390 px | 38 px | 104 px (logo e botões, mais a busca em segunda linha) | 43 px | 69 px |
| 768 px | 38 px | 107 px | 45 px | não aparece |
| 1024 e 1440 px | 38 px | 88 a 89 px (uma linha: logo, busca, menu e botão de WhatsApp) | 45 px | não aparece |

**Por que não basta tirar `overflow-x:hidden`:** no celular, 104 px fixos no topo mais os 69 px da barra inferior ocupam 173 px de uma tela de 780 px, cerca de 22%. É área demais para quem lê a página.

## 2. Proposta

**Princípio:** fixar só o essencial, sem JavaScript de rolagem e sem mudança de altura durante a rolagem (o que daria CLS).

1. **Desktop (≥ 861 px):** o cabeçalho inteiro fica fixo. São 88 px numa linha, com logo, busca, menu e WhatsApp.
   - A faixa superior (`.utility`) e a barra de categorias continuam rolando normalmente.
2. **Celular e tablet (< 861 px):** fica fixa só a **linha principal**, com logo, tema e menu, numa altura alvo de 56 a 60 px.
   - A linha da busca fica logo abaixo, dentro do fluxo, e rola com a página.
   - Um botão de busca (lupa) na linha fixa leva o foco ao campo e o traz de volta à tela.
   - Assim a busca continua a um toque de distância, sem ocupar uma segunda linha fixa.
   - Com a barra inferior, a área fixa cai de 173 px para cerca de 125 a 129 px (16% da tela).
3. **Mudança mínima no CSS:**
   - retirar `overflow-x:hidden` do `body`, mantendo o `clip` do `html`;
   - separar a linha da busca da linha fixa no celular.
   - A altura não muda enquanto a pessoa rola, então não há CLS.
4. **Âncoras:** `scroll-padding-top` passa a valer a altura fixa real mais uma folga, numa variável CSS única:
   - desktop: 88 px mais 12 px;
   - celular: cerca de 60 px mais 12 px.
   - Hoje os valores são 95 e 108 px, para um cabeçalho que não é fixo. Eles precisam ser revistos junto com a mudança.
   - O `scroll-padding-bottom` da barra inferior, que já existe na categoria, continua.
5. **Menu do celular:** o painel aberto precisa caber na tela, com `max-height: calc(100dvh - altura fixa)` e rolagem própria.
   - Esc fecha o menu e devolve o foco ao botão, como hoje.
   - Ao tabular para fora, o menu fecha, como hoje.
6. **Resultados da busca:** a lista suspensa precisa de altura máxima com rolagem, porque com o cabeçalho fixo ela pode passar do fim da tela.
7. **Temas:** o cabeçalho já usa `var(--surface)` e `var(--line)`. É preciso conferir o contraste e a sombra de separação nos temas claro e escuro, com o conteúdo rolando por baixo.
8. **Impressão:** o cabeçalho volta a `position:static`.

## 3. Critérios de aceite (etapa futura)

- **Teclado:** nenhum elemento focado fica escondido sob o cabeçalho ou a barra inferior (WCAG 2.4.11).
  - Verificar tabulando pela página inteira em 360, 390, 768, 1024 e 1440 px.
  - Medir o retângulo de cada foco contra as áreas fixas.
- **Link "pular para o conteúdo":** continua funcionando, e o destino fica visível abaixo do cabeçalho.
- **Âncoras:** todas as âncoras da home e da categoria param com o título visível abaixo da área fixa. É o mesmo teste já usado no piloto.
- **Busca:**
  - a lupa leva o foco ao campo;
  - Enter, as setas e Esc funcionam como hoje;
  - a lista de resultados não passa da tela.
- **Menu:** abre, rola, fecha com Esc e com o foco saindo, e devolve o foco ao botão.
- **WhatsApp:** a barra inferior e o botão flutuante não se sobrepõem ao cabeçalho. Os eventos do GA4 ficam iguais.
- **Temas:** claro e escuro conferidos com capturas.
- **Desempenho:**
  - CLS igual a 0 durante a rolagem, no mesmo teste de CLS do piloto;
  - sem nova requisição;
  - LCP dentro do ruído no comparativo intercalado.
- **Movimento reduzido:** nenhuma transição no cabeçalho com `prefers-reduced-motion`.
- **Alcance:** vale para as 33 páginas, porque `site.css` é compartilhado.
  - Rodar todos os testes e comparar os estilos computados das páginas que não mudam.

## 4. Riscos

- **Mudança no site inteiro:** como `site.css` vale para todas as páginas, a etapa precisa de um PR próprio e de uma revisão visual página a página.
- **Elementos `position:fixed` existentes:** o link de pular, o botão flutuante e a barra inferior precisam de `z-index` coerente com o cabeçalho, que usa 100.
- **iOS Safari:** com `100dvh` e a barra de endereço dinâmica, o painel do menu precisa de teste num aparelho real ou num emulador fiel.

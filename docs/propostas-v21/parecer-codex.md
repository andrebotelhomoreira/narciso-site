# Parecer independente do Codex

Execução em 22/12/2026, Codex CLI 0.174.0, modelo gpt-6-luna, esforço `xhigh` (conferido no registro da sessão), somente leitura, com capturas de celular e desktop. Texto na íntegra; só os caminhos dos links foram encurtados. O que foi feito com cada achado está no [relatório](README.md).

## 1. Defeitos e regressões confirmados

Não encontrei regressão de SEO nem perda dos comportamentos centrais de busca, formulário, tema e WhatsApp com JavaScript ativo. As propostas partem do HTML da V2 e mantêm os metadados e dados estruturados. Os pontos abaixo são os que encontrei no código ou nas capturas.

- **Média — A, B e C: atalho direto para WhatsApp some da primeira tela no celular.** Na V2, o hero tinha “Pedir orçamento” e “Falar no WhatsApp” ([V2, `index.html`](../../index.html:53)). Nas propostas, o hero é montado com orçamento e categorias ([`gerar.mjs`](fonte/gerar.mjs:51)). Em telas até 759 px, o telefone do cabeçalho some e a barra fixa é ocultada enquanto o hero está visível ([`base.css`](fonte/base.css:125), [`extra.js`](fonte/extra.js:201)). **Cenário:** no celular, com JavaScript ativo e no topo, só há o caminho “Pedir orçamento”; para falar sem preencher a lista, a pessoa precisa rolar. **Correção:** manter um link secundário para WhatsApp no hero, junto do CTA de orçamento. São duas ações diferentes, não dois botões para a mesma ação.

- **Média — A, B e C: a oferta válida desaparece sem JavaScript.** O link da oferta vem com `hidden`; o script só o revela quando a data ainda vale ([`gerar.mjs`](fonte/gerar.mjs:27), [`home.js`](../../assets/home.js:155)). **Cenário:** antes de 24/12/2026, com JavaScript desativado ou bloqueado, o cimento por R$ 29,90 continua oculto. Com JavaScript ativo, a oferta vencida é ocultada corretamente. **Correção:** para cumprir os dois estados, publicar a oferta com controle de validade no servidor ou no fluxo agendado do CMS; como alternativa, oferecer um estado explícito sem JavaScript.

- **Baixa — B: os novos links de categoria no menu não geram evento de seleção no GA4.** Os links de setores são criados sem `data-track` ([`gerar.mjs`](fonte/gerar.mjs:106)); o rastreador só registra seleções em links que têm esse atributo ([`site.js`](../../assets/site.js:293)). **Cenário:** um toque em “Hidráulica” ou “Ferramentas” no novo menu da B navega, mas não emite `select_content`. É uma lacuna dos novos links, não a perda de um evento que já existia na V2. **Correção:** etiquetar os links de categoria com `data-track="category"`.

- **Baixa, herdada da V2 — sem JavaScript, busca e formulário têm fallback reduzido.** A busca leva a `/materiais/` sem usar o termo digitado ([`home.js`](../../assets/home.js:1)); no formulário, só a lista de materiais tem `name`, então nome e categoria não entram na mensagem nativa ([`index.html`](../../index.html:112), [`site.js`](../../assets/site.js:314)). **Cenário:** com JavaScript indisponível, a busca mostra todas as categorias e o WhatsApp recebe apenas o texto da lista. **Correção:** informar o fallback junto dos controles e permitir que a pessoa inclua nome e categoria no texto quando necessário. As propostas preservam esse comportamento da V2.

- **Baixa — C: uma oferta vencida pode deixar uma faixa laranja vazia em navegadores sem suporte a `:has()`.** A faixa depende desse seletor para desaparecer ([`c.css`](fonte/c.css:58)). **Cenário:** o link fica oculto, mas a faixa continua ocupando espaço. **Correção:** ocultar também a faixa pelo mesmo controle de validade, ou usar um estado de marcação compatível.

- **Baixa, visual/descoberta — B: os atalhos de categoria do hero rolam horizontalmente sem indicação clara.** A regra define uma única fileira com `overflow-x:auto` no celular ([`b.css`](fonte/b.css:59)). Na captura B para celular, a fileira termina cortada na borda. **Cenário:** alguém pode ver dois atalhos e não perceber os restantes. **Correção:** quebrar os atalhos em duas linhas ou mostrar uma pista visual de rolagem.

**Acessibilidade:** não confirmei falha semântica grave: há link para pular ao conteúdo, rótulos nos campos, regiões `aria-live` e estados dos botões da lista. A fileira rolável da B é uma questão de descoberta; não estou classificando isso como violação WCAG.

**SEO:** não encontrei regressão confirmada em título, descrição, canonical, JSON-LD ou URLs. O gerador preserva o cabeçalho da V2 e altera fonte e preload da imagem ([`gerar.mjs`](fonte/gerar.mjs:147)).

**Desempenho:** não medi carregamento. O código usa `srcset`, `loading="lazy"` para fotos abaixo do hero e preload com prioridade alta para a imagem principal. A B tende a ser um pouco mais leve em fontes; A e C dependem de famílias tipográficas adicionais do Google Fonts, com fallback e `display=swap`. Isso é uma estimativa do código, não um resultado de laboratório.

## 2. Crítica de design

### A — Industrial Premium

**Funciona:** é a mais forte em hierarquia e presença. A condensada, o azul marinho e o laranja combinam com placas, embalagens e comunicação de loja. A lista de categorias tem ritmo editorial e a foto grande dá impacto.

**Mal resolvido:** em celular, quase tudo vira título enorme em caixa alta; a página fica mais cansativa de percorrer. No desktop, a foto de furadeira domina uma abertura que promete a loja inteira — aproxima a marca de ferramentas antes de mostrar cimento e alvenaria.

**Mudança de maior impacto:** usar cimento, blocos ou agregados no hero e reservar a furadeira para a categoria de ferramentas. Manter a tipografia de impacto, reduzindo o tamanho de alguns títulos de seção.

### B — Comercial Contemporânea

**Funciona:** é a mais clara para comprar. Busca, navegação por setor, oferta, categorias em cartões e atalhos de orçamento aparecem numa sequência familiar. O celular é direto e fácil de entender.

**Parece genérica:** a Rubik, os cantos arredondados e os cartões poderiam pertencer a quase qualquer varejista. A loja tem endereço e nome, mas falta uma assinatura visual que fique na memória.

**Mudança de maior impacto:** manter a estrutura comercial e aplicar a tipografia condensada da A aos títulos principais e preços. A faixa inclinada da C pode entrar pontualmente na oferta, sem transformar cada seção em peça gráfica.

### C — Autoral Nexofaro

**Funciona:** é a mais reconhecível como proposta própria. O corte diagonal conversa com o N do logo e com as faixas das campanhas. O hero de cimento, blocos e agregados representa melhor a loja que a foto de ferramenta da A.

**Mal resolvido:** a Bitter serifada, os blocos inclinados e a cadência de revista aproximam a página de um estúdio editorial ou de arquitetura. Para uma loja de bairro, algumas seções parecem mais preocupadas com composição que com facilitar a escolha.

**Mudança de maior impacto:** manter a foto e o corte diagonal como assinatura, mas usar sans-serif nos títulos e simplificar as faixas das etapas. Isso preserva o vínculo com a marca sem deixar o conjunto sofisticado demais.

## 3. Notas

Notas de desempenho são prováveis, não medidas. A acessibilidade considera a inspeção estática do código e das capturas.

| Proposta | Visual | Personalidade | Experiência comercial | Celular | Acessibilidade | Desempenho provável |
|---|---:|---:|---:|---:|---:|---:|
| A | 8 | 8,5 | 7 | 7,5 | 8 | 8 |
| B | 7,5 | 5,5 | 9 | 8,5 | 8 | 8,5 |
| C | 8 | 9 | 7,5 | 7 | 7,5 | 7,5 |

## 4. Recomendação

Escolheria **B como estrutura principal**. É a que melhor atende uma pessoa que chega procurando um material: pesquisa visível, categorias acessíveis, oferta clara e caminho curto para orçamento. Ela também é a mais consistente no celular.

Eu não levaria a B visualmente como está, porque ainda falta identidade. Usaria os títulos condensados e a hierarquia da A para dar presença à Narciso. Da C, aproveitaria o ângulo do N numa faixa de campanha e em poucos detalhes. Manteria a foto de alvenaria da B ou C no hero. Assim, a página fica comercial e prática, com uma voz local própria e sem assumir a aparência de escritório de arquitetura.
# Parecer do Codex sobre a proposta D

Três revisões em 23/12/2026, somente leitura, com esforço `xhigh` confirmado nos registros. O Codex leu código e capturas; não rodou testes nem navegador. Os textos abaixo são dele, sem edição além dos links.

**Resultado:** D aprovada como direção visual. Sistema aprovado como base das páginas internas. Fonte de campanhas aprovada com condições.

| Condição do parecer final | Situação |
|---|---|
| Brecha no texto histórico ("nunca foi encerrada") | Corrigida depois do parecer, com testes. A frase agora precisa estar no passado, trazer a data e não ter negação nem convite. O Codex não revisou este último ajuste |
| Build hook da Netlify e segredo no GitHub | Depende do responsável. Alternativa: deploy manual em 25/12 |
| Integrar a D à home e conferir tudo de novo | Depois da aprovação |
| Migrar as páginas internas | Depois da D, uma por vez |

Também depois do parecer: a barra do topo deixou de quebrar em duas linhas no tablet e em 320 px.

As notas 10 de acessibilidade e desempenho repetem o Lighthouse que informamos ao Codex; não são avaliação independente.

# Revisão final

## Pendências da segunda revisão

- **Expiração sem JavaScript — parcial, com limite operacional conhecido.** O fluxo agenda a checagem às 00h02 e às 06h37; a comparação com `/ofertas/` evita novo pedido depois que a página publicada já virou. Até o deploy terminar, o HTML antigo ainda pode aparecer, com a data de validade ao lado do preço. O dono precisa configurar o Build hook.
- **Exceção de preço histórico — parcial.** A validação ficou bem mais restrita, mas ainda permite um falso histórico: “A promoção nunca foi encerrada: cimento por R$ 29,90” passa pela regra porque `encerrad` conta como passado e `nunca` não é bloqueado. Está em [campanhas.mjs](../../scripts/lib/campanhas.mjs).
- **Escala do título no celular — melhorada, com ressalva.** O teto caiu de 80 px para 66 px; ainda há uma mudança de 66 para 58 px no breakpoint de 760 px, junto da abertura em duas metades. O salto é menor e pode funcionar com essa mudança de composição.
- **Sistema nas páginas internas — continua parcial.** A prévia tem a demonstração de `/sistema/ofertas/`, feita com `sistema.css`; nenhuma página interna real foi migrada. A documentação confirma isso em [design-system.md](../../docs/proposta-d/design-system.md).
- **Página própria de campanha futura — resolvida por decisão.** O build a recusa antes do início, e o procedimento está documentado no CMS.
- **JSON-LD na troca — resolvida para o caso previsto.** A validação exige um único bloco na cabeça quando a campanha troca dados estruturados.
- **Virada e abas abertas — limitação conhecida.** O script verifica a cada 30 segundos; uma aba suspensa pode demorar mais a trocar o texto. O agendamento corrige a versão publicada depois do deploy.
- **Deploy duplicado — resolvido no fluxo normal.** A segunda checagem consulta a página publicada e só pede deploy se ela continuar atrasada, dentro da janela de três dias.

**Defeitos novos confirmados:** nenhum além da brecha residual na exceção de histórico acima. Não executei build nem testes; considerei as simulações e medições informadas.

## Notas finais

| Critério | Nota |
|---|---:|
| Qualidade visual | 8,5 |
| Personalidade | 9,0 |
| Experiência comercial | 8,0 |
| Celular | 8,0 |
| Acessibilidade | 10,0* |
| Desempenho | 10,0* |
| Reuso | 7,5 |

\* Lighthouse informado: acessibilidade 100 na D; desempenho 100 no celular e computador, com LCP de 1,46 s e 0,54 s, e CLS de 0 e 0,003.

## Parecer final

**D aprovada como direção visual.** A hierarquia, as fotos de materiais variados, as cores e a tipografia formam uma identidade consistente. Antes de publicar a home, o dono precisa integrar a versão da prévia ao site e conferir URLs, SEO, dados estruturados, busca, `data-track`, formulário, WhatsApp, CMS e temas.

**Sistema aprovado como fundação, ainda não como migração concluída.** A demonstração comprova o reuso, mas o dono precisa migrar as páginas internas de verdade e remover o CSS próprio duplicado em cada uma.

**Fonte de campanhas ainda condicional para publicação.** O dono precisa criar o Build hook da Netlify e salvar `NETLIFY_BUILD_HOOK` nos segredos do GitHub. Também falta fechar a brecha de histórico antes de confiar no bloqueio de preços soltos. Depois disso, a página HTML antiga ainda poderá permanecer até o deploy concluir; ela exibe a validade junto do preço.

# Segunda revisão

**Revisão estática:** não alterei arquivos nem executei build ou testes.

## 1. Defeitos da primeira revisão

| Defeito | Situação | Evidência |
|---|---|---|
| Expiração para páginas sem JavaScript | **Parcial** — há agendamento, mas depende do Build hook e do segredo. A primeira tentativa roda às 00h07, deixando uma janela após o prazo em que o HTML pode continuar anunciando a oferta. | [campanhas.yml:6](../../.github/workflows/campanhas.yml), [campanhas.yml:25](../../.github/workflows/campanhas.yml), [CMS.md:38](../../CMS.md) |
| Preço fora dos marcadores | **Parcial** — agora bloqueia o build e cobre artigos CMS e variações de grafia. Porém, basta uma palavra como “encerrada” perto do preço para o verificador ignorar uma frase que ainda o anuncia como atual. | [campanhas.mjs:159](../../scripts/lib/campanhas.mjs), [test-campanhas.mjs:98](../../scripts/test-campanhas.mjs) |
| `lastmod` durante mudanças na campanha | **Resolvido** para as rotas que usam os marcadores: `atualizado` alimenta o sitemap. | [campanhas.mjs:144](../../scripts/lib/campanhas.mjs) |
| Atalhos preenchem categoria e lista | **Resolvido pela decisão esclarecida**: o atalho escolhe a categoria; os botões do formulário adicionam itens escolhidos à lista. | [pagina.mjs:12](../../docs/proposta-d/fonte/pagina.mjs), [extra.js:18](../../docs/proposta-d/fonte/extra.js) |
| Abertura mobile e escala do título | **Parcial** — CTA e atalhos subiram, mas o título ainda dá um salto: 80 px a 759 px e 58 px a 760 px. | [home.css:22](../../docs/proposta-d/fonte/home.css), [home.css:37](../../docs/proposta-d/fonte/home.css) |
| Barra fixa no contato | **Resolvido**: o observador inclui `#contato`. | [montar.mjs:27](../../docs/proposta-d/montar.mjs) |
| Sistema aplicado às páginas internas | **Parcial** — existe a prova `/sistema/ofertas/`, mas nenhuma página interna real foi migrada. | [interna.mjs:15](../../docs/proposta-d/fonte/interna.mjs), [design-system.md:122](../../docs/proposta-d/design-system.md) |
| Anúncio acessível da categoria escolhida | **Resolvido**: a região viva recebe a categoria selecionada. | [extra.js:18](../../docs/proposta-d/fonte/extra.js) |
| Preload da arte após o fim | **Resolvido**: o preload está dentro dos marcadores da campanha. | [index.html:1](../../ofertas/cimento-vila-velha-2990/index.html) |
| Página própria para campanha futura | **Aberto, condicional** — página com marcadores para campanha agendada ainda interrompe o build. | [campanhas.mjs:119](../../scripts/lib/campanhas.mjs) |
| Valores CMS em JSON-LD | **Parcial** — o escape de JSON foi corrigido; a troca ainda atualiza o primeiro bloco JSON-LD, o que depende de haver só um bloco relevante. | [campanhas.mjs:60](../../scripts/lib/campanhas.mjs), [campanhas.mjs:72](../../scripts/lib/campanhas.mjs) |
| Precisão no instante do vencimento | **Aberto, condicional** — páginas abertas conferem a cada 30 segundos; abas suspensas podem demorar mais. | [campanhas.mjs:76](../../scripts/lib/campanhas.mjs) |

## 2. Defeitos novos confirmados

- **Baixa — deploy duplicado na virada.** Nas duas agendas, às 00h07 e 06h37 de Brasília, a condição continua verdadeira dentro das primeiras 24 horas; um início ou fim pode disparar dois builds. Limitar a uma execução por virada ou deduplicar o evento. [campanhas.yml:6](../../.github/workflows/campanhas.yml), [campanha-virou.mjs:4](../../scripts/campanha-virou.mjs)

## 3. Notas

| Critério | Nota |
|---|---:|
| Qualidade visual | 8,5 |
| Personalidade | 9,0 |
| Experiência comercial | 8,0 |
| Celular | 7,0 |
| Acessibilidade | 7,5 |
| Desempenho provável | 6,5 |
| Reuso | 7,5 |

Desempenho é estimativa pelo código, não medição. A direção visual está coesa: o recorte inspirado no N aparece com parcimônia, a abertura mostra variedade de materiais e o formulário combina presença visual com função. A quebra de escala em 760 px ainda pede correção.

## 4. Parecer final

- **D como direção visual:** aprovada para a home, condicionada a suavizar a mudança de escala mobile.
- **Sistema como base interna:** aprovado como fundação. A adoção pelo site depende de migração real, remoção do CSS duplicado e conferência de URLs, SEO, dados estruturados, busca, rastreamento e temas página a página.
- **Fonte de campanhas, separada do design:** ainda condicional para publicação. Precisa fechar a janela de expiração para HTML sem JavaScript, estreitar a exceção de texto histórico e configurar/verificar o Build hook; também convém eliminar o deploy duplicado. Não rodei os testes.

# Primeira revisão

**Revisão estática:** não executei build, testes, servidor nem navegador. A leitura do código e das capturas encontrou os pontos abaixo.

## 1. Defeitos

### Confirmados

- **Alta — A expiração depende de novo build para quem não executa JavaScript.** O prazo é calculado corretamente até 23h59min59,999 no UTC−03, e o script troca corpo, título, metadados e JSON-LD quando roda. Mas, sem JavaScript, o navegador ou robô recebe o último HTML publicado. Se não houver build após 24/12/2026, a versão entregue ainda anuncia R$ 29,90. O CMS orienta fazer um deploy no dia seguinte, mas não encontrei agendamento automatizado no repositório. [campanhas.mjs](../../scripts/lib/campanhas.mjs) [CMS.md](../../CMS.md)

  **Correção:** automatizar o build pós-prazo ou assumir um procedimento operacional verificável para fazê-lo. Se houver agendamento configurado fora do repositório, não consegui confirmá-lo.

- **Alta — Uma menção promocional fora dos marcadores só gera aviso.** `foraDosMarcadores` procura a grafia exata `R$ 29,90`; o build imprime um aviso, mas continua publicando. Uma página escrita pelo CMS com a promoção fora dos marcadores pode permanecer com o preço depois do prazo. O teste também procura o arquivo original na raiz e pula rotas de artigos CMS que só existem no `dist`. [campanhas.mjs](../../scripts/lib/campanhas.mjs) [build-blog.mjs](../../scripts/build-blog.mjs) [test-campanhas.mjs](../../scripts/test-campanhas.mjs)

  **Correção:** fazer o build falhar diante de preços atuais fora dos marcadores, com exceção explícita para menções históricas; ampliar o teste para examinar as páginas geradas e variações de escrita do preço.

- **Média — O sitemap não acompanha alterações comerciais enquanto a campanha está ativa.** O código atualiza `lastmod` quando o prazo termina, mas não quando se altera preço, condição ou status de encerramento antecipado. O sitemap existente mantém, por exemplo, `/ofertas/` em 01/12 e a página da campanha em 08/12, apesar das alterações desta revisão. [campanhas.mjs](../../scripts/lib/campanhas.mjs) [sitemap.xml](../../sitemap.xml)

  **Correção:** atualizar o `lastmod` das rotas afetadas em cada mudança efetiva da campanha.

- **Média — Atalhos rápidos preenchem a categoria, mas não a lista.** O atalho tem `data-category`; o listener muda só o `<select>`. A lista recebe itens apenas pelos botões `data-item` dentro do formulário. Isso não cumpre literalmente o pedido de atalhos que preencham categoria **e** lista. [pagina.mjs](../../docs/proposta-d/fonte/pagina.mjs) [site.js](../../assets/site.js) [home.js](../../assets/home.js)

  **Correção:** mapear cada atalho para categoria e uma linha inicial da lista, ou ajustar o comportamento e o texto para deixar claro que o atalho escolhe apenas a categoria.

- **Média — A abertura mobile não está baixa.** Na captura 2, a ação de orçamento vem depois do título e da faixa de fotos; o texto e os atalhos vêm depois dela. Isso alonga o topo antes de a pessoa chegar aos atalhos. Há também um salto forte na tipografia: até 759 px o H1 pode chegar a 104 px; a partir de 760 px cai para o mínimo de 54 px. [home.css](../../docs/proposta-d/fonte/home.css)

  **Correção:** usar escala contínua entre esses breakpoints e reduzir a altura da abertura, aproximando busca, orçamento e departamentos das primeiras ações móveis.

- **Média — A barra fixa mobile não some no contato.** O código comenta que a barra deve desaparecer quando as ações já estão visíveis, mas observa apenas `.hero-ctas` e `#orcamento`; não observa `#contato`. Ao chegar ao contato, a barra mantém WhatsApp e orçamento junto das ações locais. [home.js](../../assets/home.js) [montar.mjs](../../docs/proposta-d/montar.mjs)

  **Correção:** observar `#contato` também, ou ajustar a barra para não repetir a ação local.

- **Média — O sistema ainda não cobre as páginas internas.** A home carrega `sistema.css` e `home.css`; o mostruário é adicionado à prévia. As páginas internas no `dist` continuam usando `site.css` e CSS próprios. O documento do sistema confirma que nenhuma foi migrada. A direção está preparada para reuso, mas o resultado ainda não é um sistema único para o site. [montar.mjs](../../docs/proposta-d/montar.mjs) [design-system.md](../../docs/proposta-d/design-system.md)

  **Correção:** migrar as páginas internas para os componentes compartilhados e retirar as regras duplicadas por página.

- **Baixa — A mudança de categoria não tem anúncio textual acessível.** O atalho altera o campo e dá retorno por animação visual. Não encontrei uma região viva ou outro anúncio para informar a mudança a quem navega com leitor de tela. [extra.js](../../docs/proposta-d/fonte/extra.js) [site.js](../../assets/site.js)

  **Correção:** anunciar a categoria escolhida em `aria-live` e emitir os eventos de mudança apropriados.

- **Baixa — A imagem da campanha continua no preload após o encerramento.** O preload da arte promocional está fora dos marcadores; um build histórico ainda pode solicitá-la mesmo que a página mostre a imagem genérica. Isso desperdiça transferência e mantém a arte vencida acessível como recurso. [ofertas/cimento-vila-velha-2990/index.html](../../ofertas/cimento-vila-velha-2990/index.html)

  **Correção:** condicionar o preload à campanha ativa ou removê-lo na versão histórica.

### Casos condicionais

- **Campanha com página própria e início futuro:** se a página já tiver marcadores, o build falha enquanto a campanha estiver agendada. O fluxo atual permite publicar a página somente quando começar. [campanhas.mjs](../../scripts/lib/campanhas.mjs)

  **Correção:** permitir uma versão neutra agendada, sem anúncio e sem falha de build.

- **Valores CMS usados em JSON-LD:** os valores recebem escape de HTML, não escape próprio de JSON. Com os dados atuais, simples, não há defeito visível; valores editáveis com `&` podem aparecer como `&amp;` no JSON-LD. Além disso, a troca do histórico escolhe o primeiro script JSON-LD da página; funciona nas páginas atuais, mas pode atualizar o bloco errado se um deles for acrescentado antes. [campanhas.mjs](../../scripts/lib/campanhas.mjs) [campanhas.mjs](../../scripts/lib/campanhas.mjs)

- **Precisão da virada:** o prazo inclui corretamente o último milissegundo do dia, mas uma página aberta só verifica a expiração a cada 30 segundos. A troca pode atrasar até esse intervalo em primeiro plano e mais em abas suspensas. [campanhas.mjs](../../scripts/lib/campanhas.mjs)

A validação de datas e o UTC−03 estão coerentes para as datas atuais da campanha. Não confirmei qualquer mudança futura nas regras de fuso; o código usa offset fixo, não uma zona IANA.

## 2. Crítica de design

A D é **uma direção coerente na home**, não uma colagem. O recorte inclinado inspirado no N reaparece na montagem fotográfica, na placa da oferta e nos estados de navegação. A tipografia condensada, os títulos em caixa alta, as linhas retas e as superfícies azul/laranja seguem a mesma gramática. A fotografia de abertura comunica variedade de materiais, e as fotos das categorias mantêm proporção consistente. O formulário preserva a estrutura funcional de orçamento com uma apresentação marcante.

O que falta para aprovação definitiva é resolver a altura do mobile, completar os atalhos da lista e aplicar o sistema às páginas internas. A captura mobile tem boa prioridade no cabeçalho, mas a ação de orçamento demora a aparecer por causa da sequência título–foto–CTA; a escala tipográfica também não transita bem perto de 760 px.

## 3. Notas

| Critério | Nota |
|---|---:|
| Qualidade visual | 8,5 |
| Personalidade | 8,5 |
| Experiência comercial | 7,5 |
| Celular | 6,5 |
| Acessibilidade | 7,0 |
| Desempenho provável | 6,5 |
| Reuso | 5,0 |

O desempenho é uma estimativa pelo código, não uma medição: há cinco imagens na abertura e três famílias de fonte web; por outro lado, há `srcset`, dimensões declaradas e imagens de categorias com carregamento tardio.

## 4. Parecer

**D como direção visual da home: aprovada com ajustes de mobile.** Como direção definitiva do site inteiro, ainda não: as páginas internas não usam o sistema proposto.

**Fonte de campanhas para publicação separada do design: ainda não aprovada.** A estrutura para dados, histórico, metadados e JSON-LD está bem organizada, mas faltam duas garantias para sustentar a regra de que nenhuma página anuncia a oferta vencida:

1. um build pós-prazo garantido para páginas e robôs sem JavaScript;
2. bloqueio de publicação para preços promocionais fora dos marcadores, incluindo artigos CMS gerados.

Depois disso, atualizaria `lastmod` nas alterações comerciais e corrigiria os atalhos mobile.

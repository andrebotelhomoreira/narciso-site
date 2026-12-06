# Fase 2: redesign da homepage

Branch `fase-2-homepage`, criada a partir da `main` publicada (`ec08508`) e com o registro da publicação das fases 0 e 1. Só a home muda. As outras 32 páginas recebem apenas um acréscimo de medição no `assets/site.js` compartilhado (`select_content` em links com `data-track`), que só atua onde esses atributos existem. Hoje, só a home os tem.

## Referências analisadas

Os sites da Leroy Merlin, Obramax e Home Depot recusaram a leitura automatizada (HTTP 403), e o da C&C não respondeu. Lemos a home da Telhanorte e os resumos públicos dos estudos da Baymard sobre Leroy Merlin, Home Depot e Lowe's. O que segue combina isso com padrões conhecidos do varejo de construção. Não copiamos layouts nem identidades.

| Prática observada | Como entrou na Narciso |
|---|---|
| Busca em destaque no cabeçalho | Busca de materiais no cabeçalho, com sinônimos do balcão ("cano", "fio", "piso"). Roda no navegador, sem backend |
| Lista de departamentos sempre à mão | Faixa de categorias logo abaixo do cabeçalho, com rolagem horizontal no celular |
| Navegação por ambiente ou projeto (Telhanorte: "Ambientes") | **Etapas da obra**: fundação, paredes, instalações e acabamento, cada uma com categoria, calculadora e guia |
| Canal de televendas por WhatsApp | O orçamento pelo WhatsApp continua sendo a ação principal: CTA no hero, atalhos por categoria, barra fixa no celular e botão flutuante |
| Vitrine fotográfica de categorias | Grade com recorte padronizado, card de destaque para materiais básicos e bloco "Todas as categorias" |
| Serviços, blog e FAQ no fim da home | Calculadoras, guias e FAQ mantidos e mais ligados entre si |
| Carrosséis de ofertas com preço | **Não adotado.** Sem preço e sem estoque confirmados, a home só leva às campanhas publicadas em `/ofertas/`, com data de validade |
| Seletor de região e estoque por loja | Não se aplica: é uma loja só. O endereço fica na faixa superior e no contato |

## O que mudou na home

As seções estão listadas na ordem da página:

1. Cabeçalho com busca e navegação (Materiais, Etapas da obra, Calculadoras, Guias, Ofertas, Contato), seguido da faixa de categorias.
2. Hero claro, com o mesmo H1, o CTA de orçamento, atalhos de orçamento por categoria e a foto em tamanhos responsivos.
3. Faixa de confiança, só com fatos verificáveis.
4. Vitrine de categorias, agora com 7 categorias, incluindo churrasqueiras.
5. Etapas da obra (seção nova, `#etapas`).
6. Orçamento (`#orcamento`), que subiu e agora vem logo depois das etapas.
7. Calculadoras (seção nova, `#calculadoras`).
8. Ofertas e campanhas (faixa nova, `#ofertas`).
9. Guias (seção nova, `#guias`).
10. A Narciso, Vale Encantado, Dúvidas e Contato, com os mesmos textos. Uma frase nova liga as páginas "perto de mim" e "Vale Encantado".
11. Rodapé em quatro colunas, com todos os links anteriores mais as cinco calculadoras.

Os títulos, os metadados, o canonical, o JSON-LD, o H1, todos os títulos de seção anteriores, todos os links internos e de WhatsApp anteriores e as âncoras públicas foram preservados. O teste `scripts/test-home-preservacao.mjs` verifica isso.

## Melhorias de UX e conversão

- **Orçamento mais perto.**
  - Atalhos "Orçamento rápido" no hero preenchem a categoria do formulário.
  - O formulário subiu e fica logo depois das etapas.
  - Cada card de categoria tem "Pedir orçamento".
  - A barra fixa do celular e o botão flutuante do WhatsApp foram mantidos.
- **Busca no vocabulário do balcão:** "cano" leva a Hidráulica, "fio" a Elétrica, "argamassa" à calculadora e à categoria. Quando nada é encontrado, a busca oferece o orçamento, em vez de um beco sem saída.
- **Navegação por etapa da obra:** cada etapa liga categoria, calculadora e guia, o que reforça os links internos entre conteúdo informativo e comercial.
- **Vitrine com recorte padronizado:** cada card diz o que aparece na foto e lembra que é preciso consultar a disponibilidade.
- **Acessibilidade:**
  - foco visível com contraste de pelo menos 3:1 nos dois temas;
  - alvos de toque de no mínimo 24 px;
  - a busca funciona pelo teclado (setas e Esc) e anuncia o número de resultados para leitores de tela;
  - movimento reduzido respeitado;
  - impressão com todas as seções.

## Medição (GA4)

Os eventos da fase 1 foram preservados: `quote_form_start` (interaction), `quote_request` (intent) e `whatsapp_click` (click). O teste confirma que os novos links não os disparam.

O evento novo é `select_content`, que mede navegação. Ele só existe em links com `data-track` e registra:

| Parâmetro | Valores |
|---|---|
| `content_type` | `category`, `stage`, `calculator`, `guide`, `offer` ou `search_result` |
| `item_id` | O destino do próprio link: uma rota do site ou uma âncora da página |

O evento nunca leva texto digitado. Ele mede navegação, não intenção de compra.

## Testes

| Teste | Resultado |
|---|---|
| Build, Guia da Obra e Orçamento | Aprovados |
| `test-home-preservacao.mjs` (novo) | Metadados, JSON-LD, H1, 18 títulos, 54 links internos, 7 links de WhatsApp e 9 âncoras de antes preservados |
| `test-seo-regression.mjs` | 33 páginas, 412 verificações e 0 diferenças, com 5 mudanças aprovadas: 4 da home e 1 da fase 1 |
| `test-home-busca.mjs` (novo) | 33 casos: sinônimos, plurais, acentos, maiúsculas, termos curtos, medidas e sem resultado |
| Navegador (prévia) | 26 verificações: busca, teclado, eventos sem texto digitado, eventos de conversão, 5 larguras (320 a 1440 px) nos 2 temas, rolagem horizontal, alvos de toque e funcionamento sem JavaScript |
| Âncoras | `#orcamento`, `#etapas`, `#duvidas`, `#produtos` e `#contato` pousam logo abaixo do cabeçalho fixo, tanto por clique quanto por endereço com # |
| Prévia comparada ao build | 36/36 arquivos idênticos; a 404 responde 404; as outras 32 páginas são iguais à produção, exceto pela versão do `site.js` |

## Desempenho

Medições do Deploy Preview e da produção, intercaladas, em 4G lento: 562 ms de latência, 1,44 Mbps e CPU 4x mais lenta no celular. São medianas de 7 carregamentos sem cache, com a barra de colaboração da Netlify bloqueada.

| | Produção (antes) | Prévia (depois) |
|---|---|---|
| LCP no celular | 2,95 s (foto) | **2,38 s** (H1) |
| CLS no celular | 0,004 | 0,000 |
| LCP no desktop | 1,92 s | **1,67 s** |
| CLS no desktop | 0,000 | 0,009 |
| Peso da carga inicial | 601 KB | **380 KB** (celular) e 365 KB (desktop) |

O que fez diferença:

- **Foto do hero via Image CDN, com tamanhos responsivos:** 24 a 54 KB, contra os 81 KB do original.
- **Preload só no desktop.** No celular a foto fica abaixo do texto.
- **`content-visibility:auto` nas seções abaixo da dobra.** Na medição local, a primeira pintura caiu de ~3,0 s para ~2,4 s. O recurso é desligado antes de qualquer rolagem até uma âncora, e ao imprimir.

## Revisão do Codex

| Etapa | Veredito | Correções |
|---|---|---|
| Plano | 3 P1, 3 P2 e 1 P3 | Medição por um único caminho (`select_content` via `track()`). Churrasqueiras sem atalho de orçamento. Nenhum painel aninhado no cabeçalho. Teste de preservação por destinos, títulos e âncoras. A busca e as ofertas, que o Codex sugeriu adiar, ficaram porque foram pedidas, mas em versão compacta: ofertas sem preço e busca sem envio de dados |
| Implementação, rodada 1 | 0 P1, 2 P2 e 5 P3 | Busca (status `aria-live`, setas, Esc, palavras de ligação, sem resultado leva ao orçamento). Contraste do foco. `item_id` derivado do destino. `sizes` do hero. Texto "Na foto" nos cards. Contraste do H1 |
| Implementação, rodada 2 | **Aprovado com ressalvas** | Foco no tema claro, `sizes` entre 700 e 860 px, impressão, foto do card de alvenaria e rolagem manual durante o carregamento das fontes. Tudo foi corrigido e verificado no navegador |
| Auditoria final, rodada 1 | **Aprovado com ressalvas** (0 P1, 3 P2, 2 P3) | P2 corrigidos: foco em anel duplo (contorno #b3480d com halo branco, 3:1 ou mais em qualquer fundo); borda da busca com 3,6:1 ou mais; link de salto com 4,9:1; busca com plural e singular equivalentes, termos curtos exatos e categoria antes da calculadora; `item_id` restrito a rotas editoriais e âncoras fixas |
| Auditoria final, rodada 2 | **Aprovado com ressalvas não bloqueantes** (0 P1) | Números e unidades soltas ("10 mm") deixaram de pontuar na busca, e "guias" abre o índice geral. Ficaram como P3: a animação `.reveal` global, anterior à fase 2 (o texto está no HTML inicial), e o filtro de `item_id`, que valida o formato das rotas editoriais, sem uma lista de páginas existentes |

### Modelos e níveis de raciocínio (conferidos nos registros locais)

Os registros são `~/.codex/sessions/**/*.jsonl` (campo `turn_context`) e o histórico desta sessão do Claude Code.

| Etapa | Agente | Modelo | Nível de raciocínio |
|---|---|---|---|
| Implementação e coordenação | Claude Code | Claude Opus 5.5 (`claude-opus-5-5`) | medium, registrado em todas as respostas da sessão |
| Crítica do plano (08:37) | Codex CLI 0.174.0 | gpt-6.2-sol | Não informado na chamada; o padrão do modelo é **low** |
| Implementação, rodada 1 (08:47) | Codex | gpt-6.2-sol | **high** |
| Implementação, rodada 2 (09:38) | Codex | gpt-6.2-sol | Não informado; padrão **low** |
| Auditoria final, rodadas 1 e 2 (18:26 e 18:34) | Codex | gpt-6.2-sol | **xhigh**, passado diretamente com `--effort xhigh` |

O pedido de raciocínio elevado ia no texto da tarefa, e o agente intermediário do plugin só repassa o nível quando ele vem como parâmetro. Por isso duas revisões rodaram no padrão. A auditoria final foi chamada diretamente com o parâmetro, e o registro confirma o "xhigh".

## Pendências: fotografias e informações comerciais

Nenhuma destas informações foi inventada. Enquanto não forem confirmadas, a home não menciona nenhuma delas.

1. **Fotos próprias da loja:** fachada, balcão, corredores, estoque de cimento e areia, equipe. Servem para a faixa de confiança, para o card de destaque e para "Venha visitar a loja". Especificação: produto ou ambiente real, luz uniforme, sem texto sobreposto, pelo menos 1200 px no lado maior.
2. **Fotos de produto sem arte de anúncio.** As atuais (furadeira, Cortag, Fortlev, Carfort, Corfio, Nassau) são peças de divulgação com texto, o que pesa no recorte padronizado.
3. **Horário de funcionamento:** confirmar para exibir no cabeçalho e no contato. A marcação `openingHours` no JSON-LD também depende disso.
4. **Bairros atendidos pela entrega sem frete:** a lista permitiria ser específico em vez de dizer "consulte o seu".
5. **Formas de pagamento e parcelamento.**
6. **Ofertas vigentes:** a única campanha publicada (Black Friday, 27/11/2026) já terminou. Para mostrar ofertas na home, é preciso definir produtos, preços, validade e quem atualiza a informação.
7. **Avaliações:** a home só leva ao perfil no Google Maps. Exibir nota ou depoimentos exige dados reais e autorização.
8. **Marcas trabalhadas:** uma faixa de marcas depende de confirmação.

## Indexabilidade

O HTML servido contém todo o texto (cerca de 1.550 palavras) e todos os links, inclusive os das seções abaixo da dobra. A mesma resposta (200, 45.853 bytes) foi obtida com os agentes Googlebot, Bingbot e GPTBot. `content-visibility:auto` só adia o layout e a pintura; o conteúdo continua no DOM. Nada depende de JavaScript para existir no HTML. O painel de resultados da busca começa vazio e oculto, e as imagens dos cards são links duplicados com `aria-hidden`, porque o link em texto ao lado leva ao mesmo destino. `robots.txt`, `sitemap.xml` e `netlify.toml` não mudaram.

## Rollback

O estado da produção antes do merge está em `tests/producao-antes-fase-2.json`, com 38 endereços. Ele é idêntico ao registro feito depois da fase 1: não houve edições pelo CMS no intervalo.

1. **Imediato, pelo painel da Netlify:** Deploys → último deploy de produção do commit `ec08508` → **Publish deploy**. O site volta sem novo build. Para que o próximo push não republique a home nova, faça também o passo 2.
2. **Pelo Git:** na `main`, `git revert -m 1 <commit do merge>` e push. A Netlify gera e publica o build anterior.
3. **Conferência:** `node scripts/estado-site.mjs https://narcisomaterial.com.br tests/producao-agora.json "Conferência"` e comparação dos hashes com `tests/producao-antes-fase-2.json`. Depois de um rollback pelo Git, só os arquivos com `?v=` podem ter um hash diferente.

Não há service worker, redirects ou mudanças de cache. Duas coisas não voltam atrás: as variantes da foto já geradas pela Image CDN, que deixam de ser usadas, e os eventos `select_content` já enviados ao GA4.

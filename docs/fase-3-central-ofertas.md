# Fase 3: central de ofertas (arquitetura e requisitos)

**Situação:** documento de especificação. Nada disto foi implementado nesta etapa.
- O site, a configuração da Netlify e o Pages CMS continuam como estão.
- Nenhum build agendado foi ativado.

**Base:** detalha a proposta da seção 8 de [fase-3-diagnostico.md](fase-3-diagnostico.md), aprovada para planejamento.

**Marcação:** [C] indica um fato conferido no repositório em 06/12/2026. O restante é requisito ou proposta.

## 1. Situação atual [C]

**`/ofertas/`**
- Título "Ofertas de Material de Construção em Vila Velha | Narciso".
- Lista a Black Friday 2026 como campanha com data.

**`/ofertas/black-friday-2026/`**
- 8 cartões (`of-card`), cada um com preço (`of-price`), e um único aviso de status (`of-status`, `data-campaign-status`) para a campanha inteira.
- Valores anunciados para 27/11/2026, hoje apresentados como históricos.
- Dados estruturados `ItemList` com descrição textual, sem `Offer`.

**`assets/ofertas.js`**
- Tem a data `2026-11-27` fixa no código. Serve para uma única campanha.
- Troca o texto de status ao abrir a página e a cada minuto, no fuso `America/Sao_Paulo`.

**Pages CMS** (`.pages.yml`)
- Só gerencia `content/artigos`.
- Cada nova campanha exige HTML escrito à mão.

## 2. Objetivos e limites

**Objetivos**
1. Cadastrar uma campanha no Pages CMS sem escrever HTML.
2. Uma oferta vencida nunca aparece como vigente, nem para o visitante, nem para o buscador. A exceção é o intervalo até o próximo build, que é declarado na própria página (item 5).
3. Preservar o histórico, as URLs e os metadados existentes.
4. Levar cada oferta à categoria correspondente e ao orçamento pelo WhatsApp, com medição sem dados pessoais.

**Fora do escopo** (precisa de autorização separada)
- Build agendado ou *build hook*, que muda a configuração da Netlify.
- Integração com estoque, ERP ou preços em tempo real.
- Preço calculado, desconto calculado ou "de/por" que não esteja no anúncio original.

## 3. Modelo de dados (Pages CMS)

**Coleção:** `content/ofertas/`, com um arquivo JSON por campanha (`{slug}.json`). Usa o mesmo padrão da coleção `artigos`, em `.pages.yml`.

### Campanha

| Campo | Tipo | Regra |
|---|---|---|
| `title` | texto | Obrigatório, até 70 caracteres |
| `slug` | texto | Obrigatório, `^[a-z0-9-]{3,60}$`. É imutável depois de publicado, porque vira `/ofertas/{slug}/` |
| `published` | booleano | Rascunho não gera página nem entra no sitemap |
| `start` / `end` | data (AAAA-MM-DD) | Obrigatórios. `end ≥ start`. Fuso `America/Sao_Paulo` |
| `summary` | texto | Até 160 caracteres. Vira a meta description, se não houver outra |
| `conditions` | texto longo | Condições **como anunciadas** (por exemplo "válido enquanto durarem os estoques"). Vazio quando o anúncio não informa |
| `source` | texto | Obrigatório. Onde a oferta foi divulgada, por exemplo "Arte do Instagram de 27/11/2026". Fica interno e não aparece na página |
| `items` | lista | De 1 a 40 itens |

### Item

| Campo | Tipo | Regra |
|---|---|---|
| `name` | texto | Obrigatório, como anunciado |
| `brand` | texto | Opcional. Vazio quando o anúncio não informa: a página não deve inventar a marca |
| `spec` | texto | Opcional: medida, embalagem ou tipo, como anunciado |
| `unit` | texto | Opcional: a unidade **como anunciada** (saco 50 kg, m², unidade…). Vazia quando o anúncio não informa; nunca é deduzida |
| `price` | número | Obrigatório, maior que 0, com no máximo 2 casas decimais. Item sem preço no anúncio não entra na campanha |
| `payment` | texto | Opcional. Só quando o anúncio informa (por exemplo "à vista") |
| `category` | lista fixa | Uma das rotas existentes de `/materiais/…`. É validado no build |
| `image` / `image_alt` | mídia / texto | Opcionais. Se houver imagem, o texto alternativo é obrigatório |
| `id` | texto | Gerado a partir do nome (`^[a-z0-9_]{3,40}$`) e usado só como identificador no GA4 |

Nenhum campo é preenchido automaticamente. O que não constar do anúncio fica em branco, e a página omite o dado.

## 4. Build

O `scripts/build-blog.mjs` ganha uma etapa de ofertas, sem dependências novas.

1. **Validação**, com falha no build e mensagem clara se algo estiver errado:
   - datas reais e `end ≥ start`;
   - preço válido;
   - `slug` único e diferente de qualquer rota existente;
   - categoria existente;
   - texto alternativo presente quando há imagem;
   - nenhum campo com URL externa fora da lista permitida.
2. **Geração**:
   - `/ofertas/` com as campanhas ordenadas por data e títulos neutros ("Campanhas" e "Histórico"). A divisão em vigentes, próximas e encerradas e os selos são aplicados no navegador (camada b, seção 5), para que uma campanha vencida nunca fique sob um título estático de "vigentes";
   - `/ofertas/{slug}/` para cada campanha;
   - entradas no `sitemap.xml`. Uma campanha encerrada continua no sitemap, com `lastmod` do encerramento.
3. **Estado calculado na data do build**, no fuso de São Paulo:
   - **próxima**: hoje < início;
   - **vigente**: início ≤ hoje ≤ fim, da 00:00 do início às 23:59:59 do fim;
   - **encerrada**: hoje > fim.
4. **Testes no build:**
   - a página gerada a partir da Black Friday migrada é igual à atual em title, description, canonical, H1, JSON-LD e nos 8 registros, conferido pela baseline de SEO;
   - uma campanha encerrada no momento do build nunca tem `Offer` nem selo de vigência.
5. **HTML neutro quanto ao estado.** O HTML estático nunca afirma que a campanha está vigente. Ele mostra só as datas ("Valores anunciados para 27/11/2026" ou "Campanha de dd/mm a dd/mm"), e o CTA é neutro ("Consultar no WhatsApp"). Assim, uma página gerada antes do vencimento e aberta depois, inclusive sem JavaScript, continua correta. Selo e CTA de vigência só aparecem pela camada (b) do item 5, no navegador, conferindo a data.

## 5. Encerramento: três camadas

**(a) HTML correto mesmo depois de vencer**, obrigatória.
- Toda campanha traz a validade por extenso no próprio texto, por exemplo: "Valores anunciados para 27/11/2026. Depois dessa data, são históricos e não representam o preço atual."
- O texto nunca diz "hoje" nem "agora".

**(b) Navegador**, obrigatória.
- Um `ofertas.js` genérico lê `data-start` e `data-end` de cada campanha no HTML.
- Ele aplica o estado na abertura da página, a cada minuto e quando a aba volta a ficar visível (`visibilitychange`):
  - move o cartão para o histórico;
  - troca o selo e o CTA.
- Substitui a data fixa atual.
- Sem JavaScript, vale a camada (a).

**(c) Republicação no dia seguinte ao fim**, opcional e **não ativada**.
- Exige um *build hook* da Netlify e um agendador: uma função agendada da Netlify ou uma ação agendada do GitHub.
- É uma mudança de configuração de produção. **Só com autorização expressa.**
- Sem ela, o HTML servido aos buscadores continua com a campanha no bloco do build anterior até o próximo build. Como esse HTML não afirma vigência e só mostra datas (requisito 5 da seção 4), nada nele pode ser lido como preço atual depois do vencimento.

## 6. Visual

O visual reaproveita os componentes da home e da categoria piloto (`hx-`, `cx-`), nos temas claro e escuro.

| Estado | Preço | Selo | CTA |
|---|---|---|---|
| Vigente (só no navegador, camada b) | Em destaque | "Válida até dd/mm" | "Pedir pelo WhatsApp" |
| Próxima | Oculto até o início, se a loja preferir | "A partir de dd/mm" | "Consultar no WhatsApp". Não há aviso automático: a loja não confirmou esse atendimento |
| Encerrada | Cinza, com o rótulo "Valor anunciado em dd/mm" | "Encerrada em dd/mm" | "Consultar preço atual" |

- O estado nunca depende só da cor: o selo é sempre textual.
- Sem campanha vigente, `/ofertas/` diz isso no topo e oferece o orçamento.
- Nas categorias, um bloco opcional "Ofertas desta categoria" mostra só as campanhas vigentes daquela categoria. Se não houver, ele não aparece.

## 7. WhatsApp e GA4

**Mensagens pré-preenchidas**
- Vigente: "Olá! Vi a oferta {campanha}: {item} ({unidade}). Podem confirmar preço e disponibilidade?"
- Encerrada: "Olá! Gostaria do preço atual de {item} ({unidade})."

**Eventos**
- Usam os já existentes:
  - `whatsapp_click`, com `page_category` e `cta_location` da fase 3;
  - `select_content` com `content_type: offer`.
- Parâmetros novos permitidos, sempre identificadores fixos e por lista:
  - `offer_id`: o slug da campanha;
  - `offer_item`: o id do item;
  - `offer_state`: `vigente`, `proxima` ou `encerrada`.
- Nunca vão para o GA4: preço, nome digitado ou texto da mensagem.
- Clique continua sendo intenção (`lead_stage: click`), não venda.

## 8. Dados estruturados

- `/ofertas/`: `CollectionPage` e `ItemList`, com as campanhas.
- `/ofertas/{slug}/`: `WebPage` e `ItemList`, com descrições datadas, como na Black Friday atual.
- `Offer` com `priceValidUntil`: **só se a camada (c) for autorizada.** Sem republicação no dia seguinte ao fim, o `Offer` ficaria no HTML depois do vencimento, então não é usado. Com a camada (c), vale só para campanha vigente, com item claramente identificado e autorização da loja. Ao vencer, o build seguinte remove o `Offer` e mantém o registro histórico.
- Não usar `AggregateRating`, `Review` nem `availability` sem fonte.

## 9. Preservação de URLs e migração da Black Friday

- `/ofertas/` e `/ofertas/black-friday-2026/` mantêm URL, title, description, canonical, H1 e conteúdo.
- A Black Friday vira `content/ofertas/black-friday-2026.json`, com os 8 itens copiados literalmente do HTML atual. O que o cartão não informa (unidade, marca, pagamento) fica vazio, sem dedução. Em seguida:
  - comparação automatizada do HTML gerado com o atual;
  - aprovação na baseline de SEO só para as diferenças de marcação.
- Nenhuma campanha é apagada: encerrada vai para o histórico.
- Se uma campanha precisar sair do ar por erro, ela passa a `published: false`, e o build gera um redirecionamento 301 para `/ofertas/`. Esse 301 também precisa de aprovação.

## 10. Critérios de aceite

1. Cadastrar, publicar e encerrar uma campanha de teste num Deploy Preview, sem tocar em HTML.
2. Uma campanha com `end` no passado aparece como encerrada (sem a camada c, que não está ativada):
   - no HTML gerado depois do vencimento;
   - numa página **gerada antes do vencimento e aberta depois**: sem JavaScript, só datas e CTA neutro, sem selo de vigência nem `Offer`; com JavaScript, encerrada pela camada (b), com o relógio adiantado no teste.
3. A baseline de SEO das duas páginas atuais não muda sem aprovação explícita.
4. Os testes de privacidade (`test-orcamento.mjs`) cobrem os parâmetros novos.
5. Os temas claro e escuro, o foco visível e os alvos de 24 px seguem as regras das fases 2 e 3.

## 11. Decisões pendentes da loja

- Se as ofertas devem mostrar a forma de pagamento quando o anúncio a trouxer.
- Se campanhas "próximas" devem mostrar o preço antes do início.
- Se autoriza `Offer` nos dados estruturados para campanhas vigentes.
- Se autoriza a camada (c), com *build hook* e agendamento, que muda a configuração da Netlify.
- Quem cadastra as campanhas no Pages CMS, e com qual fonte, como arte ou post.

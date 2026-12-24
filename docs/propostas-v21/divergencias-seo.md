# Divergências de SEO: herdadas e das propostas

Situação em 22/12/2026. **Nada aqui foi aprovado.** A baseline (`tests/seo-baseline.json`) não foi alterada nesta fase. Cada item precisa da decisão do responsável pelo site.

## 1. As 18 divergências herdadas da `main`

Já existem na produção. Vêm de duas publicações posteriores à última atualização da baseline (07/12) e aparecem iguais na `main`, na V2 e nas propostas A, B e C.

### Publicação de 08/12 (`8b15af2`): promoção de cimento a R$ 29,90

| # | Página | Campo | O que mudou |
|---|---|---|---|
| 1 | `/ofertas/cimento-vila-velha-2990/` | existe | Página nova, ausente na baseline |
| 2 | `/sitemap.xml` | urls | Entrou a URL acima |
| 3 | `/ofertas/` | headings | Novo H3 "Cimento de 50 kg por apenas" |
| 4 | `/ofertas/` | jsonLd | A promoção virou o item 1 da lista; a Black Friday passou ao item 2 |
| 5 | `/ofertas/` | mainText | Introdução reescrita e bloco "Oferta vigente · até 24/12/2026" |
| 6 | `/ofertas/` | internalLinks | Dois links novos para a promoção |
| 7 | `/material-construcao-vale-encantado/` | mainText | Uma frase nova sobre a promoção |
| 8 | `/material-construcao-vale-encantado/` | internalLinks | Um link novo para a promoção |
| 9 | `/blog/onde-comprar-cimento-vila-velha/` | mainText | Aviso da oferta, link no rodapé e data de atualização de 15/11 para 08/12 |
| 10 | `/blog/onde-comprar-cimento-vila-velha/` | internalLinks | Dois links novos para a promoção |

### Publicação de 16/12 (`0731222`): ampliação da calculadora de tijolos

Todas em `/calculadoras/tijolos/`.

| # | Campo | Antes → agora |
|---|---|---|
| 11 | title | "Calculadora de tijolos por metro quadrado \| Narciso" → "Calculadora de tijolos por m²: quantidade e perdas \| Narciso" |
| 12 | description | Texto novo, que cita Vila Velha e convida a consultar materiais |
| 13 | headings | 3 subtítulos deram lugar a 12, incluindo 4 perguntas frequentes |
| 14 | og | Título e descrição acompanham os itens 11 e 12 |
| 15 | twitter | Título e descrição, antes ausentes, foram incluídos |
| 16 | jsonLd | `name` e `description` novos e `dateModified` de 16/12 |
| 17 | mainText | Conteúdo ampliado, com exemplo, medição e perguntas |
| 18 | internalLinks | Textos de link novos e links para `/calculadoras/` e área gourmet |

### Leitura técnica, para apoiar a decisão

- Nenhuma URL antiga foi removida, e os canônicos não mudaram.
- Os itens 11 a 18 parecem uma ampliação intencional. O H1 foi mantido.
- **Os itens 1 a 10 têm prazo.** A oferta termina em 24/12/2026. Na home ela some sozinha, mas em `/ofertas/`, na página da promoção, em `/material-construcao-vale-encantado/` e no artigo do cimento o texto é fixo e continuará no ar até alguém editar. *(Atualização de 23/12: resolvido na branch pela [fonte de campanhas](../proposta-d/README.md#campanhas-e-ofertas), ainda não publicada.)* Vale decidir a retirada ou o arquivamento antes de aprovar uma baseline que torne esses textos permanentes.

## 2. Diferenças das propostas na home

Não são herdadas: resultam das propostas. O teste as acusa porque a baseline guarda aprovações escritas para a V2. **Essas quatro aprovações entraram no commit `47f3e02`, que é só um checkpoint técnico; se a V2 for descartada, devem ser revistas junto.**

| Campo de `/` | A | B | C | Motivo |
|---|---|---|---|---|
| headings | muda | muda | muda | Mesmos 18 títulos, em outra ordem (ofertas sobe para depois da abertura) |
| mainText | muda | muda | muda | Mesma ordem nova; saem rótulos de botões repetidos |
| internalLinks | muda | muda | muda | Saem links duplicados; todos os destinos continuam na página |

São 3 diferenças por proposta: o teste acusa 21 no total, contra 18 na V2. A baseline guarda quatro aprovações da home, e a de `waLinks` continua valendo.

Sem diferença nas três: links de WhatsApp, title, description, canonical, robots, Open Graph, Twitter, JSON-LD e H1. O teste `test-home-preservacao` passa nas três: 18 títulos, 54 links internos, 7 links de WhatsApp e 9 âncoras.

Depois da escolha, a baseline da home deve ser atualizada só para a proposta aprovada, em mudança separada das 18 acima.

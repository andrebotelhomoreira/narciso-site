# As três novas divergências de SEO da home

Situação em 23/12/2026. Nada foi aprovado e `tests/seo-baseline.json` não mudou. As 18 divergências herdadas da `main` continuam documentadas à parte, em [divergencias-seo.md](../propostas-v21/divergencias-seo.md), e são as mesmas aqui.

O teste acusa 21 diferenças na D: as 18 herdadas e 3 na página `/`. Elas aparecem porque a home foi reorganizada; o teste compara texto e ordem exatos.

| Campo de `/` | O que mudou diante da V2 | Efeito |
|---|---|---|
| `headings` | Os mesmos títulos, com os mesmos níveis. Só a ordem muda: ofertas sobe para logo depois da abertura, e elétrica, hidráulica e revestimentos trocam de posição entre si | Nenhum título perdido |
| `internalLinks` | Entram os departamentos do topo e os atalhos. Saem os botões repetidos "Pedir orçamento de…" e "Ver…" das categorias | **Nenhum destino perdido.** O texto do link passa a ser o nome do departamento |
| `mainText` | 1179 palavras, contra 1206. Entram "Da fundação ao acabamento" e o rótulo dos atalhos; saem os textos dos botões repetidos | Nenhum parágrafo removido |

Diante da home publicada hoje, a D aponta para 16 destinos a mais (calculadoras, guias e etapas), sem perder nenhum, e tem 1179 palavras contra 828.

São idênticos aos da home publicada: título, descrição, canonical, robots, H1, Open Graph, Twitter e JSON-LD.

**Avaliação:** as três são consequência esperada do novo desenho e não trazem perda identificada. Uma troca de ordem e de texto de link pode mexer em posições no Google, para mais ou para menos; isso só se mede depois de publicar.

**Quando aprovar:** atualize a baseline só nesses três campos de `/`, em mudança separada das 18. Para repetir a comparação:

```
node docs/proposta-d/comparar-seo.mjs <dist da D> <dist da V2>
```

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

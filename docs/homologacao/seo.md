# SEO, AEO e GEO: auditoria das divergências

Auditoria de 23/12/2026. Classes: **Legítima**, **Melhoria**, **Regressão**, **Correção** (precisava de conserto).

## Como a baseline passou a funcionar

A baseline antiga era de 07/12. Atualizá-la com a promoção no ar tornaria "permanente" um texto que vence em 24/12. Por isso ela agora é gravada, e o teste roda, sobre um build **com data posterior às campanhas**, que é o estado duradouro do site:

```powershell
$env:NARCISO_AGORA="2026-12-25T12:00:00-03:00"; node scripts/build-blog.mjs; node scripts/test-seo-regression.mjs dist
```

Depois rode `Remove-Item Env:NARCISO_AGORA` e refaça o build normal. O estado vigente das campanhas é conferido por `scripts/test-campanhas.mjs`.

## As 18 divergências herdadas

| # | Página e campo | Classe | Evidência e decisão |
|---|---|---|---|
| 1 | `/ofertas/cimento-vila-velha-2990/`: página nova | Legítima | Página publicada de propósito em 08/12, com canonical, um H1 e dados próprios. Fica como registro histórico, sem mudar de URL |
| 2 | `/sitemap.xml`: URL nova | Legítima | É a página do item 1. Nenhuma URL saiu |
| 3 | `/ofertas/` títulos: H3 da promoção | Legítima | Um H3 novo na lista de campanhas; os anteriores continuam |
| 4 | `/ofertas/` JSON-LD: promoção vira item 1 | **Correção** | Não tinha prazo. Agora o build troca pelo item histórico no fim da campanha |
| 5 | `/ofertas/` texto: "Oferta vigente" | **Correção** | Texto fixo ficaria no ar depois do prazo. Agora sai sozinho |
| 6 | `/ofertas/` links: dois para a promoção | Legítima | Levam à página do item 1, que continua existindo |
| 7 | `/material-construcao-vale-encantado/` texto: frase da promoção | **Correção** | Mesma falha do item 5, mesmo conserto |
| 8 | idem, link | Legítima | Destino válido antes e depois do prazo |
| 9 | `/blog/onde-comprar-cimento-vila-velha/` texto: aviso e data | **Correção** | Aviso sem prazo. A data de atualização é correta: a página mudou naquele dia |
| 10 | idem, links | Legítima | Destino válido antes e depois do prazo |
| 11 | `/calculadoras/tijolos/` title | Melhoria | 60 caracteres, mantém o termo principal e diz o que calcula |
| 12 | idem, description | Melhoria | 146 caracteres; cita as medidas pedidas e a cidade |
| 13 | idem, títulos: de 3 para 12 | Melhoria | H1 mantido, níveis em ordem, quatro perguntas respondidas no texto |
| 14 | idem, Open Graph | Legítima | Acompanha title e description |
| 15 | idem, Twitter | Melhoria | Título e descrição não existiam |
| 16 | idem, JSON-LD | Legítima | Nome, descrição e `dateModified` iguais ao que a página mostra |
| 17 | idem, texto ampliado | Melhoria | Conta refeita: 5 × 2,8 = 14 m²; menos 2 = 12; × 25 = 300; + 10% = 330. Igual ao resultado da calculadora. O trecho antigo da fórmula continua, com outras palavras |
| 18 | idem, links | Melhoria | Os destinos antigos continuam; entram `/calculadoras/` e o guia de área gourmet |

Resultado: 8 legítimas, 6 melhorias, 4 que precisavam de correção e já foram corrigidas. Nenhuma regressão.

"Melhoria" aqui é avaliação de conteúdo e de técnica. Não há dado de busca antes e depois para afirmar ganho de posição.

## As 3 da home

`headings`, `mainText` e `internalLinks` mudam porque a ordem das seções mudou e saíram links repetidos. O teste `test-home-preservacao` confirma: metadados, JSON-LD e H1 iguais, 18 títulos, 54 links internos, 7 links de WhatsApp e 9 âncoras.

## O que a migração das internas muda

O miolo (`<main>`) das 25 páginas foi comparado antes e depois: título, descrição, canonical, robots, Open Graph, Twitter, JSON-LD, títulos, texto, links, formulários, âncoras e textos alternativos.

| Página | Mudança | Classe |
|---|---|---|
| Todas | Topo e rodapé são os da home. Conferido por script: nenhum título e nenhum destino interno antigo se perdeu nas 34 páginas | Legítima |
| Todas as internas | Um link de WhatsApp a menos (o do topo, que repetia o do conteúdo), dois a menos nas cinco páginas de listagem e oferta. Todas mantêm entre 2 e 9 | Legítima |
| `/blog/`, `/materiais/`, `/ofertas/` e as duas promoções, `/blog/onde-comprar-cimento-vila-velha/` | O link de WhatsApp do topo ou rodapé antigo, com mensagem pronta, deu lugar ao botão "Pedir orçamento" e ao telefone. Os links de WhatsApp do conteúdo continuam | Legítima |
| `/materiais/`, `/materiais/construcao-alvenaria/`, `/material-construcao-vale-encantado/` | Sai o texto de uma arte decorativa ("MATERIAIS BÁSICOS DA BASE À OBRA…") que já era escondida dos leitores de tela | Legítima |
| `/blog/` | O cartão do guia de cimento estava, por erro de marcação, dentro dos botões da abertura. Voltou para a lista e ganhou foto | Melhoria |
| `/material-de-construcao-perto-de-mim/` | Emojis viraram ícones do sistema. Um bloco marcado como imagem escondia um link dos leitores de tela | Melhoria |
| `/material-construcao-vale-encantado/` | Os cartões tinham rótulo acessível diferente do texto visível. O rótulo saiu e vale o texto | Melhoria |

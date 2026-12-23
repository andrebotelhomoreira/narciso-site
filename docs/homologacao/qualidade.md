# Qualidade e desempenho

Medido em 23/12/2026 no build local, com o redesign completo.

## Lighthouse

Mediana de três rodadas, com o GA4 bloqueado. As notas são desempenho / acessibilidade / boas práticas / SEO.

| Página | Celular | LCP | CLS | Computador | LCP | CLS |
|---|---|---|---|---|---|---|
| `/` | 100 / 100 / 100 / 100 | 1,44 s | 0,000 | 100 / 100 / 100 / 100 | 0,53 s | 0,003 |
| `/ofertas/` | 100 / 100 / 100 / 100 | 1,44 s | 0,020 | 100 / 100 / 100 / 100 | 0,45 s | 0,018 |
| `/ofertas/cimento-vila-velha-2990/` | 100 / 100 / 100 / 100 | 1,44 s | 0,000 | 100 / 100 / 100 / 100 | 0,48 s | 0,002 |
| `/materiais/` | 100 / 100 / 100 / 100 | 1,47 s | 0,000 | 100 / 100 / 100 / 100 | 0,45 s | 0,002 |
| `/materiais/hidraulica/` | 100 / 100 / 100 / 100 | 1,43 s | 0,010 | 100 / 100 / 100 / 100 | 0,45 s | 0,021 |
| `/materiais/tintas/` | 100 / 100 / 100 / 100 | 1,43 s | 0,032 | 99 / 100 / 100 / 100 | 0,45 s | 0,074 (antes do ajuste abaixo) |
| `/calculadoras/tijolos/` | 100 / 100 / 100 / 100 | 1,44 s | 0,000 | 100 / 100 / 100 / 100 | 0,45 s | 0,038 |
| `/blog/` | 100 / 100 / 100 / 100 | 1,44 s | 0,019 | 100 / 100 / 100 / 100 | 0,45 s | 0,002 |
| `/blog/infiltracao-na-parede/` | 99 / 100 / 100 / 100 | 1,81 s | 0,000 | 100 / 100 / 100 / 100 | 0,45 s | 0,002 |
| `/blog/material-de-construcao-cobilandia/` | 100 / 100 / 100 / 100 | 1,44 s | 0,017 | 100 / 100 / 100 / 100 | 0,45 s | 0,001 |
| `/material-construcao-vale-encantado/` | 100 / 100 / 100 / 100 | 1,44 s | 0,000 | 100 / 100 / 100 / 100 | 0,47 s | 0,004 |
| `/material-de-construcao-perto-de-mim/` | 100 / 100 / 100 / 100 | 1,44 s | 0,000 | 100 / 100 / 100 / 100 | 0,45 s | 0,009 |
| `/churrasqueiras-vila-velha/` | 100 / 100 / 100 / 100 | 1,45 s | 0,017 | 100 / 100 / 100 / 100 | 0,45 s | 0,002 |

**Salto de layout.** A medição achou CLS de 0,133 na página da promoção e 0,115 no guia de Cobilândia, no computador. A causa era a largura de texto em `ch`, que muda quando a fonte carrega. Trocada por `em` em todo o sistema. Depois disso, as 34 páginas foram carregadas com rede lenta e nenhuma passou de 0,03 em 1350 nem em 412 px.

Limites: é laboratório, em servidor local. No ar, a rede e o GA4 baixam um pouco o desempenho. Core Web Vitals reais só existem com visitas de verdade. A comparação válida com a produção foi feita na fase da proposta D, no mesmo ambiente: no computador, a home atual teve 88 (CLS 0,229) e a nova, 100.

CSS de todo o site: de 98 KB em dez arquivos para cerca de 47 KB em três.

## Navegadores

A mesma lista roda no Chrome, no Firefox e no WebKit (motor do Safari): 98 verificações em cada um, sem falhas.

| Área | O que foi verificado |
|---|---|
| Busca | Resultado, setas e Esc no teclado, sem resultado leva ao pedido de orçamento |
| Menu e tema | Abrir, fechar com Esc devolvendo o foco, tema que persiste entre páginas |
| Calculadoras | As cinco calculam, mudam com novo valor e recusam número negativo |
| Formulários e WhatsApp | Os quatro abrem a conversa certa, com o texto digitado. Nenhuma mensagem real foi enviada |
| Campanhas | Cinco páginas com a oferta vigente e com o relógio em 25/12 |
| Barra do celular | Aparece quando não há pedido na tela |
| Âncoras | O título de destino não fica atrás do topo |
| Sem JavaScript | Conteúdo completo em quatro tipos de página |
| GA4 | Não carrega fora do domínio de produção |

WebKit no Windows não é o Safari do iPhone. Vale uma conferência em aparelho real na homologação.

## Layout e acessibilidade

35 páginas, sete larguras (320, 390, 768, 1024, 1280, 1440 e 1920 px), nos dois temas: 490 verificações. Sem estouro lateral, título cortado, texto sobreposto, botão pequeno, recurso ausente ou erro de JavaScript. O axe roda em 390 e 1440 px e não aponta problemas.

O teste automático não substitui leitor de tela com pessoa. Isso não foi feito.

## Pages CMS

O gerador cria os artigos com as classes novas e falha com mensagem clara se faltar uma parte do layout. Os campos do CMS não mudaram. Não abri o painel do Pages CMS: ele exige entrada na conta.

## Analytics

`assets/site.js`, que contém o GA4, está idêntico ao da produção. Mudança esperada nos dados: a busca e os departamentos agora aparecem em todas as páginas e geram mais `select_content`. Pedidos de orçamento continuam contados como antes.

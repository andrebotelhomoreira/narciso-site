# Publicação da fase 2 (nova homepage)

## Data para acompanhamento

| | |
|---|---|
| **Publicação em produção** | **06/12/2026, 18:40 (horário de Brasília)**: 21:40:49 UTC |
| Merge na `main` | 21:40:28 UTC, commit `a8dbfda` (PR #13, merge commit; primeiro pai `ec08508`) |
| Produção anterior | `ec08508` (fases 0 e 1) |

**Google Search Console:** compare desempenho e cobertura antes e depois de 06/12/2026, de preferência em períodos de 28 dias, sem incluir o dia da publicação em nenhum dos dois. Em "Inspeção de URL", peça a indexação de `https://narcisomaterial.com.br/`. As outras 32 URLs não mudaram de conteúdo.

**GA4:** crie uma anotação em 06/12/2026 com o texto "Fase 2: nova home". O evento novo é `select_content`, com `content_type` = `category`, `stage`, `calculator`, `guide`, `offer` ou `search_result`, e `item_id` = rota ou âncora de destino. Ele mede navegação, não intenção de compra. `quote_form_start`, `quote_request` e `whatsapp_click` continuam iguais. `quote_request` e `whatsapp_click` registram intenção e clique, não venda nem orçamento recebido.

## Antes do merge

| Verificação | Resultado |
|---|---|
| Sincronização | `origin/main` em `ec08508`, a mesma base da branch, sem commits novos e sem edições pelo CMS (`tests/producao-antes-fase-2.json`, idêntico ao registro depois da fase 1) |
| Auditoria do Codex (gpt-6.2-sol, raciocínio xhigh conferido no registro) | Rodada 1: aprovado com ressalvas (0 P1); P2 corrigidos. Rodada 2: aprovado com ressalvas não bloqueantes (0 P1). Detalhes em `docs/fase-2-homepage.md` |
| Testes | Build, Guia da Obra, orçamento, preservação da home, busca (33 casos) e regressão de SEO (33 páginas, 412 verificações, 0 diferenças); 26 verificações no navegador na prévia |

## Depois da publicação (auditoria no domínio oficial)

| Verificação | Resultado |
|---|---|
| Arquivos publicados | As 33 URLs do sitemap e a 404 são idênticas ao build testado (34/34, ignorando só `?v=`) |
| SEO das 38 respostas registradas | Status, title, canonical, robots, og:image e número de H1 iguais aos de antes em todas; sitemap com 33 URLs; nenhuma URL nova ou removida. Só a home mudou de conteúdo; nas demais, mudou apenas a versão do `site.js` |
| Robôs | Googlebot, Bingbot e GPTBot recebem 200, `index,follow`, sem `X-Robots-Tag`, com todo o texto e todos os links no HTML |
| Cabeçalhos | `nosniff`, `strict-origin-when-cross-origin` e `SAMEORIGIN` mantidos |
| Home no navegador | 26 verificações: busca, teclado, eventos sem texto digitado, eventos de conversão, 5 larguras nos 2 temas e funcionamento sem JavaScript. GA4 e WhatsApp bloqueados na rede durante o teste, sem envio |
| Formulários | 4 formulários, com e sem JavaScript: 1 mensagem de WhatsApp por envio, nenhum dado em URL do site e GA4 só com JavaScript (requisição bloqueada no teste) |
| Páginas, temas e 404 | Sem rolagem horizontal, tema certo e 1 H1 em todas as páginas testadas, em 5 larguras e 2 temas; a 404 responde 404 |

### Desempenho (4G lento: 562 ms, 1,44 Mbps, CPU 4x no celular; mediana de 7)

| | Produção antes (`ec08508`) | Produção depois (`a8dbfda`) |
|---|---|---|
| LCP no celular | 2,95 s | 1,94 s |
| LCP no desktop | 1,92 s | 1,61 s |
| CLS no celular / desktop | 0,004 / 0,000 | 0,000 / 0,009 |
| Carga inicial | 601 KB | 381 KB (celular) / 366 KB (desktop) |

As duas colunas foram medidas em momentos diferentes do mesmo dia, com a mesma ferramenta e as mesmas condições. A rede estava mais rápida na segunda medição, então parte da diferença vem dela.

A comparação controlada é a medição intercalada antes do merge: produção antiga 2,95 s contra a prévia 2,38 s no celular, e 1,92 s contra 1,67 s no desktop. Depois do merge, a produção (1,94 s) e a prévia (2,02 s), medidas intercaladas, ficaram equivalentes.

## Rollback

Ver `docs/fase-2-homepage.md`, seção Rollback.

- Painel da Netlify: publicar de novo o deploy de `ec08508`.
- Git: `git revert -m 1 a8dbfda` na `main`.
- Conferência: comparar com `tests/producao-antes-fase-2.json`.

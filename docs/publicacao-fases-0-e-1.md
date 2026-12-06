# Publicação das fases 0 e 1

Registro da publicação do PR #12 (branch `redesign-claude-codex`) na `main`.

## Verificações antes do merge (2026-12-06)

| Verificação | Resultado |
|---|---|
| Sincronização com a `main` | `origin/main` em `ca05a2f`, igual à base do PR; nenhum commit novo |
| Alterações do Pages CMS | Nenhuma em `content/` ou `assets/uploads` desde a base; a última edição pelo CMS (18/11) já está incluída |
| Testes numa cópia limpa do commit do PR | Build, Guia da Obra (5 calculadoras, 9 artigos), orçamento (4 formulários, privacidade) e regressão de SEO (33 páginas, 412 verificações, 0 diferenças, 1 alteração aprovada) |
| Indexação | `noindex` só em `404.html`. O `X-Robots-Tag: noindex` da prévia é colocado pela Netlify apenas em Deploy Previews; nada no repositório o aplica |
| `netlify.toml` | Sem alterações no PR |
| Estado da produção antes da publicação | Registrado em `tests/producao-antes-fase-1.json`: status, tamanho, hash, title, canonical, robots, og:image e número de H1 de cada endereço, além dos cabeçalhos |

## Rollback

Nenhuma URL foi removida e o PNG antigo continua no endereço original, então os dois caminhos abaixo são seguros para o SEO.

1. **Imediato, pelo painel da Netlify:** Deploys → escolher o último deploy de produção anterior ao merge (commit `ca05a2f`) → **Publish deploy**. O site volta em segundos, sem novo build. Para que o próximo push não republique automaticamente a versão nova, reverta também pelo Git (passo 2).
2. **Pelo Git:** na `main`, `git revert -m 1 <commit do merge>` e push. A Netlify gera e publica o build anterior.

Depois de qualquer rollback, confira se o site voltou ao estado registrado:

```
node scripts/test-seo-regression.mjs   # com o build local de ca05a2f
```

Compare também os hashes de `tests/producao-antes-fase-1.json` com o site no ar:

```
node scripts/estado-site.mjs https://narcisomaterial.com.br tests/producao-agora.json "Conferência"
```

## Como comparar o site no ar com um registro

O registro guarda o hash de cada página. Uma página com hash diferente mudou; os campos `title`, `canonical`, `robots` e `ogImage` mostram se a mudança afetou o SEO.

## Publicação (2026-12-06)

- Revisão de segurança final do Codex: primeiro bloqueou, com dois P1 e um P2. O P2 foi corrigido: subtítulos do CMS reutilizavam ids do template (commit `995f20b`). Os dois P1 (texto do pedido na URL do `wa.me` e resíduos de dados em UTMs) foram reavaliados com a comparação com a produção anterior: não eram regressões, e o PR reduz a exposição nos dois casos. Veredito final: **APROVADO**.
- PR #12 mesclado na `main` com commit de merge `ec08508`. A Netlify publicou em produção cerca de 20 s depois, o que confirma a `main` como branch de produção.
- Rollback pelo Git: `git revert -m 1 ec08508`.

### Validação no site oficial depois da publicação

| Verificação | Resultado |
|---|---|
| Conteúdo | 36/36 arquivos (33 páginas, sitemap, robots.txt e 404) idênticos ao build da `main` que passou nos testes (412 verificações de SEO, 0 diferenças) |
| Indexação | Sem `X-Robots-Tag`; `index,follow,max-image-preview:large` em todas as páginas e `noindex,follow` só na 404 |
| Canonicals | Todos apontam para a própria URL em `https://narcisomaterial.com.br` |
| 404 | Endereço inexistente responde 404 com a página personalizada |
| Cabeçalhos | `nosniff`, `Referrer-Policy`, `X-Frame-Options` e cache de 1 h em `/assets/` |
| Formulários | 4 formulários com e sem JavaScript: uma abertura do WhatsApp com a mensagem correta, nenhum dado na URL do site e layout sem problemas em 5 larguras e 2 temas |
| GA4 (teste controlado, requisições ao Google bloqueadas, nada enviado) | gtag `G-QGH5GMDCHL` carregado; `quote_form_start` (interaction) e `quote_request` (intent) na fila; `whatsapp_click` (click); 404 registrada como `/404/`; nome e telefone colocados de propósito na URL de teste foram descartados |
| Desempenho (Slow 4G, CPU 4x, mediana de 5) | Artigo "Reforma com R$ 10 mil": 16,8 s / 2.699 KB → 2,2 s / 247 KB; `/blog/`: 3.404 → 573 KB; `/materiais/`: 988 → 653 KB; Vale Encantado: 937 → 512 KB; home: 2,1 s |

O estado depois da publicação está registrado em `tests/producao-depois-fase-1.json`.

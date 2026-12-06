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

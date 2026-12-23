# Plano de publicação e de rollback

O redesign só vai para a `main` com aprovação final do responsável. Hoje ele existe apenas na branch local `redesign-home-v2`.

## Ponto de partida

| Item | Valor |
|---|---|
| Produção antes de tudo | commit `0731222`, tag local `rollback/producao-2026-12-23` |
| Cópia do que estava no ar | 34 páginas, sitemap e status em `Documents\narciso-rollback-producao-2026-12-23` |
| Hotfix das campanhas | commit `e7ba67e`, branch local `hotfix-campanhas` |

## 1. Hotfix das campanhas

1. Dar acesso de escrita no repositório à conta usada neste computador.
2. `git push origin hotfix-campanhas:main` (avanço simples, sem forçar).
3. Conferir em produção: `/ofertas/` deve trazer `<!--estado-campanhas … cimento-fim-de-ano-2026=ativa -->`.
4. Na Netlify: criar um Build hook para a branch `main`. No GitHub: salvar o endereço no segredo `NETLIFY_BUILD_HOOK`. O endereço do hook é uma senha: não vai em arquivo, mensagem nem captura.
5. No GitHub, em Actions, rodar "Virada de campanhas" uma vez. O esperado hoje é "O site publicado está em dia com as campanhas."

Sem o passo 4, o navegador troca os textos no prazo, mas o HTML lido por quem não executa JavaScript só muda no próximo deploy. Nesse caso, faça um deploy manual em 25/12.

## 2. Prévia do redesign

1. `git push origin redesign-home-v2`.
2. Abrir um pull request para a `main`, sem merge automático. A Netlify gera um Deploy Preview se essa opção estiver ligada no projeto.
3. Homologar no endereço da prévia com a lista de [README.md](README.md). O GA4 só carrega no domínio de produção, então a prévia não gera dados.

## 3. Publicação

1. Conferir que a `main` não andou desde a prévia. Se andou, trazer para a branch e repetir os testes.
2. Fazer o merge do pull request em horário de pouco movimento.
3. Nos primeiros 15 minutos: home, uma categoria, uma calculadora, um artigo, `/ofertas/`, os quatro formulários, tema escuro e `/sitemap.xml`.
4. No Search Console: reenviar o sitemap. Acompanhar cobertura e Core Web Vitals por 28 dias.
5. No GA4: comparar os eventos comerciais com a semana anterior. `select_content` deve subir, porque busca e departamentos agora estão em todas as páginas. Não é ganho de demanda.

## 4. Rollback

| Situação | O que fazer | Efeito |
|---|---|---|
| Problema grave no ar | Netlify → Deploys → último deploy bom → **Publish deploy** | Imediato. Trava deploys automáticos até reativar |
| Voltar também o código do redesign | `git revert -m 1 <commit do merge>` na `main` e push | Novo deploy, sem reescrever o histórico |
| Voltar só o hotfix | `git revert e7ba67e` e push | O texto fixo da promoção volta. Só use com outra correção pronta |

Nenhuma URL mudou, então o rollback não precisa de redirecionamento.

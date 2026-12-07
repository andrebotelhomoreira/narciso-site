# Publicação do PR #15 (privacidade no GA4) e impacto na atribuição

## 1. Publicação

| Item | Valor |
|---|---|
| PR | #15, `privacidade-ga4`, último commit `5a83426` |
| Merge na `main` | commit `5a66aea`, em **07/12/2026 às 16h37min29s (Brasília)**, 19h37min29s UTC |
| Produção servindo o novo `site.js` | confirmado às **16h37min47s (Brasília)**: `assets/site.js?v=07364342`, idêntico byte a byte ao `assets/site.js` da `main` em `5a66aea` |
| Versão anterior (para rollback) | `main` em `a8dbfda`, `site.js?v=900b9c01`. Procedimento em `docs/privacidade-ga4-validacao.md`, seção 7 |
| Tag do Google | versão 2 (publicada no painel em 07/12/2026, 14h32), 10 de 10 requisitos obrigatórios `OK` pelo verificador, conferida antes do merge |

**Revisão independente** (Codex, gpt-6.2-sol, esforço xhigh conferido no log):
- 01a251f0 (`8f5d7df`): REPROVADO, sem risco crítico; três bloqueios, corrigidos em `84c83ae`;
- 01a251fd (`84c83ae`): **APROVADO COM RESSALVAS**, sem risco crítico ou alto. As duas ressalvas eram de documentação e foram corrigidas em `5a83426`.

## 2. Validação depois da publicação (site oficial)

- **Aparência:** HTML das 34 páginas do sitemap, a página 404 e os 10 arquivos CSS **idênticos** à cópia guardada antes do merge (44 de 44), com só o hash de versão do `site.js` normalizado.
- **Requisições ao GA4:** 9 cenários com dados fictícios, no site oficial, com toda requisição ao Google cancelada antes de sair da máquina (`ga-producao-5a66aea.json`).
  - **Vazamentos:** nenhum.
  - **Chaves de dados do usuário** (`em`, `ec_mode`, `user_data`): nenhuma. Também nenhum evento automático de clique ou formulário.
  - **Referências:** Google, ChatGPT e Gemini chegam só com a origem. O domínio parecido com o do Perplexity e o subdomínio com nome chegam sem referência.
  - **Perfil da Empresa:** a URL exata chega com `utm_campaign=google_business_profile`.
  - **Endereço sentinela:** com nome, e-mail, telefone, IDs de clique e `utm_source` repetido, nenhum `utm_*` foi mantido, pela regra de chave repetida.
  - **Fragmento:** o `#nome=…` digitado depois da carga foi retirado, e a âncora `#orcamento` foi mantida.
- **404:** nenhuma requisição ao Google; `gtag.js` não carregado, `dataLayer` vazio, `ga-disable-G-QGH5GMDCHL=true`.
- **Formulários:** home, tintas e hidráulica geraram `quote_form_start` e `quote_request` e abriram o WhatsApp com o pedido (navegação cancelada no teste).
- **WhatsApp:** `whatsapp_click` nos cliques, sem texto da mensagem.

## 3. Impacto na atribuição: como ler janeiro

**Marco:** use **07/12/2026, 16h37** como divisor. Três mudanças coincidem nesse dia:
1. a tag versão 2, às 14h32: medição otimizada de cliques de saída, formulários, histórico e pesquisa desligada; dados do usuário desativados;
2. a publicação deste PR, às 16h37;
3. as dimensões personalizadas, registradas no painel.

Para comparar janeiro, use **08/12 a 31/12/2026** como base, e não novembro.

| O que muda a partir de 07/12 | Efeito esperado nos relatórios | Como interpretar |
|---|---|---|
| UTMs fora da lista fechada são descartados | Campanhas não aprovadas somem; a visita fica com a origem da referência ou como direta | Queda de "campanhas" e alta de "direto" não indicam queda real de tráfego |
| Chave `utm_*` repetida descarta todos os `utm_*` | Links malformados ficam sem campanha | Conferir os links divulgados antes de concluir que uma campanha falhou |
| IDs de clique (`gclid`, `fbclid`, `msclkid`, `_gl` etc.) descartados | Clique pago do Google sem UTM aparece como `google / organic`; Meta sem UTM aparece como referência do Facebook ou Instagram | Alta de "orgânico" coincidente com anúncios ativos **não** comprova crescimento orgânico |
| Referências fora das categorias aprovadas viram `outro`, sem `page_referrer` | Indicações de sites pequenos passam a aparecer como diretas | Se o grupo "direto" crescer muito, avaliar uma nova categoria de referência |
| `utm_source=chatgpt.com` sozinho mantido | Aparece como `chatgpt.com / (not set)` | Somar com `chatgpt.com / referral` para o total do ChatGPT |
| Gemini, Perplexity, Claude e Copilot pela referência | `… / referral`, quando o navegador envia a referência | Sem referência, a visita aparece como direta |
| 404 sem GA4 | Menos `page_view` e menos sessões vindas de links quebrados | Erros de URL devem ser acompanhados pelo Search Console, não pelo GA4 |
| Medição otimizada desligada (tag v2) | Somem `click` de saída, `form_start`/`form_submit` automáticos e `page_view` por histórico | Usar os eventos próprios: `quote_form_start`, `quote_request` e `whatsapp_click` |
| `quote_category` com lista fechada | Valores fora da lista viram `outro` | Um aumento de `outro` indica opção alterada no formulário, não categoria nova |

**O que continua comparável:**
- `quote_form_start`, `quote_request` e `whatsapp_click` (mesmo disparo e mesmos parâmetros);
- `page_view` das páginas válidas;
- a busca orgânica do Google e do Bing sem UTM.

`quote_request` é **intenção de orçamento** (o pedido foi montado e o WhatsApp aberto). Não é orçamento recebido nem venda.

**Sugestão:** criar no GA4 uma anotação em 07/12/2026: "Privacidade: tag v2 e PR #15". Isso depende de acesso ao painel e não foi feito.

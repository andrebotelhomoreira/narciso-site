# Privacidade no GA4: validação do PR técnico

**Data:** 07/12/2026. **Escopo:** só `assets/site.js` (bloco do Analytics e `quote_category`), o verificador da tag, testes e documentação. Nenhum HTML ou CSS mudou: a aparência do site é a mesma da `main`.

**Regras de privacidade:** [politica-campanhas-ga4.md](politica-campanhas-ga4.md).

## 1. O que entra

- **Endereço limpo antes do GA4:**
  - só UTMs de listas fechadas, válidos em conjunto (`utm_source` e `utm_medium`), ou `utm_source=chatgpt.com` sozinho;
  - qualquer das seis chaves da política repetida descarta todos os `utm_*`;
  - fragmento (`#...`) retirado, salvo âncoras do próprio site;
  - qualquer outro parâmetro (nome, e-mail, telefone, busca, texto) é descartado do `page_location` e da barra do navegador.
- **Perfil da Empresa no Google:** a URL exata autorizada (`utm_source=google&utm_medium=organic&utm_campaign=google_business_profile`).
- **IDs de clique publicitários:** todos descartados (`gclid`, `gbraid`, `wbraid`, `dclid`, `fbclid`, `msclkid`, `srsltid`, `_gl` e equivalentes).
- **Referência:** só uma origem fixa por categoria.
  - Google, Bing, Facebook, Instagram e WhatsApp: pelo domínio ou um subdomínio.
  - ChatGPT, Gemini, Perplexity, Claude e Copilot: pelo hostname exato.
  - O app Android do Google: pelo pacote exato.
  - Qualquer outro site vira `outro`, sem `page_referrer`.
- **404 sem GA4:** o caminho digitado pode trazer dados pessoais.
- **Depois da carga:**
  - endereço, fragmento e caminho são conferidos de novo em `hashchange`, `popstate`, `pageshow` e antes de cada evento;
  - se algo não puder ser limpo, a medição para (`ga-disable-G-QGH5GMDCHL`);
  - `document.referrer` fica travado no valor controlado.
- **Isolamento:**
  - toda a preparação do Analytics roda num bloco protegido;
  - qualquer falha só desliga o GA4. Formulários, menu, calculadoras e WhatsApp continuam iguais.
- **Eventos:** `quote_category` só sai da lista fechada de cada formulário (`outro` se a opção for alterada). Os eventos próprios nunca levam texto digitado nem o texto do WhatsApp.
- **Verificador** (`scripts/verificar-ga4-painel.mjs`): confere a configuração efetiva da tag do Google sem enviar eventos.

**Fica fora**, no PR #14 (rascunho):
- o redesign da categoria Construção e alvenaria;
- os parâmetros `page_category`, `cta_location` e `cta_item`;
- a medição do botão do meio;
- os ajustes do menu e da barra do celular.

## 2. Tag do Google, versão 2 (publicada em 07/12/2026, 14h32)

Arquivo servido em `googletagmanager.com/gtag/js?id=G-QGH5GMDCHL`, baixado às 18h20 UTC (15h20 em Brasília). Duas cópias seguidas, idênticas, com `version: 2`.

| Item | Resultado do verificador | Evidência |
|---|---|---|
| Só tags conhecidas, macros e `data.runtime` na forma publicada, nenhuma tag repetida, regras só por carga | OK | 13 tags; 8 macros; 42 declarações no `runtime`; 2 regras (`gtm.init`, `gtm.js`) |
| Destino único `G-QGH5GMDCHL` | OK | nenhum Google Ads, GTM ou Floodlight |
| Cliques de saída, formulários, histórico, pesquisa no site | OK | emissores `__ccd_em_*` correspondentes ausentes, com os demais emissores presentes; campos genéricos lidos em `__ogt_auto_events` |
| Dados fornecidos pelo usuário na tag | **OK, desativada** | `vtp_isEnabled=false`. O modelo servido tem como primeira instrução `if (!isEnabled) { gtmOnSuccess(); return; }` |
| Ocultação de e-mail e de `text` | OK | `vtp_redactEmail=true`; `text` entre 16 chaves; destino `G-QGH5GMDCHL` |
| Demais parâmetros recomendados | recomendado, não obrigatório | fora da lista da tag: `e-mail`, `tel`, `whatsapp`, `q`, `s`, `search`, `query`, `busca`. O site já os retira do endereço |

**Detalhe dos dados do usuário:**
- Na versão 1, a tag trazia `vtp_isEnabled=true`, `vtp_isAutoEnabled=true` e a detecção de e-mail, telefone e endereço ligada.
- Na versão 2, só restam `vtp_isEnabled=false` e `vtp_isAutoCollectPiiEnabledFlag=true`.
- O segundo campo nunca é lido: o modelo encerra antes. A ausência de `vtp_isAutoEnabled` não foi tratada como aprovação. O verificador exige a saída antecipada no modelo servido; sem ela, o resultado é `INCONCLUSIVO`.
  - O modelo é lido em `data.runtime`, na estrutura do arquivo, e não por busca de texto.
  - A ocultação só conta com o destino exato `G-QGH5GMDCHL`.
- **Situações distintas no verificador:**
  - desativada: `vtp_isEnabled=false` com a saída antecipada comprovada;
  - não carregada: a tag inteira ausente (mostrada como tal, mas `INCONCLUSIVO`, porque nenhum campo foi lido);
  - inconclusiva: qualquer outra forma.

**Cache:** o arquivo tem `Cache-Control: private, max-age=900` (15 minutos). A cópia analisada foi baixada mais de 3 horas depois da publicação da versão 2.

## 3. Requisições interceptadas (build deste PR, tag versão 2)

**Método:**
- Chrome sem interface, com a biblioteca real baixada do Google.
- Páginas do build local servidas como `https://narcisomaterial.com.br`.
- Requisições ao Google canceladas antes de sair da máquina.
- Dados 100% fictícios.
- Exceções: o download da biblioteca e das fontes, e as abas novas do WhatsApp (só dados fictícios).

**Arquivos de resultado:**
- rodada principal: `ga-priv.json`, com os 9 cenários;
- rodada complementar: `ga-priv-home.json`, com os 4 cenários da home.

Na rodada principal, o roteiro da home clicou no botão flutuante do WhatsApp, que fica oculto na home. Por isso não houve `whatsapp_click` nesses cenários, só `user_engagement`. A rodada complementar repetiu os cenários com um link visível. A tabela mostra os eventos da rodada complementar para a home. Os vazamentos foram nenhum nas duas rodadas.

Nos formulários, a navegação ao WhatsApp foi iniciada com o pedido e cancelada antes de sair. O texto integral da mensagem é conferido pelo `test-orcamento`.

| Cenário | Eventos (por envio) | `dl` enviado | `dr` | Vazamentos |
|---|---|---|---|---|
| Categoria atual, referência Google com busca e endereço com nome, e-mail, telefone, IDs de clique e UTMs inválidos; clique e Ctrl+clique no WhatsApp | `page_view`, `scroll`, `whatsapp_click` ×2 | `…/construcao-alvenaria/?utm_source=google&utm_medium=organic` | `https://www.google.com/` | nenhum |
| Categoria atual, ChatGPT com caminho e busca | `page_view`, `whatsapp_click` | idem | `https://chatgpt.com/` | nenhum |
| Home, domínio parecido (`perplexity.ai.exemplo.com`) | `page_view`, `whatsapp_click` (`referrer_host=outro`) | `/` | nenhum | nenhum |
| Home, subdomínio com nome e e-mail | `page_view`, `whatsapp_click` (`outro`) | `/?utm_source=google&utm_medium=organic` | nenhum | nenhum |
| Home, `#nome=...&tel=...` digitado depois da carga | `page_view`, `whatsapp_click` | idem | nenhum | nenhum; o fragmento foi retirado, e a âncora `#orcamento` foi preservada |
| Home, URL exata do Perfil da Empresa + formulário com dados fictícios | `page_view`, `quote_form_start`, `quote_request` | `/?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile` | `https://www.google.com/` | nenhum |
| 404 com e-mail e telefone no caminho | **nenhuma requisição ao Google** | — | — | nenhum; `gtag.js` não carregado, `dataLayer` vazio |
| Tintas, formulário | `page_view`, `quote_form_start`, `quote_request` | `/materiais/tintas/` | nenhum | nenhum |
| Hidráulica, formulário, vindo do Gemini | `page_view`, `quote_form_start`, `quote_request` | `/materiais/hidraulica/` | `https://gemini.google.com/` | nenhum |

**Em todos os cenários:**
- nenhuma chave de dados do usuário (`em`, `ec_mode`, `user_data`, `up.*`);
- nenhum `click`, `form_start`, `form_submit` ou `view_search_results` automático;
- as chaves `_eu`, `gcd` e `pscdl` são padrão da biblioteca;
- os pedidos de orçamento iniciaram a navegação ao WhatsApp, cancelada antes de sair. A mensagem completa é conferida pelos testes.

**Instrumentação manual:**
- nenhum `user_data`, `user_provided_data` ou conversão otimizada no código do site;
- nenhum GTM nem outra tag no HTML, inclusive em produção.

**Comparação com a produção atual** (mesma visita, mesma interceptação, rodada anterior). A produção envia:
- o endereço com telefone, `utm_term`, IDs de clique e UTMs não aprovados;
- a referência completa, inclusive o subdomínio com nome;
- na 404, o telefone digitado no caminho.

Este PR elimina os três casos.

## 4. Testes

`node scripts/build-blog.mjs` e as 5 suítes da `main` passam:
- `test-guia-obra`;
- `test-home-busca`;
- `test-home-preservacao`, que confere a home preservada;
- `test-orcamento`, com a privacidade ampliada e o verificador;
- `test-seo-regression`.

## 5. Desempenho (uma verificação, como pedido)

Medição intercalada, produção × Deploy Preview deste PR:
- rede real com 4G lento, CPU 4× mais lenta, 390 px;
- 5 carregamentos de cada, com o GA4 bloqueado nos dois lados.

| Página | LCP mediano, produção | LCP mediano, preview | Carregamentos (preview) |
|---|---|---|---|
| Categoria Construção e alvenaria (página atual) | 2184 ms | 2196 ms | 2196, 2560, 2016, 2244, 2036 |
| Home | 2016 ms | 2136 ms | 2232, 2052, 2136, 5056, 1976 |

- **Peso:** cerca de 3 KB a mais (`site.js`).
- **Leitura:** na categoria, a diferença é desprezível. Na home, os carregamentos do preview (1976 a 2232 ms, mais um ponto fora da curva) se sobrepõem aos da produção (1968 a 2180 ms). Com 5 amostras, não é possível afirmar nem descartar uma diferença dessa ordem.
- O `site.js` carrega com `defer` e não muda HTML nem CSS.

## 6. Riscos residuais

- **Intervalo curto:** entre uma mudança de endereço feita por outro código e a próxima conferência. O site não faz esse tipo de mudança.
- **Tag do Google:** uma mudança futura no painel pode religar recursos. Rodar `node scripts/verificar-ga4-painel.mjs` depois de qualquer mudança.
- **Atribuição:**
  - UTMs fora da lista e IDs de clique deixam de chegar ao GA4;
  - campanhas novas precisam ser aprovadas antes (seção 4 da política);
  - tráfego pago removido não deve ser lido como crescimento orgânico.

## 7. Reversão (rollback)

O PR só muda `assets/site.js` no site publicado. Não há mudança de HTML, CSS, URLs, redirecionamentos ou configuração da Netlify. Duas formas de voltar, da mais rápida para a definitiva:

1. **Imediata, pela Netlify:**
   - em Deploys, abrir o último deploy de produção anterior ao merge (commit `a8dbfda`, "Fase 2: nova homepage") e usar "Publish deploy";
   - o site volta em segundos, sem build. Depois, fazer o passo 2 para o repositório ficar igual ao site.
2. **Definitiva, pelo repositório:**
   - `git revert -m 1 <commit do merge>` na `main` e push;
   - a Netlify publica o `site.js` anterior.
3. **Conferir:** `assets/site.js?v=` no HTML da home deve voltar ao hash anterior (`900b9c01`).

As configurações do painel do GA4 (tag versão 2) são independentes do código e não precisam ser revertidas.

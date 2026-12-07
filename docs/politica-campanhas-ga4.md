# Política de parâmetros de campanha e privacidade no GA4

**Situação:** PR técnico de privacidade, independente do redesign das categorias (PR #14), que segue em rascunho. Vale para o site inteiro, porque `assets/site.js` é carregado em todas as páginas. Não muda a aparência de nenhuma página.

**Decisões do dono do site:**
- campanhas: opção A, só valores previamente autorizados;
- IDs de clique publicitários: opção A, todos descartados por enquanto;
- referência: só categorias controladas, incluindo ferramentas de IA por hostname exato;
- Perfil da Empresa no Google: URL exata autorizada (`google` / `organic` / `google_business_profile`);
- início do GA4: falha segura, com a preparação isolada, sem GA4 na 404 e com nova limpeza a cada mudança de endereço;
- `utm_source=chatgpt.com`: aceito sozinho, sem combinações (07/12/2026);
- ocultação complementar no painel de `e-mail`, `tel`, `whatsapp`, `q`, `s`, `search`, `query` e `busca`: aprovada (07/12/2026). Não é bloqueio, porque o código já retira esses parâmetros;
- links de WhatsApp: funcionamento nativo completo, com a coleta automática de cliques e formulários desligada no painel.

**Fonte única:** `assets/site.js` (`campaignPolicy`, `campaignPairs`, `clickIds`, `referrerPolicy`, `aiPolicy` e `appPolicy`). As tabelas das seções 2, 3 e 5 repetem exatamente essas listas. O teste `scripts/test-orcamento.mjs` falha se código e documento divergirem.

## 1. Regra

1. **Nada é detectado ou adivinhado.** O site não tenta reconhecer nomes, telefones ou e-mails: ele aceita só valores de listas fechadas, e todo o resto é descartado.
2. **Valor recusado some.** Ele nunca é trocado por outro valor, nem por uma campanha, origem ou sessão inventada.
3. **Os `utm_*` valem em conjunto.** Sem `utm_source` **e** `utm_medium` aceitos, todos os `utm_*` daquela visita são descartados. Com os dois aceitos, cada um dos demais passa só se estiver na lista dele.
   - Uma campanha aprovada vale só com a origem e a mídia para as quais foi aprovada (`campaignPairs`).
4. **Maiúsculas, codificação e repetição:**
   - a comparação é feita depois de decodificar o valor (`%6F` vira `o`) e ignora maiúsculas;
   - o valor enviado é o da lista, sempre em minúsculas;
   - se uma das seis chaves da política (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `utm_id`) aparece duas vezes, **todos** os `utm_*` são descartados. Um `utm_*` não padrão repetido (`utm_extra`) é só descartado, sem afetar os demais;
   - espaço, `+`, letras de outros alfabetos e qualquer caractere a mais derrubam o valor.
5. **IDs de clique publicitários** (seção 3): todos descartados.
6. **Onde a regra vale:**
   - no `page_location` enviado ao GA4;
   - **no próprio endereço da página**, limpo com `history.replaceState` antes de o `gtag.js` carregar (seção 6).

## 2. Valores aceitos

| Parâmetro | Valores aceitos | Uso |
|---|---|---|
| `utm_source` | `google`, `bing`, `facebook`, `instagram`, `fb`, `ig`, `msg`, `an`, `meta`, `whatsapp`, `youtube` | Plataforma de origem. `fb`, `ig`, `msg` e `an` são os valores do parâmetro dinâmico `{{site_source_name}}` do Meta Ads |
| `utm_medium` | `organic`, `cpc`, `paid`, `paid_social`, `social`, `referral`, `display`, `video`, `email` | Tipo de mídia, no vocabulário que o GA4 usa para os grupos de canais |
| `utm_campaign` | `google_business_profile` | Códigos de campanhas aprovadas (seção 4). `google_business_profile` só vale com `utm_source=google` e `utm_medium=organic` |
| `utm_content` |  | Variações aprovadas de anúncio ou link. Vazio |
| `utm_term` |  | Vazio de propósito: termo de pesquisa é texto livre. No Google Ads, os termos chegam ao GA4 pela vinculação das contas, sem passar pela URL |
| `utm_id` |  | IDs de campanha aprovados. Vazio. Um ID de campanha do Google Ads tem 10 a 11 dígitos, o mesmo tamanho de um celular com DDD, então não há como aceitar "qualquer número" com segurança |

**Origem sem mídia** (`sourceOnly` em `assets/site.js`):

| Regra | Valores | Condição |
|---|---|---|
| Origem aceita sozinha | `chatgpt.com` | Decisão do dono em 07/12/2026. Vale só como **único** parâmetro de campanha, uma única vez: `?utm_source=chatgpt.com`. Com `utm_medium`, `utm_campaign` ou qualquer outro `utm_*`, inclusive não padrão como `utm_extra`, ou repetido, todos os `utm_*` são descartados. Não faz parte da lista de `utm_source`, então nunca forma combinação com mídia ou campanha |

Qualquer parâmetro fora destas tabelas é descartado. Isso inclui `utm_` não padrão (`utm_extra`), `q`, `nome`, `email`, `tel` e qualquer outro.

**Chave repetida:** se `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` ou `utm_id` aparecer mais de uma vez no endereço, **todos** os `utm_*` são descartados. Nenhuma das cópias é escolhida.

## 3. IDs de clique publicitários: todos desativados

Nenhum formato prova que o valor de um ID de clique não traz nome ou telefone. Um `gclid=Maria_Silva_27-90000-0000` tem cara de token. Por isso, enquanto o site não usar plataformas de anúncios, todos são descartados antes de o GA4 iniciar, do `page_location` e do endereço da página.

| Parâmetro | Plataforma | Situação |
|---|---|---|
| `gclid` | Google Ads (marcação automática) | desativado |
| `gbraid` | Google Ads (iOS, app para web) | desativado |
| `wbraid` | Google Ads (iOS, web para app) | desativado |
| `dclid` | Google Display e Campaign Manager | desativado |
| `srsltid` | Google (resultados de produtos) | desativado |
| `_gl` | Vinculador entre domínios do Google | desativado |
| `fbclid` | Meta (Facebook e Instagram) | desativado |
| `msclkid` | Microsoft Ads | desativado |
| `ttclid` | TikTok Ads | desativado |
| `twclid` | X (Twitter) Ads | desativado |
| `li_fat_id` | LinkedIn Ads | desativado |

Qualquer outro ID não listado também é descartado, porque não está em nenhuma lista.

**Como habilitar um ID quando começar a usar uma plataforma de anúncios:**

1. Habilitar um por vez, só o da plataforma em uso (por exemplo, `gclid` ao ligar o Google Ads).
2. Em `assets/site.js`, acrescentar a chave em `clickIds`, por exemplo `const clickIds = {gclid: true};`.
   - O valor ainda precisa ter forma de token: só letras, números e `_ - . ~`, entre 8 e 600 caracteres.
   - Isso barra espaço, `@` e `%`, mas **não prova** a ausência de dado pessoal. Habilitar é uma decisão consciente sobre esse risco.
3. Nesta tabela, trocar `desativado` por `habilitado` na linha do ID.
4. Em `scripts/test-orcamento.mjs`:
   - ajustar a verificação `const clickIds = {};`;
   - tirar o ID da lista de descartados;
   - incluir um caso positivo com um valor real da plataforma.
5. Rodar `node scripts/test-orcamento.mjs` e a auditoria de requisições (seção 12) antes de publicar.
6. **Google Ads:** além de habilitar `gclid`, `gbraid` e `wbraid`, vincular a conta ao GA4. Sem o `gclid`, um clique pago chega como `google / organic`.

## 4. Como aprovar uma campanha nova

1. Escolher um código curto, em minúsculas, sem nomes de pessoas, sem telefone e sem texto livre. Exemplo: `bf2027_cimento`.
2. Acrescentar o código à lista em `assets/site.js` (`campaignPolicy`), com a origem e a mídia exigidas (`campaignPairs`), **e** à tabela da seção 2, no mesmo commit.
3. Rodar `node scripts/test-orcamento.mjs`. Ele confere se código e documento estão iguais.
4. Publicar **antes** de divulgar o link. Um link divulgado antes perde o código da campanha (fica só origem e mídia).

**Meta Ads:** usar `utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign=<código aprovado>`. Não usar `{{campaign.name}}`, `{{adset.name}}` nem `{{ad.name}}`: são texto livre, digitado por quem cria o anúncio, e seriam descartados.

**Google Ads:** ver a seção 3, item 6. UTM manual só com códigos aprovados.

**Perfil da Empresa no Google:** **aprovado em 07/12/2026.**
- URL cadastrada no Perfil, conferida na auditoria administrativa: `https://narcisomaterial.com.br/?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile`.
- Os três valores passam exatamente como estão. Não há `utm_content`, `utm_term` nem `utm_id` nas URLs examinadas.
- Se o Perfil ganhar outro link com outros códigos, eles precisam ser aprovados antes, pela regra acima.

## 5. Referência de origem

O endereço de quem indicou a visita (`document.referrer`) **nunca** é enviado. O site o classifica numa categoria fixa:

**Plataformas** (`referrerPolicy`): o domínio ou um subdomínio dele.

| Categoria | Domínios reconhecidos (e seus subdomínios) | `page_referrer` enviado |
|---|---|---|
| `google` | `google.com`, `google.com.br` | `https://www.google.com/` |
| `bing` | `bing.com` | `https://www.bing.com/` |
| `facebook` | `facebook.com`, `fb.com`, `fb.me` | `https://www.facebook.com/` |
| `instagram` | `instagram.com` | `https://www.instagram.com/` |
| `whatsapp` | `whatsapp.com`, `wa.me` | `https://web.whatsapp.com/` |

**Ferramentas de IA** (`aiPolicy`, para medir GEO e AEO): só o hostname exato. Subdomínios não contam, e esta lista é conferida antes da tabela acima.

| Categoria | Hostnames exatos | `page_referrer` enviado |
|---|---|---|
| `chatgpt` | `chatgpt.com`, `chat.openai.com` | `https://chatgpt.com/` |
| `gemini` | `gemini.google.com` | `https://gemini.google.com/` |
| `perplexity` | `perplexity.ai`, `www.perplexity.ai` | `https://www.perplexity.ai/` |
| `claude` | `claude.ai` | `https://claude.ai/` |
| `copilot` | `copilot.microsoft.com` | `https://copilot.microsoft.com/` |

**Aplicativos Android** (`appPolicy`): a referência `android-app://<pacote>` só é reconhecida pelo pacote exato. Hoje, só `com.google.android.googlequicksearchbox`, o app do Google, que vira `google`.

Os outros casos:
- **`outro`:** qualquer outro site. Nenhum `page_referrer`.
- **`interno`:** página do próprio site. O `page_referrer` é a origem do site, sem caminho.
- **`direct`:** sem referência. Nenhum `page_referrer`.

**Regras:**
- **Plataformas:** um domínio só é reconhecido por igualdade ou como subdomínio. `notgoogle.com` e `google.com.exemplo.com` são `outro`. Só a própria empresa cria subdomínios de `google.com`, `facebook.com` etc.
- **Ferramentas de IA:** só o hostname exato. `maria.chatgpt.com`, `chatgpt.com.exemplo.com`, `fake-claude.ai` e `claude.ai.exemplo.com` são `outro`.
  - `gemini.google.com` é `gemini`. Outro subdomínio do Google, como `bard.google.com`, continua `google`.
- **Esquemas:** só `http` e `https` para sites, e `android-app` só para os pacotes da lista. `ftp://www.google.com/` e `android-app://google.com/` são `outro`.
- **Limites conhecidos:**
  - o Copilot dentro do Bing (`bing.com/chat`) chega como `bing`, porque o caminho não é lido;
  - as respostas de IA da busca do Google chegam como `google`;
  - os apps de IA no celular só são reconhecidos se o pacote for acrescentado a `appPolicy`.
- O `page_referrer` enviado é sempre a origem fixa da categoria, nunca o endereço real.
  - Assim, `l.facebook.com/l.php?u=...` vira `https://www.facebook.com/`.
  - Um subdomínio com nome ou telefone não sai.
- **O GA4 continua reconhecendo a origem.** A origem fixa é a página inicial da própria plataforma, então os relatórios mostram `google / organic`, `bing / organic`, `facebook.com / referral` e `instagram.com / referral`, como antes.
- **Acesso direto continua direto.** Nenhuma categoria é atribuída a quem chegou sem referência, e nenhuma origem é inventada.
- **O `gtag.js` lê `document.referrer` por conta própria**, mesmo com `page_referrer` vazio. Isso foi verificado com a biblioteca real.
  - Por isso, antes de o `gtag.js` carregar, a página passa a expor em `document.referrer` só o valor da tabela, ou vazio.
  - Nenhum outro script do site usa `document.referrer`.
- **Eventos do site:** o parâmetro existente `referrer_host` passa a levar a categoria (`google`, `bing`, `facebook`, `instagram`, `whatsapp`, `chatgpt`, `gemini`, `perplexity`, `claude`, `copilot`, `outro`, `interno` ou `direct`) em vez do domínio.

## 6. Endereço e início do GA4 (falha segura)

Antes de carregar o `gtag.js`, o site:

1. calcula os parâmetros aceitos (seções 2 e 3);
2. mantém o `#` só se ele apontar para um elemento que existe na página (as âncoras do site, como `#orcamento`):
   - qualquer outro fragmento é retirado, como `#nome=...`;
   - um fragmento mal codificado também sai;
3. regrava o endereço com `history.replaceState`. O caminho não muda;
4. **confere** se o endereço ficou exatamente no formato limpo;
5. troca `document.referrer` pelo valor controlado (seção 5) e confere a troca.

**Se qualquer passo falhar, o GA4 não é iniciado naquela navegação.** Exemplos: navegador sem History API, erro de segurança ou endereço que não mudou.
- O `gtag.js` não é carregado e nenhum evento é registrado.
- O site também liga o desligamento oficial do Google Analytics (`window['ga-disable-G-QGH5GMDCHL'] = true`).
- Formulários, calculadoras e WhatsApp funcionam normalmente.
- Sem nada para limpar, a falta da History API não impede a medição.

**Isolamento:** toda a preparação, incluindo os passos acima, a classificação da referência e a política de campanhas, roda dentro de um bloco protegido.
- Um erro em qualquer ponto, como um navegador sem `URLSearchParams`, só desliga o Analytics daquela navegação.
- Menu, formulários, calculadoras e WhatsApp são instalados de forma independente e continuam funcionando.

**Depois do carregamento:** a mesma limpeza roda de novo:
- quando o fragmento muda (`hashchange`);
- ao voltar ou avançar (`popstate`);
- quando a página volta do cache do navegador (`pageshow`);
- **antes de cada evento** do site.

Um fragmento digitado depois, como `#nome=...`, é retirado. Se a limpeza não se confirmar, a medição para até o fim da navegação, com o desligamento oficial ativado. A limpeza deixa de se confirmar quando:
- o caminho mudou depois da carga, por exemplo por `pushState` de outro código. O site não usa `pushState`;
- a referência deixou de ser a controlada.

**Caminho:** só rotas no formato do site (letras minúsculas, números, `-` e `/`). Uma página aberta com caminho fora desse formato não é medida, porque o caminho ficaria visível à tag.

**Referência travada:** o valor controlado de `document.referrer` é definido sem possibilidade de troca (`configurable: false`), sempre, mesmo quando já é o valor seguro (vazio ou a origem fixa). Outro script que tente redefini-lo recebe erro. Se outro código já tiver travado o campo antes, o site não consegue controlá-lo, e não há GA4 naquela navegação.

**Limite conhecido:** entre uma mudança de endereço feita por outro código e a próxima conferência existe um intervalo curto, até o próximo evento do navegador ou do site.
- O site não faz mudanças desse tipo.
- No caso comum, um `#` digitado, o `page_location` enviado continua sem o fragmento.

**Página 404: sem GA4.** O caminho digitado, que pode trazer e-mail ou telefone, continua na barra do navegador, e o `gtag.js` lê o endereço por conta própria (por exemplo, no diagnóstico `/td`). Por isso, a 404 não carrega o `gtag.js` nem registra eventos. A página e o WhatsApp funcionam normalmente.

**Outros pontos verificados:**
- Só `assets/site.js` inicia o GA4. Não há trecho do Google em nenhum HTML, e o `gtag.js` é inserido por esse script, depois da limpeza.
- O site não usa `pushState`. A única mudança de histórico é a limpeza acima.
- A contagem automática de páginas por mudança no histórico está desligada no painel (seção 10).

## 7. Impacto na atribuição

| Situação | Antes | Depois |
|---|---|---|
| Perfil da Empresa (URL cadastrada) | `google / organic`, campanha `google_business_profile` | Igual: origem, mídia e campanha preservadas |
| Ferramentas de IA (ChatGPT, Gemini, Perplexity, Claude, Copilot) | `chatgpt.com / referral` etc., quando o navegador envia a referência | `chatgpt.com / referral`, `gemini.google.com / referral`, `perplexity.ai / referral`, `claude.ai / referral` e `copilot.microsoft.com / referral`. Os subdomínios e caminhos de cada ferramenta ficam agrupados. O evento próprio guarda `referrer_host` com a categoria |
| Link de ferramenta de IA com `utm_source=chatgpt.com` (sem `utm_medium`) | Regra antiga (formato de código) | **Mantido**, só nessa forma exata (seção 2). O GA4 registra a origem `chatgpt.com`, com mídia `(not set)`, mesmo quando o navegador não envia a referência. Combinado com outros `utm_*`, tudo é descartado |
| Busca orgânica no Google ou Bing (sem UTM) | `google / organic`, `bing / organic` | Igual |
| Facebook e Instagram (links orgânicos, sem UTM) | `l.facebook.com / referral`, `l.instagram.com / referral` etc. | `facebook.com / referral` e `instagram.com / referral`: os subdomínios ficam agrupados. O canal continua sendo Organic Social |
| Outros sites (`outro`) | `site.com / referral` | **`(direct) / (none)`** nos relatórios de aquisição. O evento próprio guarda `referrer_host=outro`, que permite contar essas visitas |
| Acesso direto e app do WhatsApp sem referência | `(direct) / (none)` | Igual |
| Google Ads com marcação automática | `gclid` preservado | **`gclid` descartado:** o clique pago apareceria como `google / organic`. Habilitar antes de anunciar (seção 3) |
| Meta Ads | `fbclid` preservado | `fbclid` descartado. A atribuição vem dos UTMs aprovados ou da categoria `facebook`/`instagram` |
| Link com `utm_campaign` não aprovado | Campanha enviada se tivesse "formato de código" | Campanha descartada. Origem e mídia ficam, se aprovadas |
| `utm_source` desconhecido (por exemplo `insta`) | Enviado | Todos os `utm_*` descartados. O GA4 atribui pela categoria da referência |
| `utm_term` ou `utm_content` com nome ou lista | **Enviado** (por exemplo `Maria_Silva`) | Descartado |
| Página 404 | Medida, com `page_location=/404/` | **Não medida** |
| Busca no endereço (`?q=...`) | **Enviada como `search_term`** pela busca no site automática do GA4 | Some do endereço antes de o GA4 carregar |

**Leitura:**
- O efeito mais visível nos relatórios de aquisição é que indicações de sites fora da lista passam a aparecer como acesso direto. Se esse grupo crescer, uma categoria nova pode ser aprovada na seção 5.
- **Tráfego pago:** sem `gclid`, um clique pago do Google sem UTM aparece como `google / organic`. Um aumento de "orgânico" coincidente com anúncios ativos **não** comprova crescimento orgânico.
- **IA:** a atribuição nativa depende de a ferramenta enviar a referência. O ChatGPT costuma acrescentar `utm_source=chatgpt.com` aos links, sem `utm_medium`.
  - **Aprovado pelo dono em 07/12/2026**, só nessa forma exata.
  - Os demais assistentes (Gemini, Perplexity, Claude, Copilot) continuam identificados pela referência, por hostname exato.

## 8. O que vai ao GA4

| Dado | Regra no site |
|---|---|
| `page_location` | Caminho de uma rota do site mais os `utm_*` aceitos. Nunca o endereço original nem o `#`. A 404 não é medida |
| `page_referrer` | Só a origem fixa da categoria ou do próprio site (seção 5). Nada para `outro` e `direct` |
| `page_title` | Título fixo da página |
| `referrer_host` (eventos do site) | Só a categoria da seção 5 |
| `whatsapp_click`, `quote_form_start`, `quote_request`, `contact_click`, `click_directions`, `select_content` | Só valores fixos do HTML ou de listas fechadas. Nunca o texto digitado, o nome, o bairro, as medidas, a lista de materiais ou a mensagem do WhatsApp |
| Clique de saída automático (`click`, `link_url`) | **Desligado no painel** (seção 10). Os links de WhatsApp levam a mensagem no `href`, como sempre, para o pedido funcionar por qualquer caminho. Com "Cliques de saída" ligado, o GA4 poderia coletar o `link_url` com o texto. A ocultação do parâmetro `text` é a proteção complementar |
| Formulários automáticos (`form_start`, `form_submit`) | **Desligado no painel** (seção 10). Ligado, enviaria só o identificador e o destino do formulário (`https://wa.me/5527999259494` ou `/materiais/`), sem o conteúdo. O `form_start` dos relatórios é histórico. O evento próprio do site é `quote_form_start` |
| Dados fornecidos pelo usuário com detecção automática | **Desligado na propriedade e na tag** (versão 2 da tag, 07/12/2026, seção 10). Ligado, o recurso procuraria e-mails, telefones e endereços na página e os enviaria criptografados (hash). O site não envia `user_data` manualmente |
| Busca no site automática (`view_search_results`) | Desligada no painel. Além disso, a busca do site não usa a URL, e parâmetros de busca são retirados do endereço |

**Links de WhatsApp:** o site não altera o `href` nem cancela o clique. O pedido vai completo por:
- clique, Enter e toque;
- nova aba, Ctrl+clique e botão do meio;
- menu de contexto, cópia e arraste do link;
- navegação sem JavaScript.

O evento próprio `whatsapp_click` leva só o domínio (`link_host`) e valores fixos (`lead_stage=click`). O botão do meio abre o WhatsApp normalmente, mas não gera evento próprio neste PR.

## 9. Dimensões personalizadas

As dimensões `page_category`, `cta_location` e `cta_item` estão registradas no GA4, mas **este PR não envia nenhuma delas**. Os valores, em listas fechadas, chegam com o redesign das categorias (PR #14). O teste confirma que atributos `data-page-category` e `data-cta` não viram parâmetros.

**Parâmetros já existentes, mantidos:** `lead_stage` (`click`, `interaction`, `intent`), `form_id`, `quote_category` (lista fechada por formulário, com `outro` para valores fora dela), `link_host`, `contact_type`, `content_type`, `item_id`, `page_path`, `referrer_host` (agora categoria) e `interaction_source`.

`lead_stage=intent` significa que o WhatsApp foi aberto com o pedido. **Não** é venda nem pedido recebido.

## 10. Configurações obrigatórias no painel do GA4

Feitas por quem administra a propriedade. **A publicação depende delas.** Nada aqui foi alterado pelo PR.

| # | Configuração | Onde | Exigência | Situação em 07/12/2026 |
|---|---|---|---|---|
| 1 | Cliques de saída | Fluxo de dados › Medição otimizada | **desligado** | Confirmado no painel (12h32) e na tag (13h30) |
| 2 | Interações com formulários | Fluxo de dados › Medição otimizada | **desligado** | Confirmado no painel e na tag |
| 3 | Visualizações de página por mudança no histórico | Fluxo de dados › Medição otimizada | **desligado** | Confirmado no painel e na tag |
| 4 | Pesquisa no site | Fluxo de dados › Medição otimizada | recomendado desligar | Confirmado no painel e na tag |
| 5 | Ocultação de e-mail | Fluxo de dados › Ocultar dados | **ligado** | Confirmado no painel e na tag |
| 6 | Ocultação do parâmetro de consulta `text` | Fluxo de dados › Ocultar dados | **ligado** | Confirmado no painel e na tag |
| 7 | Demais parâmetros | Fluxo de dados › Ocultar dados | recomendado | Versão 2: 16 chaves na tag (`text`, `nome`, `name`, `email`, `telefone`, `phone`, `celular`, `cpf`, `endereco`, `address`, `mensagem`, `message`, `contato`, `contact`, `password`, `token`). Fora da lista: `e-mail`, `tel`, `whatsapp`, `q`, `s`, `search`, `query`, `busca`. O site já retira do endereço todo parâmetro fora da lista de campanhas antes do GA4 |
| 8 | Coleta de dados fornecidos pelo usuário | Administrador › Coleta de dados | **desligado** | Confirmado no painel |
| 9 | Dados fornecidos pelo usuário **na tag** (recurso e detecção automática) | Configurações da tag do Google | **desligado** | **Confirmado na tag** (versão 2, 14h32): `vtp_isEnabled=false`, e o modelo servido encerra antes de ler a detecção automática. Antes: `vtp_isEnabled=true` e `vtp_isAutoEnabled=true` |
| 10 | Dimensões `page_category`, `cta_location`, `cta_item` (escopo Evento) | Administrador › Definições personalizadas | registrar | Confirmado, sem duplicidade |
| 11 | Google Ads | — | seguir a seção 3 antes de anunciar | Nenhum destino de Ads na tag |

**Propriedade × tag.** São configurações diferentes e não devem ser confundidas.
- A **coleta de dados fornecidos pelo usuário** da propriedade (item 8) controla o processamento no GA4. Pela documentação da Admin API ([UserProvidedDataSettings](https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1alpha/UserProvidedDataSettings)), `automaticallyDetectedDataCollectionEnabled` só produz efeito com `userProvidedDataCollectionEnabled` ligado.
- O `gtag.js` publicado, que roda no navegador do visitante, é a configuração efetiva. Até a versão 1 ele trazia o recurso ligado. Na versão 2 (07/12/2026, 14h32), o recurso está desligado (item 9).
- O item só virou `OK` quando a própria tag mostrou o recurso desligado, com a evidência no código servido.
- **Não é preciso ligar a coleta principal para ver controles internos.**

**Como confirmar:** `node scripts/verificar-ga4-painel.mjs` mostra a configuração **efetiva da tag**. Ele não envia eventos e não usa credenciais.
- Cada linha lê um campo exato. Formato não reconhecido, tag desconhecida, tag repetida, regra de ativação desconhecida, destino adicional ou campo com tipo inesperado dão `INCONCLUSIVO` ou `PENDENTE`, nunca `OK`.
- **Formato duvidoso contamina tudo:** se a leitura do arquivo não for confiável, nenhuma verificação fica `OK`.
- **Forma publicada:** além das tags conhecidas, cada macro precisa ter a função e os campos exatos do arquivo publicado (`__e`, `__c`, `__u`, `__f`), e `data.runtime` só pode ter declarações de primeiro nível com nomes únicos. Uma macro desconhecida, mesmo sem uso, ou qualquer outra instrução no `runtime` dá `INCONCLUSIVO` no item de formato e em todas as checagens de configuração (cliques, formulários, histórico, pesquisa, dados do usuário e ocultação). As checagens estruturais de duplicidade, regras e destino mantêm o próprio resultado.
- **Ativação:** uma configuração só conta se a tag que a aplica é ativada por uma regra de carga da página (`gtm.init` ou `gtm.js`). Uma ocultação configurada numa tag que nenhuma regra ativa é `PENDENTE`.
  - Só a forma do arquivo publicado é interpretada: cada regra com **um** `if` e **um** predicado de carga, mais um `add` com índices de tags existentes.
  - Qualquer outra forma dá `INCONCLUSIVO`: `if` com várias condições (que podem ser impossíveis), `add` sem `if`, índice inexistente ou cláusula extra.
  - O predicado precisa ter só `function`, `arg0` e `arg1`, e a macro de evento precisa ser exatamente `{function: "__e"}`. Um modificador (por exemplo, `convert_case_to`, `negate` ou `ignore_case`) muda a comparação e dá `INCONCLUSIVO`. Vale para todos os predicados do arquivo, usados ou não.
- **Ocultação vinculada ao destino:** a tag de ocultação só conta com `vtp_instanceDestinationId` igual a `G-QGH5GMDCHL`. É por esse campo que a ocultação é registrada e aplicada aos envios da propriedade. Ausente ou diferente dá `PENDENTE`.
- **Lista de parâmetros ocultados:** lida como a própria tag lê, dividida por vírgula, sem aparar espaços nem mudar maiúsculas.
  - `"nome, text"` **não** oculta `text`, porque o item é `" text"`.
  - No painel, os parâmetros devem ser cadastrados sem espaços.
- **Medição otimizada:** cada evento automático tem uma tag emissora própria (`__ccd_em_<recurso>`).
  - Evidência: ao desligar as páginas por mudança no histórico, `__ccd_em_page_view` saiu do arquivo, enquanto o campo genérico `vtp_enableHistoryEvents` de `__ogt_auto_events` continuou `true`.
  - Por isso, o verificador decide pelos emissores. Mesmo assim, nos três itens obrigatórios (cliques de saída, formulários e histórico), o campo genérico precisa estar presente e ser booleano: sem ele, a estrutura está incompleta e o resultado é `INCONCLUSIVO`. A pesquisa no site não tem campo genérico na estrutura publicada.
  - Se o arquivo não usar emissores, vale o campo genérico.
- **Dados do usuário:** três situações distintas.
  - **Desativada:** `vtp_isEnabled=false`, **e** o modelo servido da tag (`__ogt_1p_data_v2`) tem como primeira instrução executável a saída antecipada `if (!isEnabled) { gtmOnSuccess(); return; }`. A detecção automática nem é lida, e por isso `vtp_isAutoEnabled` some do arquivo (versão 2). Sem essa saída comprovada, `vtp_isEnabled=false` sozinho dá `INCONCLUSIVO`.
    - O modelo é lido na estrutura do bloco `var data`, em `data.runtime`, onde a tag procura a função pelo nome. Nunca por busca de texto.
    - Modelo ausente de `data.runtime`, repetido ou só em outro campo do arquivo dá `INCONCLUSIVO`.
    - `data.runtime` precisa ter só declarações de primeiro nível (funções `50` e módulos `52`), com nomes únicos, e o nome do modelo só pode aparecer na própria declaração. Qualquer instrução capaz de redefinir o modelo depois dá `INCONCLUSIVO`.
  - **Não carregada:** a tag `__ogt_1p_data_v2` inteira ausente. O verificador mostra "não carregada", mas, sem nenhum campo lido, o resultado é `INCONCLUSIVO`, nunca `OK`.
  - Com `vtp_isEnabled=true`, é preciso `vtp_isAutoEnabled=false` (booleano). `true` dá `PENDENTE`, e campo ausente dá `INCONCLUSIVO`.
- **Saída:** 0 = tudo OK; 1 = algo obrigatório pendente; 3 = nada pendente, mas algo inconclusivo; 2 = arquivo não baixado.
- O Google guarda o arquivo em cache por até 15 minutos.
- A configuração da propriedade (Administrador) não aparece no arquivo. Ela é conferida no painel ou pela Admin API, com credenciais, fora deste script.
- **Confirmação final:** auditoria das requisições interceptadas (seção 12).

## 11. Testes

`node scripts/test-orcamento.mjs`, sem navegador, cobre:
- política de UTMs: casos aceitos e recusados, codificação, repetição e alfabetos diferentes;
- descarte de todos os IDs de clique;
- categorias de referência, incluindo subdomínios com nome, domínios parecidos e ferramentas de IA;
- limpeza do endereço e do fragmento;
- falha segura: sem History API, com erro ou sem efeito;
- página 404 sem GA4, com o desligamento oficial ativo e o pedido funcionando;
- nova limpeza depois da carga: `hashchange`, `popstate`, `pageshow` e antes de cada evento, com a medição parando se a limpeza falhar;
- isolamento: sem `URLSearchParams` ou com erro na preparação, os 4 formulários continuam funcionando, e o GA4 fica desligado;
- campanha do Perfil da Empresa: aceita só com `google`/`organic`;
- ferramentas de IA por hostname exato, esquemas e pacotes Android;
- verificador do painel com configurações fictícias: nenhum `OK` sem o campo exato, sem a regra de ativação, com predicado ou macro modificados, com tag repetida ou desconhecida, ou com a detecção de dados do usuário sem a saída antecipada comprovada no modelo da tag;
- caminho fora do formato, caminho alterado depois da carga, referência travada e `gtag` global somente leitura;
- links de WhatsApp nativos, com eventos sem texto;
- `quote_category` só da lista fechada de cada formulário, com `outro` para valor alterado;
- código e documento iguais (seções 2, 3 e 5), incluindo as tabelas de IA e o pacote Android.

A auditoria no navegador, com as requisições reais do GA4 interceptadas antes do envio, está na seção 12.

## 12. Auditoria das requisições reais ao GA4

**Método:**
- Chrome sem interface, com o `gtag.js` verdadeiro carregado da rede.
- As páginas são servidas do build local como se fossem `https://narcisomaterial.com.br`, pelo protocolo de depuração do Chrome.
- As requisições da página ao Google (`google-analytics.com`, `googletagmanager.com`, `google.com/g/collect`, `doubleclick`) e as navegações da aba principal ao WhatsApp são **capturadas e canceladas antes de sair da máquina**, e o resultado é decodificado.
- **Exceções:**
  - o download da biblioteca `gtag.js` e das fontes é liberado: é o que permite testar a biblioteca real, e não leva dados da visita;
  - abas novas abertas por Ctrl+clique ou pelo botão do meio não passam pela interceptação. Elas só levam dados fictícios ao WhatsApp.
- **Nenhum evento chegou à propriedade de produção.**
- Cada requisição ao Google é procurada pelos termos dos dados fictícios, já decodificados.
- Todas as chaves de todas as requisições também são listadas, para achar dados criptografados (`em`, `ec_mode`), que não contêm o texto original.
- A mesma visita é repetida contra o site em produção, para comparar.

Os resultados deste PR estão em `docs/privacidade-ga4-validacao.md`.

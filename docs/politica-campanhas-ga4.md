# Política de parâmetros de campanha e privacidade no GA4

**Situação:** em revisão no PR #14 (fase 3). Vale para o site inteiro, porque `assets/site.js` é carregado em todas as páginas.

**Decisões do dono do site:**
- campanhas: opção A, só valores previamente autorizados;
- IDs de clique publicitários: opção A, todos descartados por enquanto;
- referência: só categorias controladas;
- início do GA4: falha segura;
- links de WhatsApp: funcionamento nativo completo, com a coleta automática de cliques e formulários desligada no painel.

**Fonte única:** `assets/site.js` (`campaignPolicy`, `clickIds` e `referrerPolicy`). As tabelas das seções 2, 3 e 5 repetem exatamente essas listas. O teste `scripts/test-orcamento.mjs` falha se código e documento divergirem.

## 1. Regra

1. **Nada é detectado ou adivinhado.** O site não tenta reconhecer nomes, telefones ou e-mails: ele aceita só valores de listas fechadas, e todo o resto é descartado.
2. **Valor recusado some.** Ele nunca é trocado por outro valor, nem por uma campanha, origem ou sessão inventada.
3. **Os `utm_*` valem em conjunto.** Sem `utm_source` **e** `utm_medium` aceitos, todos os `utm_*` daquela visita são descartados. Com os dois aceitos, cada um dos demais passa só se estiver na lista dele.
4. **Maiúsculas, codificação e repetição:**
   - a comparação é feita depois de decodificar o valor (`%6F` vira `o`) e ignora maiúsculas;
   - o valor enviado é o da lista, sempre em minúsculas;
   - se o parâmetro aparece duas vezes, vale o primeiro;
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
| `utm_campaign` |  | Códigos de campanhas aprovadas. **Vazio:** nenhuma campanha aprovada ainda (veja a seção 4) |
| `utm_content` |  | Variações aprovadas de anúncio ou link. Vazio |
| `utm_term` |  | Vazio de propósito: termo de pesquisa é texto livre. No Google Ads, os termos chegam ao GA4 pela vinculação das contas, sem passar pela URL |
| `utm_id` |  | IDs de campanha aprovados. Vazio. Um ID de campanha do Google Ads tem 10 a 11 dígitos, o mesmo tamanho de um celular com DDD, então não há como aceitar "qualquer número" com segurança |

Qualquer parâmetro fora desta tabela é descartado. Isso inclui `utm_` não padrão (`utm_extra`), `q`, `nome`, `email`, `tel` e qualquer outro.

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
2. Acrescentar o código à lista em `assets/site.js` (`campaignPolicy`) **e** à tabela da seção 2, no mesmo commit.
3. Rodar `node scripts/test-orcamento.mjs`. Ele confere se código e documento estão iguais.
4. Publicar **antes** de divulgar o link. Um link divulgado antes perde o código da campanha (fica só origem e mídia).

**Meta Ads:** usar `utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign=<código aprovado>`. Não usar `{{campaign.name}}`, `{{adset.name}}` nem `{{ad.name}}`: são texto livre, digitado por quem cria o anúncio, e seriam descartados.

**Google Ads:** ver a seção 3, item 6. UTM manual só com códigos aprovados.

**Perfil da Empresa no Google:** **pendente.** As URLs do Perfil (botão "Site" e outros links) não estão no repositório. Enquanto elas não forem informadas:
- `utm_source=google&utm_medium=organic` continuam aceitos;
- o `utm_campaign` usado no Perfil é descartado, e a visita aparece como `google / organic`, sem a campanha.

Basta informar as URLs exatas para os códigos entrarem na seção 2.

## 5. Referência de origem

O endereço de quem indicou a visita (`document.referrer`) **nunca** é enviado. O site o classifica numa categoria fixa:

| Categoria | Domínios reconhecidos (e seus subdomínios) | `page_referrer` enviado |
|---|---|---|
| `google` | `google.com`, `google.com.br`, `com.google.android.googlequicksearchbox` | `https://www.google.com/` |
| `bing` | `bing.com` | `https://www.bing.com/` |
| `facebook` | `facebook.com`, `fb.com`, `fb.me` | `https://www.facebook.com/` |
| `instagram` | `instagram.com` | `https://www.instagram.com/` |
| `whatsapp` | `whatsapp.com`, `wa.me` | `https://web.whatsapp.com/` |

Os outros casos:
- **`outro`:** qualquer outro site. Nenhum `page_referrer`.
- **`interno`:** página do próprio site. O `page_referrer` é a origem do site, sem caminho.
- **`direct`:** sem referência. Nenhum `page_referrer`.

**Regras:**
- Um domínio só é reconhecido por igualdade ou como subdomínio. `notgoogle.com` e `google.com.exemplo.com` são `outro`.
- O `page_referrer` enviado é sempre a origem fixa da categoria, nunca o endereço real.
  - Assim, `l.facebook.com/l.php?u=...` vira `https://www.facebook.com/`.
  - Um subdomínio com nome ou telefone não sai.
- **O GA4 continua reconhecendo a origem.** A origem fixa é a página inicial da própria plataforma, então os relatórios mostram `google / organic`, `bing / organic`, `facebook.com / referral` e `instagram.com / referral`, como antes.
- **Acesso direto continua direto.** Nenhuma categoria é atribuída a quem chegou sem referência, e nenhuma origem é inventada.
- **O `gtag.js` lê `document.referrer` por conta própria**, mesmo com `page_referrer` vazio. Isso foi verificado com a biblioteca real.
  - Por isso, antes de o `gtag.js` carregar, a página passa a expor em `document.referrer` só o valor da tabela, ou vazio.
  - Nenhum outro script do site usa `document.referrer`.
- **Eventos do site:** o parâmetro existente `referrer_host` passa a levar a categoria (`google`, `bing`, `facebook`, `instagram`, `whatsapp`, `outro`, `interno` ou `direct`) em vez do domínio.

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
- Formulários, calculadoras e WhatsApp funcionam normalmente.
- Sem nada para limpar, a falta da History API não impede a medição.

**Outros pontos verificados:**
- Só `assets/site.js` inicia o GA4. Não há trecho do Google em nenhum HTML, e o `gtag.js` é inserido por esse script, depois da limpeza.
- O site não usa `pushState`. A única mudança de histórico é a limpeza acima, antes do `gtag.js`.
- **Páginas 404:** o `page_location` é `/404/`, nunca o caminho digitado.

## 7. Impacto na atribuição

| Situação | Antes | Depois |
|---|---|---|
| Perfil da Empresa com `utm_source=google&utm_medium=organic` | Origem, mídia e campanha | Origem e mídia preservadas. A campanha é descartada até ser aprovada |
| Busca orgânica no Google ou Bing (sem UTM) | `google / organic`, `bing / organic` | Igual |
| Facebook e Instagram (links orgânicos, sem UTM) | `l.facebook.com / referral`, `l.instagram.com / referral` etc. | `facebook.com / referral` e `instagram.com / referral`: os subdomínios ficam agrupados. O canal continua sendo Organic Social |
| Outros sites (`outro`) | `site.com / referral` | **`(direct) / (none)`** nos relatórios de aquisição. O evento próprio guarda `referrer_host=outro`, que permite contar essas visitas |
| Acesso direto e app do WhatsApp sem referência | `(direct) / (none)` | Igual |
| Google Ads com marcação automática | `gclid` preservado | **`gclid` descartado:** o clique pago apareceria como `google / organic`. Habilitar antes de anunciar (seção 3) |
| Meta Ads | `fbclid` preservado | `fbclid` descartado. A atribuição vem dos UTMs aprovados ou da categoria `facebook`/`instagram` |
| Link com `utm_campaign` não aprovado | Campanha enviada se tivesse "formato de código" | Campanha descartada. Origem e mídia ficam, se aprovadas |
| `utm_source` desconhecido (por exemplo `insta`) | Enviado | Todos os `utm_*` descartados. O GA4 atribui pela categoria da referência |
| `utm_term` ou `utm_content` com nome ou lista | **Enviado** (por exemplo `Maria_Silva`) | Descartado |
| Busca no endereço (`?q=...`) | **Enviada como `search_term`** pela busca no site automática do GA4 | Some do endereço antes de o GA4 carregar |

**Leitura:** o único efeito visível nos relatórios de aquisição de hoje é que indicações de sites fora da lista passam a aparecer como acesso direto. Se esse grupo crescer, uma categoria nova pode ser aprovada na seção 5.

## 8. O que vai ao GA4

| Dado | Regra no site |
|---|---|
| `page_location` | Caminho de uma rota do site (ou `/404/`) mais os `utm_*` aceitos. Nunca o endereço original nem o `#` |
| `page_referrer` | Só a origem fixa da categoria ou do próprio site (seção 5). Nada para `outro` e `direct` |
| `page_title` | Título fixo da página |
| `referrer_host` (eventos do site) | Só a categoria da seção 5 |
| `whatsapp_click`, `quote_form_start`, `quote_request`, `contact_click`, `click_directions`, `select_content` | Só valores fixos do HTML ou de listas fechadas. Nunca o texto digitado, o nome, o bairro, as medidas, a lista de materiais ou a mensagem do WhatsApp |
| Clique de saída automático (`click`, `link_url`) | **Depende do painel.** Os links de WhatsApp levam a mensagem no `href`, como sempre, para o pedido funcionar por qualquer caminho. Com "Cliques de saída" ligado, o GA4 pode coletar o `link_url` com o texto. **Precisa ficar desligado** (seção 10) |
| Formulários automáticos (`form_start`, `form_submit`) | **Depende do painel.** Precisa ficar desligado (seção 10). Mesmo ligado, envia só o identificador e o destino do formulário (`https://wa.me/5527999259494` ou `/materiais/`), sem o conteúdo |
| Dados fornecidos pelo usuário com detecção automática | **Depende do painel.** O recurso procura e-mails, telefones e endereços na página e os envia criptografados (hash). Precisa ficar desligado (seção 10) |
| Busca no site automática (`view_search_results`) | Não ocorre: a busca do site não usa a URL, e parâmetros de busca são retirados do endereço |

**Links de WhatsApp:** o site não altera o `href` nem cancela o clique. O pedido vai completo por:
- clique, Enter e toque;
- nova aba, Ctrl+clique e botão do meio;
- menu de contexto, cópia e arraste do link;
- navegação sem JavaScript.

O evento próprio `whatsapp_click` leva só o domínio (`link_host`) e os valores fixos de origem do botão.

## 9. Dimensões personalizadas (fase 3)

Parâmetros aprovados. Todos são valores fixos do HTML, conferidos contra as listas de `assets/site.js` (`pageCategories`, `ctaPlaces` e `ctaItems`). Valor fora da lista não é enviado.

| Parâmetro | Valores possíveis | Significado |
|---|---|---|
| `page_category` | `construcao_alvenaria` | Página de categoria onde ocorreu o clique ou o pedido. Ausente nas demais páginas |
| `cta_location` | `topo`, `produto`, `secao`, `barra_mobile`, `formulario` | Posição do botão: hero, cartão de produto ou subcategoria, bloco de orçamento direto, barra fixa do celular e formulário |
| `cta_item` | `cimento`, `areia`, `brita`, `blocos_tijolos`, `argamassas`, `outros_insumos`, `cimento_nassau`, `argamassa_aciii` | Item do cartão clicado. Só com `cta_location=produto` |

**Eventos que levam esses parâmetros:** `whatsapp_click` (os três), `quote_form_start` e `quote_request` (`page_category` e `cta_location=formulario`).

**Parâmetros já existentes, mantidos:** `lead_stage` (`click`, `interaction`, `intent`), `form_id`, `quote_category` (lista fechada por formulário, com `outro` para valores fora dela), `link_host`, `contact_type`, `content_type`, `item_id`, `page_path`, `referrer_host` (agora categoria) e `interaction_source`.

`lead_stage=intent` significa que o WhatsApp foi aberto com o pedido. **Não** é venda nem pedido recebido.

## 10. Configurações obrigatórias no painel do GA4

Feitas por quem administra a propriedade. **A publicação depende delas.** Nada aqui foi alterado pelo PR.

1. **Medição otimizada** (Administrador › Fluxos de dados › Web › Medição otimizada):
   - **Cliques de saída: desligar.** É o que impede o `link_url` com o texto do pedido;
   - **Interações com formulários: desligar;**
   - **Pesquisa no site:** recomendo desligar. O site não usa busca pela URL.
2. **Ocultação de dados** (Fluxo de dados › Ocultar dados):
   - **E-mail:** manter ligado (já está);
   - **Parâmetros de consulta:** listar `text`, além de `nome`, `name`, `email`, `e-mail`, `telefone`, `tel`, `phone`, `whatsapp`, `q`, `s`, `search`, `query` e `busca`, como proteção complementar.
3. **Coleta de dados fornecidos pelo usuário** (Administrador › Coleta de dados): **desligar a detecção automática.**
   - Está ligada hoje, para e-mail, telefone e endereço. O recurso varre a página e os formulários e envia esses dados criptografados ao Google.
   - Essa configuração não estava na lista combinada. Ela foi encontrada ao ler a configuração publicada e é necessária para cumprir a regra de não transmitir dados pessoais.
4. **Dimensões personalizadas** (Administrador › Definições personalizadas, escopo Evento): `page_category`, `cta_location` e `cta_item`. Opcional: `referrer_host`, para contar as visitas `outro`.
5. **Google Ads** (quando houver): seguir a seção 3 antes de anunciar.

**Como confirmar:** `node scripts/verificar-ga4-painel.mjs`.
- O script baixa o `gtag.js` público da propriedade, que embute a configuração atual, e mostra `OK` ou `PENDENTE` para os itens 1, 2 e 3. Não envia nenhum evento.
- O Google guarda esse arquivo em cache por até 15 minutos.
- **Limite:** o formato da chave de ocultação de parâmetros só será conhecido depois de configurado. Se o painel estiver certo e a linha continuar `PENDENTE`, o script precisa ser ajustado, e a confirmação fica pela auditoria de requisições (seção 12).
- A pesquisa no site não aparece nesse arquivo e precisa ser conferida no painel.
- **Situação em 07/12/2026:** os itens 1 (cliques de saída e formulários), 2 (parâmetro `text`) e 3 estão **PENDENTES**. O e-mail já está ocultado.

## 11. Testes

`node scripts/test-orcamento.mjs`, sem navegador, cobre:
- política de UTMs: casos aceitos e recusados, codificação, repetição e alfabetos diferentes;
- descarte de todos os IDs de clique;
- categorias de referência, incluindo subdomínios com nome e domínios parecidos;
- limpeza do endereço e do fragmento;
- falha segura: sem History API, com erro ou sem efeito;
- links de WhatsApp nativos, com eventos sem texto;
- código e documento iguais (seções 2, 3, 5 e 9).

A auditoria no navegador, com as requisições reais do GA4 interceptadas antes do envio, está na seção 12.

## 12. Auditoria das requisições reais ao GA4

**Método:**
- Chrome sem interface, com o `gtag.js` verdadeiro carregado da rede.
- As páginas são servidas do build local como se fossem `https://narcisomaterial.com.br`, pelo protocolo de depuração do Chrome.
- Toda requisição ao Google (`google-analytics.com`, `googletagmanager.com`, `google.com/g/collect`, `doubleclick`) e ao WhatsApp é **capturada e cancelada antes de sair da máquina**, e o resultado é decodificado.
- **Nenhum evento chegou à propriedade de produção.**
- Cada requisição ao Google é procurada pelos termos dos dados fictícios, já decodificados.
- Todas as chaves de todas as requisições também são listadas, para achar dados criptografados (`em`, `ec_mode`), que não contêm o texto original.

Os resultados da versão final estão em `docs/fase-3-piloto.md`, seção 4.

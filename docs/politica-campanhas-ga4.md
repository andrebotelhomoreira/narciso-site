# Política de parâmetros de campanha e privacidade no GA4

**Situação:** em revisão no PR #14 (fase 3). Vale para o site inteiro, porque `assets/site.js` é carregado em todas as páginas.

**Decisão do dono do site (opção A):** só passam ao GA4 valores de campanha previamente autorizados.

**Fonte única:** o objeto `campaignPolicy` em `assets/site.js`. A tabela da seção 2 precisa repetir exatamente as mesmas listas; o teste `scripts/test-orcamento.mjs` falha se código e documento divergirem.

## 1. Regra

1. **Nada é detectado ou adivinhado.** O site não tenta reconhecer nomes, telefones ou e-mails: ele aceita só valores de listas fechadas, e todo o resto é descartado.
2. **Valor recusado some.** Ele nunca é trocado por outro valor, nem por uma campanha genérica ou fictícia.
3. **Os `utm_*` valem em conjunto.** Sem `utm_source` **e** `utm_medium` aceitos, todos os `utm_*` daquela visita são descartados. Com os dois aceitos, cada um dos demais passa só se estiver na lista dele.
4. **Maiúsculas e minúsculas:** a comparação ignora a diferença, e o valor enviado é o da lista, sempre em minúsculas. Assim "Google" e "google" não viram duas origens no relatório.
5. **IDs de clique das plataformas** (seção 3) são gerados por elas e não podem ser listados. Passam só as chaves conhecidas, com formato de token: tamanho mínimo, apenas letras, números e `_ - . ~ *`, letras **e** números presentes, sem sequência de 8 dígitos ou mais.
6. **Onde a regra vale:**
   - no `page_location` enviado ao GA4;
   - **no próprio endereço da página**, que é limpo com `history.replaceState` antes de o `gtag.js` carregar. Assim nenhum recurso automático do GA4 que leia o endereço (por exemplo, a busca no site) encontra parâmetros recusados. O caminho e o `#` não mudam.

## 2. Valores aceitos

| Parâmetro | Valores aceitos | Uso |
|---|---|---|
| `utm_source` | `google`, `bing`, `facebook`, `instagram`, `fb`, `ig`, `msg`, `an`, `meta`, `whatsapp`, `youtube` | Plataforma de origem. `fb`, `ig`, `msg` e `an` são os valores do parâmetro dinâmico `{{site_source_name}}` do Meta Ads |
| `utm_medium` | `organic`, `cpc`, `paid`, `paid_social`, `social`, `referral`, `display`, `video`, `email` | Tipo de mídia, no vocabulário que o GA4 usa para os grupos de canais |
| `utm_campaign` |  | Códigos de campanhas aprovadas. **Vazio:** nenhuma campanha aprovada ainda (veja a seção 4) |
| `utm_content` |  | Variações aprovadas de anúncio ou link. Vazio |
| `utm_term` |  | Vazio de propósito: termo de pesquisa é texto livre. No Google Ads, os termos chegam ao GA4 pela vinculação das contas, sem passar pela URL |
| `utm_id` |  | IDs de campanha aprovados. Vazio. Um ID de campanha do Google Ads tem 10 a 11 dígitos, o mesmo tamanho de um celular com DDD, então não há como aceitar "qualquer número" com segurança |

Qualquer parâmetro fora desta tabela e da seção 3 é descartado. Isso inclui `utm_` não padrão (`utm_extra`), `q`, `nome`, `email`, `tel` e qualquer outro.

## 3. IDs de clique aceitos

| Parâmetro | Plataforma | Tamanho mínimo |
|---|---|---|
| `gclid`, `gbraid`, `wbraid`, `dclid` | Google Ads (marcação automática) | 20 |
| `fbclid` | Meta (Facebook e Instagram) | 20 |
| `msclkid` | Microsoft Ads | 16 |
| `srsltid` | Google (resultados de produtos) | 20 |
| `_gl` | Vinculador entre domínios do Google | 16 |

**Por que não basta o formato:** um ID de clique é um token aleatório gerado pela plataforma, e a proteção vem de aceitar só essas chaves. As regras de formato existem para barrar o caso de alguém escrever um nome, telefone ou e-mail no lugar do token: espaço, `@`, `%`, só letras, só dígitos ou uma sequência longa de dígitos derrubam o valor.

## 4. Como aprovar uma campanha nova

1. Escolher um código curto, em minúsculas, sem nomes de pessoas, sem telefone e sem texto livre. Exemplo: `bf2027_cimento`.
2. Acrescentar o código à lista em `assets/site.js` (`campaignPolicy`) **e** à tabela da seção 2, no mesmo commit.
3. Rodar `node scripts/test-orcamento.mjs`. Ele confere se código e documento estão iguais.
4. Publicar **antes** de divulgar o link. Um link divulgado antes perde o código da campanha (fica só origem e mídia).

**Meta Ads:** usar `utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign=<código aprovado>`. Não usar `{{campaign.name}}`, `{{adset.name}}` nem `{{ad.name}}`: são texto livre, digitado por quem cria o anúncio, e seriam descartados.

**Google Ads:** manter a **marcação automática** (`gclid`) e vincular a conta do Google Ads ao GA4. Campanha, grupo de anúncios e palavra-chave chegam pela vinculação, sem UTM. UTM manual só com códigos aprovados.

**Perfil da Empresa no Google:** **pendente.** As URLs do Perfil (botão "Site" e outros links) não estão no repositório. Enquanto elas não forem informadas:
- `utm_source=google&utm_medium=organic` continuam aceitos;
- o `utm_campaign` usado no Perfil é descartado, e a visita aparece como `google / organic`, sem a campanha.

Basta informar as URLs exatas para os códigos entrarem na seção 2.

## 5. Impacto na atribuição

| Situação | Antes | Depois |
|---|---|---|
| Google Ads com marcação automática | `gclid` preservado | Igual: `gclid` preservado |
| Perfil da Empresa com `utm_source=google&utm_medium=organic` | Origem, mídia e campanha | Origem e mídia preservadas. A campanha é descartada até ser aprovada |
| Meta Ads com `{{site_source_name}}` e `paid_social` | Origem e mídia | Igual. A campanha só com código aprovado |
| Link com `utm_campaign` não aprovado | Campanha enviada se tivesse "formato de código" | Campanha descartada. Origem e mídia ficam, se aprovadas |
| `utm_source` desconhecido (por exemplo `insta`) | Enviado | Todos os `utm_*` descartados. O GA4 atribui pela origem da visita (referência) |
| `utm_term` ou `utm_content` com nome ou lista | **Enviado** (por exemplo `Maria_Silva`) | Descartado |
| Busca no endereço (`?q=...`) | **Enviada como `search_term`** pela busca no site automática do GA4 | Some do endereço antes de o GA4 carregar. Nenhum `view_search_results` |

Visitas que chegariam com um `utm_source` recusado passam a ser atribuídas pela referência (o domínio de onde vieram) ou como "direto". O custo é perder a campanha de links não aprovados. É a troca escolhida na opção A.

## 6. O que vai ao GA4

| Dado | Regra no site |
|---|---|
| `page_location` | Caminho de uma rota do site (ou `/404/`) mais os parâmetros aceitos acima. Nunca o endereço original |
| `page_referrer` | Só a origem de quem indicou a visita (`https://www.google.com/`), sem caminho nem parâmetros |
| `page_title` | Título fixo da página |
| `referrer_host` (eventos do site) | Só o domínio de quem indicou a visita |
| `whatsapp_click`, `quote_form_start`, `quote_request`, `contact_click`, `click_directions`, `select_content` | Só valores fixos do HTML ou de listas fechadas. Nunca o texto digitado, o nome, o bairro, as medidas, a lista de materiais ou a mensagem do WhatsApp |
| Clique de saída automático (`click`, `link_url`) | Os links de WhatsApp ficam, enquanto a página está aberta, **sem o texto da mensagem** no `href`. O `link_url` só recebe `https://wa.me/5527999259494` |
| Formulários automáticos (`form_start`, `form_submit`) | `form_destination` é o `action` do formulário: `https://wa.me/5527999259494` ou `/materiais/`, sem texto. Os campos não são enviados |
| Busca no site automática (`view_search_results`) | Não ocorre: a busca do site não usa a URL, e parâmetros de busca são retirados do endereço |

O pedido montado no formulário vai ao WhatsApp por navegação direta (`location.assign`), nunca por um link clicado. Por isso não passa por nenhum evento de clique.

## 7. Dimensões personalizadas (fase 3)

Parâmetros aprovados. Todos são valores fixos do HTML, conferidos contra as listas de `assets/site.js` (`pageCategories`, `ctaPlaces` e `ctaItems`). Valor fora da lista não é enviado.

| Parâmetro | Valores possíveis | Significado |
|---|---|---|
| `page_category` | `construcao_alvenaria` | Página de categoria onde ocorreu o clique ou o pedido. Ausente nas demais páginas |
| `cta_location` | `topo`, `produto`, `secao`, `barra_mobile`, `formulario` | Posição do botão: hero, cartão de produto ou subcategoria, bloco de orçamento direto, barra fixa do celular e formulário |
| `cta_item` | `cimento`, `areia`, `brita`, `blocos_tijolos`, `argamassas`, `outros_insumos`, `cimento_nassau`, `argamassa_aciii` | Item do cartão clicado. Só com `cta_location=produto` |

**Eventos que levam esses parâmetros:** `whatsapp_click` (os três), `quote_form_start` e `quote_request` (`page_category` e `cta_location=formulario`).

**Parâmetros já existentes, mantidos:** `lead_stage` (`click`, `interaction`, `intent`), `form_id`, `quote_category` (lista fechada por formulário, com `outro` para valores fora dela), `link_host`, `contact_type`, `content_type`, `item_id`, `page_path`, `referrer_host` e `interaction_source`.

`lead_stage=intent` significa que o WhatsApp foi aberto com o pedido. **Não** é venda nem pedido recebido.

## 8. Configurações no painel do GA4

Feitas por quem administra a propriedade, separadamente. Nada aqui foi alterado pelo PR.

1. **Dimensões personalizadas** (Administrador › Definições personalizadas › Criar dimensão, escopo **Evento**):
   - `page_category`;
   - `cta_location`;
   - `cta_item`.
2. **Medição otimizada** (Administrador › Fluxos de dados › Web):
   - **Pesquisa no site:** recomendo **desligar**. A busca do site é local e não usa a URL, então o recurso só poderia capturar texto de links montados por terceiros.
   - **Cliques de saída:** pode ficar ligado. Com a mudança, o `link_url` do WhatsApp chega sem mensagem. O evento próprio `whatsapp_click` continua sendo o indicador de intenção.
   - **Interações com formulários:** pode ficar ligado. Envia só o identificador e o destino do formulário.
3. **Ocultação de dados** (Fluxo de dados › Ocultar dados), como segunda barreira:
   - ativar **E-mail**;
   - em **Parâmetros de consulta**, listar `text`, `nome`, `name`, `email`, `e-mail`, `telefone`, `tel`, `phone`, `whatsapp`, `q`, `s`, `search`, `query`, `busca`.
4. **Google Ads** (quando houver): vincular a conta ao GA4 e manter a marcação automática ligada.
5. **Grupos de canais:** os valores de `utm_medium` da seção 2 já são reconhecidos pelos grupos padrão do GA4 (`cpc` e `paid` como pagos; `paid_social` como mídia social paga; `organic` como pesquisa orgânica). Nenhum grupo personalizado é necessário.

## 9. Testes

- `node scripts/test-orcamento.mjs`, sem navegador:
  - política (casos aceitos e recusados);
  - limpeza do endereço;
  - links de WhatsApp sem texto no `href`;
  - eventos sem texto digitado;
  - código e documento iguais.
- Auditoria no navegador com as requisições reais do GA4 interceptadas antes do envio: veja a seção 10.

## 10. Auditoria das requisições reais ao GA4

**Método:**
- Chrome sem interface, com o `gtag.js` verdadeiro carregado da rede.
- As páginas são servidas do build local como se fossem `https://narcisomaterial.com.br`, pelo protocolo de depuração do Chrome.
- Toda requisição ao Google (`google-analytics.com`, `googletagmanager.com/g/collect`, `google.com/g/collect`, `doubleclick`) e ao WhatsApp é **capturada e cancelada antes de sair da máquina**, e o resultado é decodificado.
- **Nenhum evento chegou à propriedade de produção.**

**Visita de teste:**
- Endereço com `utm_campaign=campanha_desconhecida`, `utm_term=Maria_Silva`, `utm_content=Lista_de_Maria` e `utm_id=5527999990000`.
- Também `nome`, `email`, `tel` e `q` com dados fictícios marcados ("sentinela"), além de `gclid` e `fbclid`.
- Referência `https://www.google.com/search?q=joana+sentinela+27999990000`.
- Na página foram digitados busca, nome, bairro e lista de materiais, e foram clicados botões de WhatsApp e enviados os formulários.

**Verificação:** cada requisição ao Google foi verificada contra os termos sentinela, como nome, telefone, e-mail, campanha desconhecida e `text=`.

| Item | Antes (build anterior do piloto) | Depois (este PR) |
|---|---|---|
| `dl` (`page_location`) | Levava `utm_term=Maria_Silva`, `utm_content=Lista_de_Maria` e a campanha desconhecida | Só `utm_source=google&utm_medium=organic` mais `gclid` e `fbclid` |
| `dr` (`page_referrer`) | Só a origem | Só a origem (`https://www.google.com/`) |
| `view_search_results` | Enviado com `search_term=joana sentinela`, lido do `?q=` do endereço | Não ocorre |
| Clique de saída automático (`click`) | `link_url` com `?text=` (a mensagem do WhatsApp) | Não ocorre para os links de WhatsApp. O `href` fica sem texto e a abertura é feita pelo site |
| `form_start` automático | `form_destination` sem texto | Igual: `https://wa.me/5527999259494` ou `/materiais/`, mais o identificador e a posição do primeiro campo |
| Eventos do site | Sem texto digitado | Iguais, com `page_category`, `cta_location` e `cta_item` nos valores das listas |
| Termos sentinela nas requisições ao Google | **Encontrados** | **Nenhum**, na categoria e na home |

**O WhatsApp continua recebendo a mensagem completa:**
- Abrir na mesma aba, em nova aba, com Ctrl+clique e com o botão do meio do mouse leva ao mesmo endereço `wa.me/...?text=...` do build anterior.
- A navegação foi capturada e cancelada no teste.

**Reprodução:** o roteiro de auditoria fica fora do repositório, porque depende do Chrome local. Para refazer:
- abrir a página com o endereço de teste acima, com as requisições ao Google bloqueadas na aba Rede do DevTools;
- conferir no painel as requisições `collect` bloqueadas.

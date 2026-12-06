# Fases 0 e 1: proteção e correções técnicas

Base: commit `ca05a2f` (igual à `main` e à produção em 04/12/2026). Esta pasta não é publicada.

## Comandos

```
node scripts/build-blog.mjs            # gera dist/ e valida todas as páginas
node scripts/test-guia-obra.mjs        # calculadoras e artigos publicados
node scripts/test-orcamento.mjs        # formulários, privacidade e eventos
node scripts/test-seo-regression.mjs   # compara dist/ com tests/seo-baseline.json
node scripts/servir.mjs                # abre o site em http://127.0.0.1:8080/
```

Não há dependências para instalar. Requer Node 18 ou mais novo (testado no Node 26).

## Proteção de SEO

- `tests/seo-baseline.json` guarda, por página: título, descrição, robots, canonical, H1, subtítulos, Open Graph, JSON-LD, texto principal, links internos e links de WhatsApp.
- Uma mudança intencional entra em `approvedChanges`, com página, campo, valor esperado e motivo. Depois de aprovada e publicada, a referência pode ser refeita com `node scripts/seo-baseline.mjs dist --update --source-commit=<commit>`.
- A comparação com a referência **não** roda na Netlify. Motivo: uma edição legítima de texto feita direto na `main` travaria a publicação. Rode antes de cada merge.
- `validateSite` (`scripts/lib/site-audit.mjs`) **roda** no fim do build e interrompe a publicação só em defeitos reais. Cobre artigos futuros sem lista fixa. O comando da Netlify não mudou.

## Formulários de orçamento

- Os quatro usam a mesma implementação em `assets/site.js`. As mensagens são as mesmas de antes.
- Só um campo de texto livre tem `name` (`text`): a lista de materiais, ou "Cor, superfície e observações" em Tintas. O `action` aponta para o WhatsApp da loja. Se o JavaScript falhar, o WhatsApp abre só com esse campo, que pode estar vazio em Tintas, sem nome, categoria ou medidas. Nenhum dado vai para a URL do site.
- O texto do pedido vai na URL do `wa.me`. É assim que o WhatsApp recebe mensagens prontas, e já era assim.

## Eventos do GA4

| Evento | `lead_stage` | Significado |
|---|---|---|
| `whatsapp_click` | `click` | Clicou em um link de WhatsApp |
| `quote_form_start` (novo) | `interaction` | Começou a preencher um formulário |
| `quote_request` | `intent` | Montou o pedido e o site pediu ao navegador para abrir o WhatsApp (o envio da mensagem não é observado) |
| `contact_click`, `click_directions` | sem etapa | Telefone/e-mail e rotas |

- **Conversão confirmada não é medida pelo site.** Só a loja sabe se a mensagem chegou e virou venda.
- `quote_request` passa a incluir Tintas e Vale Encantado, que antes não eram medidos. A contagem deve subir sem que haja mais pedidos: anote a data da publicação nos relatórios.
- O GA4 só carrega em `narcisomaterial.com.br`. Testes locais e prévias não enviam nada.
- São enviados apenas caminhos do site e o domínio de quem indicou a visita, sem caminho. Só passam os 6 parâmetros `utm_` padrão (`source`, `medium`, `campaign`, `content`, `term`, `id`) em formato de código: letras, números e `- _ . |`, sem espaços e com menos de 8 dígitos no total (barra telefones mesmo com hífen). `utm_id` aceita também IDs numéricos de 15 a 20 dígitos. IDs de clique (`gclid`, `fbclid` etc.) só passam se tiverem 16 ou mais caracteres e alguma letra. Risco residual: um nome escrito em formato de código (`maria-silva`) não é distinguível de um nome de campanha; **não coloque dados de clientes em links de campanha**. **Nas próximas campanhas, use hífen no lugar de espaço** (`black-friday`, não `black friday`); valores com espaço não são enviados.
- A medição otimizada é configurada no painel do GA4 e não foi verificada. Se estiver ativa, pode registrar cliques de saída com o endereço completo do link e eventos próprios de formulário. Não some esses eventos aos da tabela.

## Imagens

- O PNG de 2,6 MB continua no endereço antigo, para não quebrar links externos. As páginas usam a versão WebP (227 KB) ou variantes do Image CDN da Netlify.
- Os demais WebP não foram recomprimidos: o ganho medido foi de 4 a 6%, com perda de qualidade.
- Capas e imagens dos artigos em WebP, PNG ou JPEG recebem dimensões reais e, acima de 60 KB, variantes menores. GIF, AVIF e SVG no corpo do texto saem como antes, sem dimensões. Se o CDN falhar, o original é carregado; essa troca depende de JavaScript.
- O JSON-LD de `/blog/` passa a listar também os artigos do CMS: antes o gerador não encontrava a lista e só os 4 artigos estáticos apareciam.
- O build acrescenta `?v=` ao CSS e ao JS, para o navegador não misturar versões.

## Redirecionamentos

`http://www` faz dois saltos: primeiro para HTTPS, depois para o domínio sem `www`. O primeiro é feito pela Netlify antes das regras do projeto, então não há correção segura no repositório. Os demais casos fazem um salto. Nada foi alterado.

## Página 404

`404.html` na raiz é servida pela Netlify com status 404. Tem `noindex` e fica fora do sitemap. O status foi conferido no servidor local; falta conferir em uma prévia da Netlify.

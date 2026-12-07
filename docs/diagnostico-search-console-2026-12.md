# Diagnóstico inicial do Search Console (somente leitura)

**Data:** 07/12/2026. **Escopo:** diagnóstico, sem nenhuma correção. Nada foi alterado no site, nas URLs ou na Netlify. Serve de base para uma etapa futura de SEO técnico, separada do PR #14.

**Origem dos achados:** auditoria administrativa do Search Console (07/12/2026, 12h32).
- 20 URLs indexadas e 17 não indexadas:
  - 13 com erro de redirecionamento, detectados a partir de 10/11/2026;
  - 2 com redirecionamento;
  - 2 detectadas e ainda não indexadas.
- Sitemap processado, com 33 URLs.
- Homepage indexada, com solicitação de indexação feita.
- Registros de 404 em `/assets/og-image.jpg`, `/favicon.ico` e arquivos `apple-app-site-association`.

**Método da verificação:**
- Requisições `GET` ao site público, seguindo cada redirecionamento manualmente até 10 saltos.
- Para cada URL: status HTTP, cadeia, loop, `canonical`, `meta robots` e o destino final.
- O código está no histórico desta etapa (script de leitura, fora do repositório).

## 1. Situação atual, conferida em 07/12/2026

| Verificação | Resultado |
|---|---|
| 33 URLs do sitemap | Todas com **200 direto**, `canonical` igual à própria URL e `index,follow`. Nenhuma URL do sitemap redireciona |
| Variante sem barra final das 32 URLs internas | **Um único 301** para a URL com barra, que responde 200. Sem cadeia e sem loop |
| `http://` → `https://` (domínio principal) | Um 301 |
| `https://www.` → domínio principal | Um 301 |
| `http://www.` → domínio principal | **Dois saltos**: `http://www` → `https://www` → domínio principal. A Netlify força o HTTPS antes da regra do `netlify.toml`. Não é erro: o Google segue até 10 saltos |
| `narcisomaterial.netlify.app` (http e https) | 301 para o domínio principal. Pelo `http`, também em dois saltos |
| Maiúsculas (`/MATERIAIS/`) e barra dupla (`/materiais//`) | Um 301 para a forma correta |
| `/index.html` e `/<pasta>/index.html` | **200 sem redirecionamento**: conteúdo duplicado acessível. O `canonical` aponta para a URL com barra, o que resolve para o Google |
| Loops | **Nenhum** em todas as variantes testadas |
| Links internos das 33 páginas | Os links para páginas do site (sem contar arquivos e imagens) apontam para a URL final, sem redirecionamento nem erro.<br>Os endereços de imagem otimizada (`/.netlify/images?...`) dependem dos parâmetros e não foram testados aqui |

## 2. Erros históricos × problemas atuais

| Achado do Search Console | Situação hoje | Classificação |
|---|---|---|
| 13 erros de redirecionamento, desde 10/11/2026 | As 13 URLs, todas sem barra final, fazem hoje um único 301 para a URL com barra, que responde 200, com `canonical` própria e presença no sitemap. Sem loop ou conflito (seção 5) | **Possivelmente histórico (classe 2).** Usar "Validar correção". Nenhum redirecionamento novo |
| 2 páginas com redirecionamento (exemplos sem barra final) | Cada uma faz um único 301 para a URL final | **Esperado.** Não é erro. O Google indexa a URL final |
| `/materiais/` e `/material-de-construcao-perto-de-mim/` detectadas e não indexadas | Ambas com 200, `canonical` própria, `index,follow` e presentes no sitemap | **Não é problema técnico.** Estão aguardando o rastreamento. Podem ter indexação solicitada |
| 404 em `/assets/og-image.jpg` | Continua 404. Nenhuma página cita mais o arquivo: a imagem de compartilhamento padrão é `og-narciso.jpg`, e a referência antiga saiu em 07/11/2026 (`4201d99`) | **Histórico.** Sem efeito para usuários |
| 404 em `/favicon.ico` | Continua 404. As páginas declaram `/assets/logo.webp` como ícone, mas navegadores e robôs pedem `/favicon.ico` por padrão | **Atual, baixo impacto.** Correção futura: publicar um `favicon.ico` |
| 404 em `apple-app-site-association`, na raiz e em `/.well-known/` | Continua 404 | **Esperado.** O arquivo só existe para quem tem app iOS. Pedidos automáticos da Apple, sem efeito em SEO |

## 3. Para a correção futura (não feita)

1. **13 URLs com erro de redirecionamento:** testadas uma a uma (seção 5). Usar "Validar correção" no relatório.
   - **Não criar redirecionamentos genéricos para a homepage.**
2. Publicar um `favicon.ico`, sem mudar o logotipo, gerado a partir do ícone atual.
3. Opcional: `http://www` direto para o domínio principal num único salto. Depende da configuração de domínio da Netlify, que não foi alterada.
4. Opcional: redirecionar `/index.html` e `/<pasta>/index.html` para a URL com barra. Hoje o `canonical` já resolve.
5. Solicitar a indexação de `/materiais/` e `/material-de-construcao-perto-de-mim/` depois de qualquer mudança relevante nelas.

## 4. Páginas com indexação pendente (07/12/2026, somente leitura)

**Contexto:** as duas passaram no teste ao vivo do Search Console em 07/12/2026.
- O teste ao vivo só prova que o Google **consegue** buscar e renderizar a página agora. **Não prova indexação.**
- A divergência entre a inspeção individual de `/materiais/` e o relatório geral é esperada: o relatório de páginas foi atualizado em 03/12 e é agregado com atraso, e a inspeção mostra o estado mais recente que o Google tem da URL.
- O que vale como prova de indexação é a inspeção da URL dizendo "A URL está no Google". Uma data de rastreamento posterior a 03/12 é o sinal a acompanhar.

| Verificação | `/materiais/` | `/material-de-construcao-perto-de-mim/` |
|---|---|---|
| Status HTTP | 200 direto | 200 direto |
| `X-Robots-Tag` | ausente | ausente |
| `meta robots` | `index,follow,max-image-preview:large` | `index,follow,max-image-preview:large` |
| `canonical` | a própria URL | a própria URL |
| `robots.txt` | permite tudo (`Allow: /`) | permite tudo |
| Sitemap | presente, `lastmod` 2026-11-13 | presente, `lastmod` 2026-11-13 |
| Variantes (`http`, sem barra, `www`) | um 301 para a URL final | um 301 para a URL final |
| Conteúdo indexável (texto visível, sem cabeçalho, menu e rodapé) | 465 palavras, 4 seções (`h2`), dados estruturados | 1.296 palavras, 9 seções (`h2`), dados estruturados |
| Links internos recebidos (páginas do sitemap) | **32 de 32**, sendo 22 no conteúdo principal | **3 de 32**: home e guia de cimento no conteúdo, página do Vale Encantado fora do conteúdo |
| Semelhança de texto com a home (trechos de 5 palavras) | 1,1% | 2,3% |

**Diagnóstico:**
- **Nenhum bloqueio técnico** nas duas: nada impede rastreamento, renderização ou indexação.
- **`/materiais/`:** página-índice de categorias, muito bem linkada.
  - O texto próprio é curto, e a descrição repete a da home ("Loja completa no Vale Encantado...").
  - Páginas-índice com pouco conteúdo exclusivo costumam ficar como "detectada" ou "rastreada, não indexada" por decisão de prioridade do Google, não por erro.
- **`/material-de-construcao-perto-de-mim/`:** conteúdo extenso e próprio, mas com pouquíssimos links internos.
  - A intenção é local, a mesma da home ("Material de construção em Vila Velha") e de `/material-construcao-vale-encantado/`.
  - Não há conteúdo duplicado (semelhança de texto baixa), mas três páginas disputam a mesma intenção. O Google pode escolher indexar só uma delas.
- **Possível duplicidade de intenção:** existe na busca local. Não existe no texto.

**Recomendações (para a etapa de SEO técnico, não feitas agora):**
1. Aguardar o próximo rastreamento e acompanhar pela inspeção da URL, sem novas mudanças nas páginas.
2. **`/material-de-construcao-perto-de-mim/`:** acrescentar links contextuais a partir das categorias e dos guias relacionados (rota, bairros atendidos).
   - Diferenciar a intenção da home: como chegar, bairros próximos, horário de retirada, se a empresa confirmar.
   - Decidir, com os dados de desempenho do Search Console, se esta página e a do Vale Encantado devem continuar separadas.
3. **`/materiais/`:** um parágrafo próprio por categoria e uma descrição diferente da home, na etapa visual das categorias.
4. Pedir indexação de novo só depois de uma mudança relevante.

## 5. As 13 URLs com erro de redirecionamento (07/12/2026)

**Origem:** lista exportada do relatório "Erro de redirecionamento" do Search Console, enviada pelo dono em 07/12/2026.
- A primeira detecção, **10/11/2026**, e o estado da validação, **"Não foi iniciado"**, valem para o problema como um todo, não para cada URL. Nenhuma data por URL foi suposta.
- Todas as 13 URLs estão **sem a barra final**.

**Método:**
- Requisições `GET` à produção, uma por vez, seguindo cada redirecionamento manualmente até 10 saltos.
- Repetido com o agente do Googlebot (cadeia idêntica à do navegador) e pelo `http://`.
- Na URL final: `canonical`, `meta robots`, `X-Robots-Tag` e presença no sitemap.

| # | URL original | Status inicial | Cadeia | Saltos | URL final | Status final | `canonical` | Final no sitemap | Loop | Conflito | Diagnóstico | Classe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `/ofertas/black-friday-2026` | 301 | `/ofertas/black-friday-2026` → `/ofertas/black-friday-2026/` | 1 | `/ofertas/black-friday-2026/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 2 | `/blog/manta-liquida-ou-asfaltica` | 301 | `/blog/manta-liquida-ou-asfaltica` → `/blog/manta-liquida-ou-asfaltica/` | 1 | `/blog/manta-liquida-ou-asfaltica/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 3 | `/blog` | 301 | `/blog` → `/blog/` | 1 | `/blog/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 4 | `/blog/como-planejar-reforma-2027` | 301 | `/blog/como-planejar-reforma-2027` → `/blog/como-planejar-reforma-2027/` | 1 | `/blog/como-planejar-reforma-2027/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 5 | `/blog/infiltracao-na-parede` | 301 | `/blog/infiltracao-na-parede` → `/blog/infiltracao-na-parede/` | 1 | `/blog/infiltracao-na-parede/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 6 | `/blog/reforma-com-10-mil-reais` | 301 | `/blog/reforma-com-10-mil-reais` → `/blog/reforma-com-10-mil-reais/` | 1 | `/blog/reforma-com-10-mil-reais/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 7 | `/blog/churrasqueira-pre-moldada-ou-tijolos` | 301 | `/blog/churrasqueira-pre-moldada-ou-tijolos` → `/blog/churrasqueira-pre-moldada-ou-tijolos/` | 1 | `/blog/churrasqueira-pre-moldada-ou-tijolos/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 8 | `/blog/proteger-casa-chuvas-verao-vila-velha` | 301 | `/blog/proteger-casa-chuvas-verao-vila-velha` → `/blog/proteger-casa-chuvas-verao-vila-velha/` | 1 | `/blog/proteger-casa-chuvas-verao-vila-velha/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 9 | `/blog/area-gourmet-simples-e-barata` | 301 | `/blog/area-gourmet-simples-e-barata` → `/blog/area-gourmet-simples-e-barata/` | 1 | `/blog/area-gourmet-simples-e-barata/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 10 | `/blog/reforma-casa-brasil-vila-velha` | 301 | `/blog/reforma-casa-brasil-vila-velha` → `/blog/reforma-casa-brasil-vila-velha/` | 1 | `/blog/reforma-casa-brasil-vila-velha/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 11 | `/material-de-construcao-perto-de-mim` | 301 | `/material-de-construcao-perto-de-mim` → `/material-de-construcao-perto-de-mim/` | 1 | `/material-de-construcao-perto-de-mim/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 12 | `/blog/vale-encantado-mercado-imobiliario-obras-vila-velha` | 301 | `/blog/vale-encantado-mercado-imobiliario-obras-vila-velha` → `/blog/vale-encantado-mercado-imobiliario-obras-vila-velha/` | 1 | `/blog/vale-encantado-mercado-imobiliario-obras-vila-velha/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |
| 13 | `/materiais/tintas` | 301 | `/materiais/tintas` → `/materiais/tintas/` | 1 | `/materiais/tintas/` | 200 | igual à URL final | sim | não | não | Correto hoje | 2 |

**Em todas as 13:**
- `meta robots` `index,follow,max-image-preview:large`, sem `X-Robots-Tag`.
- O Googlebot recebe a mesma cadeia que um navegador.
- Pelo `http://`, são 2 saltos até o 200: primeiro o HTTPS, depois a barra. Isso é aceitável, porque o Google segue até 10.
- **Nenhum redirecionamento conflitante:** um único destino por URL, sem regra que leve a outro lugar.

**Classes:** 1 = erro atual confirmado; 2 = redirecionamento correto atualmente, possivelmente erro histórico; 3 = redirecionamento esperado; 4 = inconclusivo.
- **Resultado: as 13 são classe 2.** Não há erro atual. Todas fazem um único 301 para uma página válida, com status 200, `canonical` correta e presença no sitemap.

**Por que provavelmente é histórico:**
- As regras de domínio do `netlify.toml` foram criadas e alteradas em 08/11/2026 (`3e1035d` e `c2ec889`), dois dias antes da primeira detecção.
- Hoje a cadeia está limpa.
- Nenhuma das 13 formas sem barra aparece nos links do site nem nos sitemaps, nem hoje nem no histórico do repositório. O Google provavelmente as descobriu por normalização própria ou por links externos.
- **Limite:** não há como reproduzir o estado da Netlify em 10/11. A causa exata daquela data não é comprovável.

**Recomendação:**
1. **Não criar redirecionamentos novos.** O 301 da barra final é o comportamento correto, e as URLs finais já são as do sitemap.
2. No Search Console, abrir o problema "Erro de redirecionamento" e usar **"Validar correção"**. A validação roda nos dias seguintes. Se alguma URL falhar de novo, registrar a data e repetir este teste nela.
3. Nenhuma mudança na Netlify, no DNS ou nas páginas.


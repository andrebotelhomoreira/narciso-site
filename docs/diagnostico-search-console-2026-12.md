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
| 13 erros de redirecionamento, desde 10/11/2026 | Nenhum loop, cadeia longa ou destino inválido nas URLs do sitemap e nas variantes sem barra.<br>As regras de domínio do `netlify.toml` foram alteradas em 08/11/2026 (`3e1035d` e `c2ec889`), dois dias antes da primeira detecção.<br>A configuração de domínio da Netlify não pôde ser conferida em modo de leitura | **Provavelmente histórico.** Só se confirma com a lista exata das 13 URLs. As URLs de ofertas e artigos fora do sitemap não foram testadas, porque não estão na lista recebida |
| 2 páginas com redirecionamento (exemplos sem barra final) | Cada uma faz um único 301 para a URL final | **Esperado.** Não é erro. O Google indexa a URL final |
| `/materiais/` e `/material-de-construcao-perto-de-mim/` detectadas e não indexadas | Ambas com 200, `canonical` própria, `index,follow` e presentes no sitemap | **Não é problema técnico.** Estão aguardando o rastreamento. Podem ter indexação solicitada |
| 404 em `/assets/og-image.jpg` | Continua 404. Nenhuma página cita mais o arquivo: a imagem de compartilhamento padrão é `og-narciso.jpg`, e a referência antiga saiu em 07/11/2026 (`4201d99`) | **Histórico.** Sem efeito para usuários |
| 404 em `/favicon.ico` | Continua 404. As páginas declaram `/assets/logo.webp` como ícone, mas navegadores e robôs pedem `/favicon.ico` por padrão | **Atual, baixo impacto.** Correção futura: publicar um `favicon.ico` |
| 404 em `apple-app-site-association`, na raiz e em `/.well-known/` | Continua 404 | **Esperado.** O arquivo só existe para quem tem app iOS. Pedidos automáticos da Apple, sem efeito em SEO |

## 3. Para a correção futura (não feita)

1. **Pedir ao Search Console a lista exata das 13 URLs** com erro de redirecionamento e testar cada uma.
   - Se todas responderem como acima, usar "Validar correção" no relatório.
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

## 5. As 13 URLs com erro de redirecionamento

**Pendente de dados:** o CSV com as 13 URLs citado no relatório de 07/12/2026 não chegou junto com a mensagem. Nenhuma URL foi suposta.
- A análise individual será feita assim que a lista chegar: status, cadeia, saltos, destino, `canonical`, sitemap, loops, conflitos, diagnóstico e recomendação.
- As conclusões da seção 1 continuam valendo para as URLs do sitemap e suas variantes.

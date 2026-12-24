# Home V2: auditoria, implementação e testes

Branch `redesign-home-v2`, criada da `main` em `0731222` (22/12/2026). Nada foi publicado, enviado ao GitHub ou commitado.

## Como ver

```
node scripts/build-blog.mjs
node scripts/servir.mjs 8094
```

Abra http://127.0.0.1:8094/. Feche o servidor antes de gerar o build de novo: no Windows ele prende a pasta `dist`.

Capturas em `docs/home-v2/`: `antes-depois-*` (primeira tela) e `completa-*` (página inteira).

## 1. Auditoria da produção

| Área | Achado | Situação |
|---|---|---|
| Comercial | A oferta de cimento a R$ 29,90, válida até 24/12, não aparece na home | Corrigido |
| Desempenho | CLS de 0,229 no desktop em uma medição (limite: 0,1). O salto é na foto principal | Corrigido: 0,001 |
| Visual | Fotos com slogan, logo e ícone de "arraste" embutidos | Corrigido com recortes |
| Visual | Acentos do H1 em caixa alta encostam na linha vizinha | Corrigido |
| Mobile | Logo colado na borda do cabeçalho | Corrigido |
| Mobile | Página com 14.826 px a 390 px de largura | 12.855 px. Ainda longa: os textos de SEO foram mantidos |
| Robustez | Seções ficam invisíveis até o JavaScript revelá-las | Corrigido |
| Acessibilidade | Um contraste de 1,96:1 e nomes de link diferentes do texto visível | Corrigido |
| Manutenção | `test-orcamento` falha no Windows por fim de linha CRLF | Corrigido com `.gitattributes` |
| Manutenção | `test-seo-regression` acusa 18 diferenças na própria `main`, das publicações de 08 e 16/12 | Pendente: atualizar a baseline |
| Manutenção | Páginas internas dependem de `site.css` (45 KB) e de CSS próprios | Pendente: migração |
| Segurança | Sem segredos no conteúdo revisado. HSTS, nosniff e X-Frame-Options ativos. Falta Content-Security-Policy | Recomendação |
| SEO, AEO, GEO | Título, descrição, canonical, JSON-LD e sitemap corretos. A `HardwareStore` não tem horário | Depende de confirmação da loja |
| Imagens | `narciso-cimento-nassau.png` tem 2,6 MB | Recomendação: conferir uso e remover |

## 2. Referências

- **Hilti e Telhanorte:** busca e navegação sempre à mão, oferta visível cedo.
- **Dinesen e Portobello:** um assunto dominante na abertura e pouco texto.
- **Screwfix** recusou o acesso automatizado e **Selco** falhou na conexão. Nenhum bloqueio foi contornado.

## 3. O que mudou

- **Direção "Espera de alvenaria":** detalhes em `DESIGN.md`.
- **Lista de materiais por toque:** dez botões montam a lista no formulário.
- **Oferta com prazo:** some sozinha depois de 24/12/2026.
- **WhatsApp direto** na abertura e na barra inferior do celular.
- **Orçamento** logo depois das categorias.
- **Cabeçalho:** fixo a partir de tablet.
- **CSS da home:** só `home.css` (cerca de 20 KB). Antes eram `site.css` e `home.css` (cerca de 70 KB).

Preservados: URLs, metadados, JSON-LD, H1, títulos, links, eventos do GA4 e `site.js`.

## 4. Testes

| Teste | Resultado |
|---|---|
| Build, Guia da Obra, busca, preservação da home, orçamento | Aprovados |
| `test-seo-regression` | 18 diferenças, idênticas às da `main`, nenhuma na home. As quatro aprovações da home foram atualizadas na baseline |
| Site gerado comparado ao da `main` | Só mudam a home, `home.css`, `home.js` e as fotos novas |
| Navegador | 41 de 41: 8 larguras (320 a 1920 px) em 2 temas, axe, menu, busca, formulário, oferta vigente e vencida, sem JavaScript, 40 links e âncoras |
| Lighthouse desktop | 100 em desempenho, acessibilidade, boas práticas e SEO (produção: 77 em desempenho) |

Celular, três medições alternadas (Lighthouse, mediana):

| | Produção | V2 local |
|---|---|---|
| Nota de desempenho | 85 | 94 |
| Primeira pintura (FCP) | 1,77 s | 1,55 s |
| Maior elemento (LCP) | **1,77 s** | 2,01 s |
| CLS | 0 | 0 |

O LCP do celular ficou cerca de 0,25 s maior, porque a foto agora aparece na primeira tela. Segue abaixo do limite de 2,5 s. A V2 foi medida em servidor local que redimensiona as fotos como a Netlify; confirme em um Deploy Preview.

## 5. Codex

Relatório completo em `docs/home-v2/codex.md`.

## 6. Pendências

1. **Aprovação visual** desta direção. Ela substitui a Proposta A, aprovada em 07/12 e nunca publicada.
2. **Fotos reais da loja:** fachada, balcão, estoque e equipe. Só as churrasqueiras parecem fotos feitas na loja; as demais são artes de divulgação.
3. **Dados a confirmar:** horário, bairros com entrega sem frete, formas de pagamento e marcas.
4. **Páginas internas:** continuam com o visual anterior, então há diferença ao sair da home.
5. **Baseline de SEO:** aprovar as mudanças de 08 e 16/12.
6. **Pages CMS:** segue compatível. A oferta da home é editada no HTML; um campo no CMS evitaria isso.

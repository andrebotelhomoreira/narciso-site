# Revisões independentes do Codex (22/12/2026, somente leitura)

Esforço `xhigh`. A primeira usou o modelo `gpt-6-luna`, conferido no registro local.

## Revisão 1: código

Observação: o Codex disse que a rota da oferta faltava no `dist`. Ela existia; a diferença é que a baseline não a conhece.

### APROVADO

#### Achados por severidade

Nenhum defeito confirmado no código revisado.

**Regressões:** a comparação com `origin/main` não encontrou destinos internos, links de WhatsApp ou pares `data-track` removidos. O verificador de preservação da home passou: manteve os metadados, o JSON-LD, o H1, os títulos, os links e as âncoras.

**As 18 diferenças do SEO regression não são desta branch.** Elas não incluem a home; recaem em blog, calculadoras, páginas locais, ofertas e sitemap. Os arquivos-fonte dessas páginas não têm alterações de conteúdo contra `origin/main`. A rota da oferta existe no repositório, mas falta no `dist` consultado, que está desatualizado.

A busca, o menu, o formulário do WhatsApp, os botões `data-item` e as duas ofertas datadas têm tratamento correspondente no HTML e no JavaScript. Os recursos usados pela nova home também são copiados pelo build estático; `.pages.yml` e `scripts/build-blog.mjs` não têm mudanças efetivas de conteúdo.

**Ressalva de validação:** não consegui abrir a prévia no navegador desta sessão. Avaliei responsividade, foco, temas, contraste e modo sem JavaScript pelo código, sem inspeção visual interativa. Consultei `dist` sem reconstruí-lo; não alterei arquivos nem processos.

## Revisão 2: visual, com capturas

Tratamento: a âncora de contato foi corrigida e testada em 390 e 1440 px. As larguras desiguais são a composição escolhida. O carrossel mantém a ponta do próximo item visível. Estas correções não passaram por uma terceira revisão.

#### Veredito

A hierarquia está clara nos dois tamanhos: chamada e orçamento aparecem cedo, as fotos sustentam as categorias e o azul e laranja mantêm bom contraste. O recorte em “dentes” da foto parece intencional e não corta o assunto principal. Não encontrei falha visual grave.

##### Média

- **O título de Contato pode ficar parcialmente sob o cabeçalho ao navegar até `#contato` no celular.** O espaço reservado para rolagem é 96 px, mas o cabeçalho móvel tem duas faixas; a seção de contato zera o preenchimento superior. Isso afeta o link “Ver localização e formas de contato” e o destino da navegação. Referências: [home.css:15](assets/home.css), [home.css:239](assets/home.css), [home.css:274](assets/home.css), [index.html:158](index.html), [index.html:166](index.html).

##### Baixa

- **As larguras das categorias ficam desiguais no celular.** Os cartões de 9 colunas ficam mais estreitos que os de 11; nos prints de 390 px, nomes e links longos quebram em mais linhas, sobretudo em Revestimentos e Hidráulica. A composição de alvenaria funciona, mas esses cartões perdem um pouco de legibilidade e equilíbrio. Referências: [home.css:114](assets/home.css), [home.css:125](assets/home.css), [home.css:126](assets/home.css).

- **Etapas da obra aparece como carrossel sem instrução explícita de gesto.** O cartão seguinte fica parcialmente visível, o que dá uma pista de rolagem horizontal; ainda assim, a captura mostra conteúdo cortado sem texto ou controle que explique a interação. Referência: [home.css:173](assets/home.css).

Reli `home.js`: a oferta é ocultada pela data, os atalhos da lista atualizam o campo e a barra móvel observa as chamadas do hero e do contato, além do orçamento. Não encontrei divergência visual relevante nesses comportamentos. O cabeçalho parece contido na captura de 390 px; não há captura de 320 px para confirmar essa largura específica.

Inspeção somente leitura; não alterei arquivos nem rodei testes.
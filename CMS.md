# Pages CMS — Narciso Material de Construção

## Acesso ao painel

1. Abra https://app.pagescms.org.
2. Entre usando o GitHub que possui acesso ao repositório **andrebotelhomoreira/narciso-site**.
3. Autorize/instale o aplicativo do Pages CMS e libere **somente esse repositório**, quando a opção estiver disponível.
4. Selecione a branch **main** e a coleção **Artigos novos do blog**.
5. Abra o rascunho de exemplo ou crie um novo artigo.

**O Pages CMS é externo ao site da Narciso.** Não há senha nova armazenada no repositório ou área /admin no site público.

## Como criar e publicar um artigo

- **Título visível:** H1 da página.
- **Slug:** somente letras minúsculas sem acentos, números e hífens (ex.: `como-escolher-tinta-em-vila-velha`). Define `/blog/slug/`. Não mude o slug de artigos publicados sem planejar 301.
- **Publicar no site:** deixe desmarcado enquanto estiver escrevendo. Só `published = true` gera uma página.
- **Data:** informe uma data válida AAAA-MM-DD.
- **Meta title:** título da aba e do Google. Recomendado até 60–65 caracteres.
- **Meta description:** resumo descritivo para mecanismos de busca (aprox. 140–160 caracteres).
- **Resumo:** aparece no cartão do blog.
- **Categoria editorial:** organização do conteúdo.
- **Capa:** escolha imagem real e apropriada, em WebP, PNG ou JPEG, com texto alternativo descritivo. O gerador lê as dimensões reais e serve versões menores de arquivos pesados pelo Image CDN da Netlify. Mesmo assim, prefira arquivos de até 300 KB.
- **Legenda da capa:** texto visível sob a foto. Vazia, repete a descrição. Imagem gerada por IA precisa dizer isso na legenda e nunca representa a loja, a equipe ou uma obra real.
- **Imagem para redes sociais:** opcional, JPG de 1200 × 630. Alguns aplicativos não mostram WebP na prévia do link.
- **Tabelas:** use Markdown (`| Coluna | Coluna |`, uma linha `| --- | --- |` e as linhas de dados). Um parágrafo `Tabela: ...` logo acima vira a legenda. Edite esses artigos no modo código do painel, para não perder a tabela. Linha com número de colunas diferente do cabeçalho interrompe o build.
- **Conteúdo:** editor visual/Markdown, com títulos H2/H3, listas, negrito, links e imagens. Um H1 já é gerado automaticamente; não coloque outro no corpo.

Ao salvar, o Pages CMS grava JSON no GitHub. O Netlify executa `node scripts/build-blog.mjs`, publica a página estática e atualiza automaticamente a listagem `/blog/` e `/sitemap.xml`. O deploy precisa terminar com estado **ready**.

### Cuidados de SEO

Não inventar preços, estoque, frete, horários, avaliações, áreas atendidas ou benefícios. A sede da loja fica na **Rua Barra Nova, 195, Vale Encantado, Vila Velha/ES**. Para consultas, usar o WhatsApp oficial **(27) 99925-9494**. Usar fontes externas verificáveis para notícias ou dados imobiliários; citar no texto.

## Campanhas e ofertas

A coleção **Campanhas e ofertas** (`content/campanhas/*.json`) é a única fonte de preço, prazo, condições e status. As páginas não têm preço de promoção escrito à mão.

- **Mudar preço, prazo ou status:** edite a campanha, preencha **Data da última mudança** e salve. O build atualiza a home, `/ofertas/`, a página da promoção, os artigos que a citam e os dados estruturados.
- **O estoque acabou antes do prazo:** mude o status para **Encerrada**.
- **Fim do prazo:** à meia-noite (Brasília) o navegador troca o texto da oferta pelo histórico, mesmo sem novo deploy e com a página já aberta. O próximo deploy grava essa versão no HTML. Buscadores e assistentes que não executam JavaScript dependem desse deploy. O agendamento `.github/workflows/campanhas.yml` pede o deploy sozinho à meia-noite da virada (e confere de novo às 00h20 e 06h37), mas só depois que o responsável criar um Build hook na Netlify e salvar o endereço no segredo `NETLIFY_BUILD_HOOK` do GitHub. Sem isso, faça um deploy manual no dia seguinte ao fim.
- **Campanha nova sem página própria:** deixe o campo **Página da campanha** vazio. Ela aparece sozinha em `/ofertas/` e, se marcada, na home. Ela só entra no site no primeiro deploy feito a partir da data de início.
- **Campanha com página própria:** a página só pode ser publicada a partir da data de início; antes disso o deploy é recusado, para não anunciar cedo demais. Ela precisa ser criada no código, com os dois textos entre marcadores:

```html
<!--campanha:cimento-fim-de-ano-2026-->Cimento por R$ {{preco}} até {{ate}}<!--encerrada-->Promoção encerrada em {{ate}}<!--/campanha-->
```

Campos disponíveis: `nome`, `produto`, `preco`, `pagamento`, `condicoes`, `pagina`, `ate`, `ate_curto`, `ate_extenso`, `estoque`. Preço vazio, data inexistente, página que não existe ou preço de campanha digitado fora dos marcadores (inclusive em artigo do CMS) interrompem o deploy, e a versão anterior continua no ar. A única forma aceita à mão é uma frase só com o preço no passado e a data do fim da campanha, como "O cimento custou R$ 29,90 até 24/12/2026."; também valem "esteve por" e "foi anunciado por". Não use **Rascunho** em campanha que já está em uma página: use **Encerrada**. Teste: `node scripts/test-campanhas.mjs`.

## Escopo desta primeira integração

- ✅ Criar e publicar **novos artigos** a partir do painel.
- ✅ Imagens de capa e inseridas no texto.
- ✅ SEO automático: title, description, canonical, Open Graph, BlogPosting, BreadcrumbList e sitemap.
- ✅ Link para artigos na página índice do blog.
- ✅ Rascunhos invisíveis ao público (o build não copia a pasta `content/`).
- ✅ Preservar artigos existentes e todas as URLs já indexadas.
- ⏳ Artigos antigos, páginas de categoria e homepage continuam sendo editados no código por enquanto. Cabeçalho e rodapé ficam uma vez só, em `partes/`. Migrá-los requer adaptar conteúdos sem perder estrutura e tráfego orgânico.
- ⏳ Conectar o aplicativo Pages CMS à conta GitHub exige autorização do titular. O repositório não pode fazê-la automaticamente.

## Arquivos

- `.pages.yml`: esquema dos campos.
- `content/artigos/*.json`: fonte editorial (incluindo rascunhos).
- `content/campanhas/*.json`: fonte das ofertas; `scripts/lib/campanhas.mjs` aplica nas páginas.
- `assets/uploads/`: imagens enviadas pelo CMS.
- `scripts/build-blog.mjs`: gerador estático sem dependências.
- `netlify.toml`: build `node scripts/build-blog.mjs`, saída `dist`.

## Segurança operacional e testes

- `dist/` é gerado pelo Netlify; não editar nem commitar.
- O gerador falha se houver slug inválido, data inexistente no calendário, imagem inexistente (capa ou texto), artigo duplicando uma URL já ocupada, SEO obrigatório ausente ou HTML de referência removido.
- No fim do build, `scripts/lib/site-audit.mjs` confere todas as páginas, inclusive artigos novos: título, descrição, canonical, H1, dados estruturados, sitemap, links internos, imagens e formulários. **Erros** interrompem a publicação e aparecem no log do deploy com o nome da página. **Avisos** (título longo, imagem pesada) não interrompem.
- Em caso de erro no build, Netlify deve manter a última publicação funcional. Corrija o artigo antes de tentar novamente.
- **Buscadores:** a data de cada página no sitemap muda sozinha quando o texto principal muda (botão, menu e rodapé não contam). Depois do deploy de produção, `plugins/avisar-buscadores` avisa ao IndexNow (Bing e outros) só as páginas que mudaram. O Google não aceita esse aviso: usa o sitemap. O resultado aparece no resumo do deploy, em "Aviso aos buscadores". Aviso não garante indexação.
- `/indexacao.json` guarda o estado publicado e `/<chave>.txt` prova ao IndexNow que o aviso é do site. A chave é pública por definição. Regras em `scripts/lib/indexacao.mjs`; teste em `scripts/test-indexacao.mjs`.
- Teste periódico: conferir Home, /blog/, artigos anteriores, /materiais/tintas/, CSS e scripts compartilhados, sitemap e botões do WhatsApp.
- O CMS publica por commits no GitHub; use o histórico para reverter alterações.

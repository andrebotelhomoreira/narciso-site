# Narciso — Direção de design e identidade do site

> Documento de contexto de design. Deve orientar futuras páginas e alterações sem substituir dados verificáveis da operação.

## Propósito

Narciso Material de Construção: loja física no Vale Encantado, Vila Velha, ES. O site apresenta categorias de materiais de obra e reforma e transforma interesse em consultas por WhatsApp. Público: moradores, profissionais e responsáveis por reformas que buscam materiais e esclarecimentos antes de se deslocar.

## Direção visual: arquitetura editorial de bairro

O visual da Narciso deve parecer sólido, profissional, clean e próximo: superfícies predominantemente claras, composição arquitetônica, fotografia real de produtos, títulos em azul, textos legíveis e CTAs diretos. Nunca parecer um marketplace genérico nem uma loja de luxo desconectada do setor de construção.

A assinatura visual se apoia no **N de tijolos** da logomarca, em linhas de projeto e no contraste controlado entre azul profundo e laranja.

### Tokens da marca

- **Azul Narciso** `#000062`: primário e blocos institucionais.
- **Azul profundo** `#050642`: hero, orçamento, rodapé e contraste.
- **Laranja da marca** `#F26B1D`: logotipo, detalhes, filetes e destaques gráficos. Para botões com texto branco usar `#BF4D10`, que garante contraste maior; para pequenos textos coloridos sobre fundo claro usar `#B3480D`.
- **Branco** `#FFFFFF`: superfícies de leitura e formulários.
- **Cinza técnico claro** `#F6F7FA`: fundo de seções e respiro. Evitar blocos grandes em azul; alternar branco e cinza claro.
- **Tinta escura** `#11172D`: texto sobre superfícies claras.

A fonte de títulos é **Barlow Condensed**, com caixa alta quando apropriado. A fonte de corpo e controles é **IBM Plex Sans**. Não adicionar novas famílias web sem necessidade mensurada.

### Composição

- Cabeçalho de navegação estável, com logo original e orçamento visível.
- Home com manchete azul sobre fundo claro à esquerda e foto real à direita, inclusive no mobile. Não usar hero azul integral.
- Faixa de benefícios em fundo neutro, com ícones e informações comprovadas.
- Categorias apresentadas com fotos de produtos reais, tamanho generoso e respiro editorial.
- Blocos explicativos com linhas discretas e hierarquia clara; usar laranja como guia, não decoração indiscriminada.
- Bloco de orçamento sobre fundo cinza claro, texto escuro e formulário branco, com destaque por borda superior laranja e WhatsApp como ação principal.
- Azul intenso concentrado no logotipo, títulos, alguns detalhes e no rodapé; preservar o azul profundo no rodapé como assinatura institucional.
- Animações discretas; respeitar preferência de movimento reduzido.

### Comportamento / produção

- **Mobile-first:** texto e imagens sem cortes de informação importante; menus e botões tocáveis; CTA fixo na base somente quando não encobrir conteúdo.
- **Acessibilidade:** teclado e foco visível, contraste adequado, rótulos nos campos, sem navegação apenas por hover.
- **Performance:** priorizar HTML/CSS/JS nativos; reutilizar imagens WebP existentes, manter `width`/`height`, `loading="lazy"` em mídia fora da dobra; evitar novas bibliotecas e fontes desnecessárias.
- **Tema claro e escuro:** respeitar tokens sem modificar imagem e logo originais.
- **SEO:** preservar URL, title, metas, heading H1, dados estruturados, canonical e sitemap. Alteração visual não deve causar mudanças inadvertidas de SEO.
- **Comércio real:** não inventar preços, estoque, entrega, avaliações, frete, horário ou categorias sem confirmação. Preferir "consultar disponibilidade" a alegações vagas.
- **WhatsApp:** +55 27 99925-9494. Preservar links e instrumentos de medição já existentes.
- **Marca:** nunca redesenhar o logo N sem pedido explícito.

## Regra editorial de cores — aprovada após revisão de mobile

As capturas mobile mostraram excesso de blocos azuis, especialmente no hero e no orçamento. A partir desta revisão, a preferência da marca é por um visual **mais claro e clean**, com o azul utilizado em pontos de identificação, não como cor de fundo dominante. Não voltar a pintar seções inteiras de azul sem necessidade visual clara. A prioridade é: página clara, fotos reais, tipografia expressiva em azul, CTA laranja de alto contraste e rodapé azul.

O design é compartilhado entre Home, categorias, blog, Vale Encantado e tintas. Regras gerais estão no final de `assets/site.css` sob **NARCISO — CLEAN VISUAL 2026**; as páginas com CSS próprio possuem complementos locais com a marca **NARCISO CLEAN**.

## Implementação

- Origem dos tokens e do design compartilhado: `assets/site.css` (seção `NARCISO DESIGN SYSTEM — EVOLUÇÃO PREMIUM 2026`).
- Páginas locais e editoriais possuem CSS complementar próprio. Não reimplementar cabeçalho, tipografia e botões em cada uma.
- Projeto estático publicado a partir da branch `main` do repositório `andrebotelhomoreira/narciso-site` pelo Netlify.
- Domínio oficial: `https://narcisomaterial.com.br/`.

## Lista de verificação para próximas mudanças

1. Conferir branch/commit atuais e estilos globais.
2. Preservar logo, conteúdo editorial e SEO existente.
3. Verificar desktop e mobile (320, 375, 768, 1024, 1440 px), menu, formulários, contraste, foco e tema escuro.
4. Confirmar CSS, imagens e JS do site inteiro após deploy; evitar substituir a árvore do GitHub por apenas arquivos modificados.
5. Conferir o commit publicado e status pronto no Netlify; não declarar inspeção visual se não houve.

## Home V2: "Espera de alvenaria"

A home usa só `assets/home.css` (sem `site.css`). As páginas internas seguem o padrão anterior até serem migradas.

**Ideia.** O logo é um N de tijolos. A "espera" é a borda em dentes que o pedreiro deixa quando a parede vai continuar. Ela aparece em dois lugares: na borda da foto da abertura e no topo do rodapé. As categorias são assentadas em fiadas com juntas desencontradas.

| Elemento | Regra |
|---|---|
| Fonte | Archivo 400 a 750 em tudo. Barlow Condensed 800 só na palavra "Narciso" da marca |
| Títulos | Caixa normal, azul `#000062`. Sem caixa alta: os acentos colidiam entre as linhas |
| Laranja `#f26b1d` | Tijolos das etapas, filete do pedido e a faixa de ofertas, única área cheia de cor. Texto sobre ele sempre em `#050642` |
| Ação `#bf4d10` | Botões com texto branco. Links em `#b3480d` (claro) e `#ffae79` (escuro) |
| Categorias | Foto, título e links direto no fundo. Sem cartão, sombra ou canto arredondado |
| Etapas | A parede ganha uma fiada por etapa. No celular, rolagem horizontal |
| Calculadoras | A unidade do resultado (m³, un, kg, m², L) é a imagem |
| Movimento | Só `transform`. Nenhum conteúdo começa invisível. Desligado com movimento reduzido |

**Ofertas com data.** O elemento traz `data-valid-until` (data ISO com fuso) e `hidden`. O `home.js` só o mostra até o prazo. São dois elementos: a faixa do topo e o preço na seção `#ofertas`. Preço e prazo devem ser iguais aos da página da oferta.

**Fotos.** `assets/home/` guarda recortes das artes publicadas, sem slogan e sem ícone. Foto nova da loja entra no lugar da arte, com no mínimo 1200 px no lado maior.

**Lista de materiais.** Os botões `data-item` escrevem no campo `#itemsList`. O envio continua no `site.js`.

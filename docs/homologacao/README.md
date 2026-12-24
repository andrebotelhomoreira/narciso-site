# Homologação do redesign

Site inteiro no design system Industrial Commerce, na branch `redesign-home-v2`. Nada daqui está em produção.

| Documento | Para quê |
|---|---|
| [urls.md](urls.md) | Inventário das 35 páginas e prova de que os metadados não mudaram (34 na baseline; a 404 fica fora dela) |
| [capturas/](capturas) | `antes-depois-*`: produção e redesign lado a lado. `todas-*`: todas as páginas por grupo |
| [qualidade.md](qualidade.md) | Lighthouse, navegadores, layout, acessibilidade e o que não foi testado |
| [seo.md](seo.md) | As 18 divergências herdadas e as novas, uma a uma |
| [codex.md](codex.md) | Revisões independentes, achados e decisões |
| [publicacao-e-rollback.md](publicacao-e-rollback.md) | Passos para publicar e para voltar atrás |
| [../../DESIGN.md](../../DESIGN.md) | Design system |
| [../metodologia-reutilizavel.md](../metodologia-reutilizavel.md) | O que serve a outros projetos |

## Ver no computador

```powershell
node scripts/build-blog.mjs
```

Depois, sirva a pasta `dist` com qualquer servidor local. As fotos passam pelo Image CDN da Netlify, então num servidor comum elas não aparecem: a prévia da Netlify é o lugar certo para homologar.

## O que conferir na prévia

1. Home, uma categoria, uma calculadora, um artigo e `/ofertas/`, no seu celular e no computador, nos dois temas.
2. Pedido de orçamento: escolha uma categoria na abertura, preencha e veja se o WhatsApp abre com o texto certo.
3. Busca por um produto que o cliente costuma pedir.
4. Textos e fotos: algum produto que a loja não vende mais, algum preço ou condição que mudou.
5. `/ofertas/`: até 24/12 a promoção do cimento aparece vigente; em 25/12, encerrada.

## Decisões do responsável

- Aprovar o redesign para publicação.
- Uma foto real do pátio ou da fachada, se houver, pode substituir as cinco fatias da abertura.

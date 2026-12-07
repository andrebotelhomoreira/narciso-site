# Fase 2.2: home na direção A "Balcão digital"

Status: **implementada em branch para revisão** (`fase-2-2-home-proposta-a`). Não publicada.

- Escolha do dono: Proposta A, em 07/12/2026.
- Protótipos de referência: PR #16, `prototipos/a/`.
- Pesquisa, comparação e crítica de direção de arte: `docs/fase-2-1-propostas.md`, na branch `fase-2-1-redesign-profissional`.

## O que mudou

| Arquivo | Mudança |
|---|---|
| `index.html` | `<head>` idêntico ao anterior, exceto fontes (Archivo + Barlow Condensed 800), folha de estilo e preload da imagem principal. Corpo novo, na estrutura da Proposta A. |
| `assets/home.css` | Reescrito. A home deixa de carregar `site.css` e usa só este arquivo. Temas claro e escuro pelos mesmos `html[data-theme]`. |
| `assets/home.js` | Busca sem alteração. Ganhou só a interface da nova home: botão "Fechar" do menu, painel "Todas as categorias" e barra de orçamento do celular. |
| `assets/home/*.webp` | Recortes das imagens já publicadas, sem os textos promocionais, servidos pela Image CDN da Netlify (480/720/960 px). |
| `tests/seo-baseline.json` | Atualizadas só as quatro aprovações da home que já existiam (títulos, texto principal, links internos, links de WhatsApp), com o motivo "Fase 2.2". Nenhum outro campo da baseline mudou. |
| `CLAUDE.md` | Regras de segurança operacional (encerrar só processos com PID comprovadamente da tarefa). |

As demais páginas do site não foram alteradas e continuam com `site.css`. Levar a direção A ao restante do site é a etapa de reconstrução do Design System.

## O que foi preservado

- `site.js` continua sendo a única fonte de:
  - tema (`#themeButton`, chave `narciso-theme`);
  - menu do celular (`#menuButton`, `#mainNav`);
  - formulário de orçamento;
  - eventos comerciais e privacidade do GA4.
- Os ids e atributos de que ele depende estão mantidos (`#quoteForm`, `#personName`, `#productCategory`, `#itemsList`, `data-category`, `data-track`).
- O formulário sem JavaScript continua indo ao `wa.me` só com o campo `text`.
- Título, descrição, canonical, robots, Open Graph, Twitter, JSON-LD e o H1 estão idênticos.
- Todos os títulos, links internos, links de WhatsApp e âncoras anteriores estão mantidos (`scripts/test-home-preservacao.mjs`).
- Textos da home anterior mantidos, com três frases recolocadas depois da comparação palavra a palavra:
  - "Abra a rota no mapa e venha até a Narciso.";
  - o link do crescimento imobiliário no bloco local;
  - "Na foto: cimento Nassau".
- Sem cabeçalho fixo.

## Verificação

- Testes:
  - `build-blog`: aprovado;
  - `test-guia-obra`: aprovado;
  - `test-home-busca` (33 casos): aprovado;
  - `test-home-preservacao`: aprovado;
  - `test-seo-regression`: 0 diferenças;
  - `test-orcamento`: aprovado em cópia LF.
- Navegador (headless, wa.me e Google bloqueados, dados fictícios):
  - um único H1; só `home.css` carregado;
  - busca: "cano" leva a Hidráulica;
  - painel de departamentos abre e fecha com Esc;
  - tema e atalho de categoria funcionam pelo `site.js`;
  - a mensagem do WhatsApp sai idêntica;
  - nenhuma requisição ao Google Analytics fora da produção;
  - o menu do celular abre com véu e fecha pelo botão, por Esc e ao tocar em link;
  - a barra de orçamento aparece fora do topo e some sobre o formulário;
  - campos com fonte ≥ 16 px; alvos de toque ≥ 24 px; sem rolagem horizontal de 360 a 1440 px nos dois temas.

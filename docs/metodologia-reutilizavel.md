# Componentes e métodos reutilizáveis

Para futuros projetos da Nexofaro. Descreve o que serve a qualquer cliente. **Não levar:** ângulo do N, azul e laranja, Sofia Sans Extra Condensed em caixa alta, montagem diagonal, textos e fotos. Isso é a identidade da Narciso.

## Peças de código

| Peça | Onde | O que resolve | Para reaproveitar |
|---|---|---|---|
| Partes no build | `scripts/lib/partes.mjs` | Topo e rodapé únicos em site estático, sem framework | Trocar os arquivos de `partes/` |
| Campanhas com prazo | `scripts/lib/campanhas.mjs`, `campanha-virou.mjs`, `.github/workflows/campanhas.yml` | Oferta que se encerra sozinha em texto, metadados e JSON-LD, com ou sem novo deploy | Trocar domínio, fuso e o cartão automático |
| Busca local | `assets/sistema.js` | Busca por sinônimo e sem acento, sem servidor | Trocar a lista `pages` |
| Auditoria do site | `scripts/lib/site-audit.mjs` | Quebra o build com link, título, canonical, id ou JSON-LD errado | Trocar `origin` e o telefone |
| Baseline de SEO | `scripts/seo-baseline.mjs`, `test-seo-regression.mjs` | Mostra o que um redesign mudou para os buscadores | Gravar sobre a produção antes de começar |
| Superfícies | `.em-azul`, `.em-laranja` | Um componente funciona em qualquer fundo, sem variantes | Criar as superfícies da nova marca com os mesmos papéis |

## Papéis de cor, sem as cores

`--bg --soft --sheet` (fundos), `--ink --muted --title` (texto), `--link --focus`, `--line --field`, `--act` (ação). O tema escuro e as superfícies só trocam os valores. Os componentes usam os papéis; cor direta só em detalhes que não mudam de tema, como a legenda sobre foto.

## Método de redesign com SEO preservado

1. **Fotografar a produção**: inventário de URLs, cópia do HTML, baseline e tag de rollback.
2. **Achar uma ideia que venha da marca** e escrevê-la em até quatro regras. Se um elemento não obedece a nenhuma, sai.
3. **Propor caminhos diferentes de verdade** na home e aprovar um antes de tocar nas internas.
4. **Migrar por script, a partir dos originais**, com um mapa de classes. Dá para refazer tudo a cada ajuste, e nenhum texto é redigitado.
5. **Comparar o miolo de cada página** antes e depois. Só o que aparece na comparação precisa de julgamento.
6. **Desenhar por tipo de página**, não por página: ferramenta, leitura, vitrine, preço, endereço.
7. **Apagar o CSS antigo só depois** de a comparação e as capturas passarem.
8. **Pedir revisão a outro modelo** com escopo fechado e classificação de gravidade. Confirmar cada achado com teste antes de aceitar ou recusar.
9. **Atualizar a baseline por último**, em commits próprios, com o motivo.

## Lições deste projeto

- Texto com prazo não pode ser fixo. Se a página diz "até tal dia", alguém precisa ser responsável pelo dia seguinte, e é melhor que seja o build.
- Detector que interpreta frases sempre tem uma frase que escapa. Aceitar uma forma só é mais simples e mais seguro.
- Um invólucro invisível quebra seletores de filho direto. Comparar a posição de cada elemento com a produção encontrou um defeito que ninguém veria a olho.
- No Windows, a conversão de fim de linha faz teste de texto falhar sem defeito real.

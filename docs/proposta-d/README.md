# Proposta D: Narciso Industrial Commerce

23/12/2026. Branch `redesign-home-v2`, sem commit, push, merge ou publicação. A home da raiz, a V2 e as propostas A, B e C continuam disponíveis para comparação.

| Ver | Onde |
|---|---|
| D funcionando | `node docs/proposta-d/montar.mjs`, depois http://localhost:8104/ |
| Mostruário do sistema | http://localhost:8104/sistema/ |
| Prova em página interna | http://localhost:8104/sistema/ofertas/ |
| A, B e C | `node docs/propostas-v21/montar.mjs`, portas 8101 a 8103 |
| Sistema de design | [design-system.md](design-system.md) |
| Divergências de SEO | [divergencias-seo.md](divergencias-seo.md) |
| Parecer do Codex | [parecer-codex.md](parecer-codex.md) |
| Capturas | [capturas/](capturas/) |

## Direção

A página acompanha a obra da fundação ao acabamento. Um só ângulo, o do N do logotipo, aparece nas fatias da abertura, na placa da oferta e na marca do menu.

| Pedido | Como ficou |
|---|---|
| Topo da B | Busca larga, linha de departamentos sempre à vista, menu geral ao lado |
| Abertura da A | Título condensado sobre azul e cinco fatias de foto: alvenaria, hidráulica, elétrica, ferramentas e tintas |
| Corte da C | Três usos, descritos no sistema |
| Atalhos e lista da B | O atalho escolhe a categoria e o campo acende; os botões do formulário preenchem a lista |
| Orçamento | Letra e fundo da A, formulário da B |
| Celular | Busca, departamentos, título, botão, fotos e atalhos na primeira tela de 390 × 844 |
| Movimento | Só em resposta a uma ação; nada anima com a rolagem |

**Fotos.** As imagens de referência enviadas parecem geradas e serviram só para entender a intenção. A abertura usa recortes das fotos de produto que o site já publica. Uma foto real da loja ou do pátio, com pelo menos 1600 px de largura, substitui as cinco fatias sem mudar o resto.

## Comparativo

| | A | B | C | **D** |
|---|---|---|---|---|
| Ponto forte | Impacto e autoridade | Busca, departamentos e conversão | Assinatura própria | Reúne os três numa regra só |
| Ponto fraco | Navegação menos comercial | Menos personalidade | Página mais pesada, LCP maior | Fotos de produto, ainda sem foto da loja |
| Atalho de categoria na abertura | Não | Sim | Não | Sim |
| Reuso nas páginas internas | Não preparado | Não preparado | Não preparado | Sistema separado, com mostruário e prova |
| Celular: nota, LCP, peso | 99, 1,57 s, 229 KB | 99, 1,56 s, 207 KB | 98, 2,18 s, 332 KB | **100, 1,46 s, 298 KB** |

![Abertura no computador](capturas/comparativo-desktop-abertura.webp)
![Abertura no celular](capturas/comparativo-celular-abertura.webp)

## Lighthouse

Seis versões alternadas na mesma sessão, com a máquina livre e o Google Analytics bloqueado. Medianas de 5 rodadas no celular e 3 no computador. A produção foi medida pela internet e as demais em servidor local que imita compressão e redimensionamento de imagens; por isso a comparação justa é entre V2, A, B, C e D.

| Versão | Celular: nota | LCP | CLS | Peso | Acessib. | Computador: nota | LCP | CLS | Peso |
|---|---|---|---|---|---|---|---|---|---|
| Produção | 99 | 1,66 s | 0 | 349 KB | 97 | 88 | 0,57 s | 0,229 | 333 KB |
| V2 | 99 | 2,01 s | 0,002 | 337 KB | 100 | 100 | 0,52 s | 0,001 | 395 KB |
| A | 99 | 1,57 s | 0 | 229 KB | 100 | 100 | 0,49 s | 0,009 | 318 KB |
| B | 99 | 1,56 s | 0 | 207 KB | 100 | 100 | 0,50 s | 0,051 | 227 KB |
| C | 98 | 2,18 s | 0 | 332 KB | 100 | 100 | 0,53 s | 0,001 | 410 KB |
| **D** | **100** | **1,46 s** | **0** | **298 KB** | **100** | **100** | **0,54 s** | **0,003** | **405 KB** |

Boas práticas e SEO deram 100 em todas. As notas da rodada V2.1 (73 a 81 no celular) não se comparam com estas: naquela medição o processador estava ocupado e inflava o tempo de bloqueio.

Depois da medição só mudaram três regras de CSS da barra do topo (tablet e 320 px).

A D não é a mais leve: pesa mais que A e B por ter cinco fotos na abertura.

## Otimização

- Fotos da abertura recortadas de 16 a 73 KB e servidas em três larguras; só a primeira é pré-carregada.
- Fontes de reserva com as medidas das finais, para o texto não saltar.
- CSS da D: 25 KB, cerca de 7 KB comprimidos, em dois arquivos. Sem biblioteca de animação.
- O JavaScript novo é pequeno e roda depois da página: troca telefone e botão, e avisa o campo preenchido.

## Campanhas e ofertas

`content/campanhas/*.json` é a única fonte de preço, prazo, condições e status, editável no Pages CMS. O uso está em [CMS.md](../../CMS.md).

- As páginas guardam dois textos, vigente e histórico. O build escolhe um e preenche os dados, inclusive título, descrição e JSON-LD.
- Passado o prazo, o navegador troca a oferta pelo histórico **mesmo sem novo deploy**, à meia-noite de 24 para 25/12.
- Nenhuma URL sai do ar. A página da promoção vira registro histórico.
- Preço de campanha digitado fora da fonte interrompe o build, também em artigo do CMS.
- Teste: 35 páginas montadas antes e depois do prazo; 5 citam a oferta vigente e nenhuma a anuncia depois.

**Limite.** Quem lê o HTML sem executar JavaScript, como alguns robôs, vê a versão antiga até o próximo deploy, sempre com "até 24/12/2026" ao lado do preço. O arquivo `.github/workflows/campanhas.yml` pede esse deploy sozinho, mas depende de o responsável criar um Build hook na Netlify e salvá-lo no GitHub como `NETLIFY_BUILD_HOOK`. O agendamento ainda não rodou no GitHub. A alternativa é um deploy manual em 25/12.

**Pode sair antes do design.** [campanhas-para-main.patch](campanhas-para-main.patch) tem só essa correção. Aplicado numa cópia da `main`, passou no build e nos testes de campanhas, Guia da Obra e preservação da home, com as mesmas 18 divergências de SEO. **Enquanto não for publicado, o site no ar segue com o texto fixo e continuará anunciando os R$ 29,90 depois de 24/12.**

## Testes

- Navegador: 79 verificações, nenhuma falha. Oito larguras, dois temas, axe, teclado, busca, mensagem do WhatsApp, atalhos, oferta vigente, vencida e virada da meia-noite, páginas internas, sem JavaScript, mostruário.
- Repositório: `test-guia-obra`, `test-home-busca`, `test-home-preservacao`, `test-orcamento` e `test-campanhas` passaram.
- SEO: 21 diferenças, sendo as 18 herdadas e 3 da home, [explicadas à parte](divergencias-seo.md). A baseline não foi alterada.
- GA4: `assets/site.js` não mudou e nenhum evento de teste foi enviado.
- Não testado: aparelhos reais, Safari, Firefox, leitor de tela real e a prévia da Netlify.

## Os dois comandos que falharam no painel

| Comando | O que houve | Efeito |
|---|---|---|
| "Wait for the last desktop round" | Terminou com código 7: o `curl` não conectou porque o servidor de medição já tinha sido desligado | Nenhum. As medições estavam completas |
| "Tighten mobile hero CTAs…" | Um `cat` sem arquivo ficou esperando o teclado, e o comando foi interrompido | Nenhum. O trabalho foi refeito por inteiro |

Os dois eram do processo de trabalho, não do site.

## O que falta decidir

1. Publicar a correção das ofertas antes do fim de 24/12.
2. Aprovar a D para substituir a home.
3. Enviar uma foto real da loja, se houver.
4. Depois da D, migrar as páginas internas, uma por vez.

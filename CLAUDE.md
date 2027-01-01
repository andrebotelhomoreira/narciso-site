# Narciso — instruções para agentes

## Segurança operacional (obrigatório em todas as etapas)

- Nunca encerre processos por filtros genéricos de nome, palavras-chave ou padrões de linha de comando.
- Nunca encerre indiscriminadamente processos `node.exe`, `python.exe`, navegadores, servidores MCP ou outros processos compartilhados.
- Registre o PID de cada processo iniciado durante a execução (servidor local, navegador de teste, script em segundo plano).
- Encerre exclusivamente processos comprovadamente pertencentes à tarefa atual. Antes de encerrar, confira que o PID registrado ainda corresponde ao mesmo executável e à mesma linha de comando, porque o Windows reutiliza PIDs.
- Caso não seja possível identificar com segurança a propriedade do processo, não o encerre: informe o usuário.
- Não altere configurações globais do computador sem autorização.
- Preserve todas as ferramentas, integrações e sessões externas ao projeto (Codex, servidores MCP, outras sessões e navegadores do usuário).

Motivo: em 07/12/2026, um encerramento por palavra-chave na linha de comando ("serve") derrubou cerca de 30 processos `node.exe` que não eram da tarefa.

## Outras regras permanentes

- Não publicar em produção nem fazer merge sem aprovação explícita do dono do site.
- Não enviar eventos de teste ao GA4 de produção; interceptar requisições e usar só dados fictícios.
- Não inventar preços, estoque, horários, condições de entrega, avaliações, fotos da loja ou informações da empresa.
- Não alterar o logotipo.
- Preservar SEO (URLs, títulos, metadados, H1, canonicals, dados estruturados, conteúdo indexável, links internos), os temas claro e escuro, os formulários, as calculadoras, os eventos comerciais e a privacidade do GA4.
- Direção de design e tokens: `DESIGN.md`. Política de privacidade e campanhas: `docs/politica-campanhas-ga4.md`.

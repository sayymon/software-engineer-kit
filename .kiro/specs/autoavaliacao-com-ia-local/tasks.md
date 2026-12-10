# Implementation Plan

## Tasks

- [x] 1. Decisões do dono sobre a direção (2026-12-08).
- [x] 2. Protótipos locais e medições (`docs/registros/spikes/conversa-local/`).
- [ ] 3. Descrição dos fluxos de demanda e assuntos derivados das categorias.
  - Feito em 2026-12-08: as 20 descrições, aprovadas pelo dono. Falta derivar os assuntos das categorias (em 2026-12-10 ainda são 7, escritos à mão em `lib/common/guia/busca.ts`).
- [x] 4. Índice no build e lógica pura, com os critérios de aceite como testes.
  - Feito em 2026-12-08: lógica em `lib/common/guia/` e testes em `tests/guia-conversa/`.
  - Feito na #231 (2026-12-09): índice `guia.json` versionado no contrato da API (`tools/schema/api.ts`, `GuiaApiSchema`) e os textos das chaves `guia.*` em pt-BR e en.
  - Perfil: `level` lido do texto não traz `position`; o MCP só aceita nível com cargo, então o cargo precisa ser escolhido antes de usar o perfil lá.
- [x] 5. Consentimento, preferência e conversa; classificador em Web Worker.
  - Feito na #231 (2026-12-09): o SEK AI Bot saiu de Jornadas e está em todas as páginas (decisão do dono em 2026-12-09), com download só por ação da pessoa, preferência lembrada, apagar ao desativar e classificador em `site/src/journeys/client/guia-worker.ts`. Testes de navegador em `tests/browser/guia-do-kit.spec.ts`.
- [ ] 6. Acessibilidade, celular e medição com frases de outras pessoas.
  - Situação em 2026-12-10: os testes de navegador cobrem Esc e a posição do ícone, mas não há verificação automática de acessibilidade do painel, teste em tela estreita nem medição com frases de outras pessoas.

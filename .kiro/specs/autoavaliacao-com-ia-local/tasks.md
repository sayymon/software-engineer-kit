# Implementation Plan

## Tasks

- [x] 1. Decisões do dono sobre a direção (2026-12-08).
- [x] 2. Protótipos locais e medições (`docs/registros/spikes/conversa-local/`).
- [ ] 3. Descrição dos fluxos de demanda e assuntos derivados das categorias.
  - Feito em 2026-12-08: as 20 descrições, aprovadas pelo dono. Falta derivar os assuntos das categorias (hoje são 7, escritos à mão).
- [ ] 4. Índice no build e lógica pura, com os critérios de aceite como testes.
  - Feito em 2026-12-08: lógica em `lib/common/guia/` e testes em `tests/guia-conversa/`. Falta o índice no build (endpoint com contrato) e os textos das chaves `guia.*` na página.
  - Perfil: `level` lido do texto não traz `position`; o MCP só aceita nível com cargo, então o cargo precisa ser escolhido antes de usar o perfil lá.
- [ ] 5. Consentimento, preferência e conversa em Jornadas; classificador em Web Worker.
- [ ] 6. Acessibilidade, celular e medição com frases de outras pessoas.

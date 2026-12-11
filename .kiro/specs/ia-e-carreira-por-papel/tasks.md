# Implementation Plan

## Tasks

- [x] 1. Respostas do dono às perguntas em aberto. _Requirements 1 a 4_
- [ ] 2. Pesquisa de fontes primárias, com registro e data. _Requirement 2_
  - Primeiro passe em 2026-12-08 (`docs/registros/pesquisas/ia-e-carreira-por-papel.md`). Faltam fontes brasileiras, WEF, OECD e os PDFs completos da ILO e do DORA.
  - Segundo passe em 2026-12-08: Stanford (ago/2026), FGV IBRE (Brasil), ILO (mai/2026), Stack Overflow 2026 e WEF só pela imprensa. Falta o relatório original do WEF, a OECD e dado brasileiro por ocupação de software.
- [x] 3. Esquema, checks e testes: marca por tarefa, momento, evidência, divergência e data de revisão. _Requirements 2, 4, 5, 6, 7, 9_
  - Feito em 2026-12-10: tipo `ia_no_papel` (uma nota por papel, em `content/pt-BR/journeys/`) em `lib/journeys/schema/jornadas.ts`. Cada afirmação tem `leituras` (duas ou mais mostram a divergência), com `nivel_de_evidencia`; `medido` e `projecao` exigem fonte, URL e recorte, `projecao` exige método, e `fonte_secundaria` não passa. A marca por tarefa (`efeito_da_ia`, `momento`) aponta o id da subtarefa do fluxo.
  - Check `ia-no-papel` (`tools/validate/checks/ia-no-papel.ts`, lógica em `lib/journeys/ia-no-papel.ts`): o papel existe, a subtarefa existe e o papel é dono ou apoio dela, sem marca repetida nem dois papéis iguais; verificação com mais de 6 meses vira aviso, não falha. Testes em `tests/jornadas-app/ia-no-papel.test.ts` e nas fixtures do esquema.
  - Fica para as tarefas 4 e 5: as notas do piloto, a rota e a seção na página do papel (hoje o tipo só aparece no 3D e no rótulo `tipo.ia_no_papel`).
- [ ] 4. Piloto com Dev, QA e Suporte, revisado pelo dono. _Requirements 1, 3, 5, 6, 8_
- [ ] 5. Seção na página do papel, com selos e divergências à vista. _Requirements 1, 7, 9_
- [ ] 6. Demais papéis, em lotes. _Requirements 1 a 4_

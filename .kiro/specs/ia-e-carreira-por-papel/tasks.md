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
  - Escrito em 2026-12-11, falta a revisão do dono: três notas em `content/pt-BR/journeys/ia-no-papel/` (`ia_no_dev`, `ia_no_qa`, `ia_no_suporte`), cada uma com as quatro perspectivas, 5 a 8 tarefas do fluxo de bug marcadas, os dois momentos de carreira e a data de verificação. Só o pt-BR; o overlay `en` vem depois da sua revisão do tom.
  - Fontes usadas: as primárias do registro de pesquisa (Stanford, FGV IBRE, OIT, Stack Overflow, BLS). O número do WEF não entra: foi lido só pela imprensa e o requisito 7 proíbe publicar. Por isso a divergência QA (BLS +6% contra a projeção de empregadores) fica de fora até a conferência no relatório original.
  - As leituras com fonte são da leitura de 2026-12-08; os números não foram relidos na fonte nesta rodada. Conferir antes de tirar as notas do rascunho.
  - Marcas por tarefa, todas "leitura do kit": não há dado público por tarefa. Os textos de leitura do kit são a calibragem de tom que o dono precisa aprovar (D3).
  - Para a revisão, a página Jornadas ganhou a seção "IA no seu papel" e cada nota tem página própria com selo em texto, divergência lado a lado e data (`site/src/journeys/render/notas.ts`). A seção na página do papel segue na tarefa 5.
- [ ] 5. Seção na página do papel, com selos e divergências à vista. _Requirements 1, 7, 9_
- [ ] 6. Demais papéis, em lotes. _Requirements 1 a 4_

# Implementation Plan

## Tasks

- [ ] 1. Revisar a proposta com o dono: escopo das duas frentes, lista de ferramentas candidatas e a decisão sobre voz (requisito 5). _Requirements 1 a 5_
- [ ] 2. Pesquisa nas fontes primárias: WCAG 2.2 (W3C), eMAG, ABNT NBR 17225, Lei 13.146/2015 e a página oficial de cada ferramenta candidata (licença, preço, plataformas). Resultado em `docs/registros/`, com fonte e data. _Requirements 1, 2_
- [ ] 3. Técnicas e fundamentos.
  - [ ] 3.1 Notas de técnica agnósticas e `tec_teste_de_acessibilidade` fora de rascunho. _Requirement 1_
  - [ ] 3.2 Fundamento WCAG e marco legal. _Requirement 1_
- [ ] 4. Catálogo: categoria de acessibilidade e notas de ferramenta com `tecnicas`, plano ou motivo sem plano. _Requirement 2_
- [ ] 5. Guia prático "Auditar acessibilidade pela WCAG". _Requirement 3_
- [ ] 6. Auditoria do site.
  - [ ] 6.1 axe com Playwright nas páginas modelo, na suíte. _Requirement 4_
  - [ ] 6.2 Roteiro manual com leitor de tela e controle por voz, registrado. _Requirements 4, 5_
  - [ ] 6.3 Defeitos achados viram testes de regressão e correções, um lote por área. _Requirement 4_

A tarefa 6 começa depois do lote de interface comum da `correcoes-da-avaliacao`. As tarefas 3 a 5 são independentes da 6.

# Implementation Plan

- [x] 1. Relatório de cobertura e prioridade (`npm run relatorio:precos`) e aviso de frescor no check `precos` _(R5.1, R5.2)_
- [x] 2. Classe `gratuito-com-pago` e `inclui` no schema, na classificação e na página _(R2, R4)_
- [x] 3. Migrar o que já tem valor: notas pagas sem unidade, 16 linhas e 28 gratuitas, com a prova de sem perda (a remoção do campo antigo passou para a tarefa 7) _(R1.1, R1.2)_
- [~] 4. Modelos sem preço (18) e provedores que os hospedam _(R3.1, R3.2)_: parcial, 4 de 18; o resto fica não verificado até haver fonte
- [x] 5. Assinaturas de assistentes de IA (agregadores ficam para a tarefa 6, sem fonte oficial legível) _(R4)_
- [x] 6. Lotes por segmento, em ordem de prioridade, até a cobertura combinada (parou onde o relatório deixou de render; lote 2: `confluence` e `github_advanced_security`; lote 1: `kiro_cli`, `anthropic_skills`, `harness`, `jira`, `hugging_face`; `datadog` e `google_cloud` ficam não verificados) _(R1, R2, R5.3)_
- [x] 7. (7a: leitura pelos planos, 12 produtos migrados; 7b: campo antigo removido de 547 notas e das linhas; o check de divergência virou desnecessário, pois o esquema estrito recusa o campo) Catálogo e páginas lendo o preço dos planos, remoção do campo antigo (`precoUSD`, `fontePreco`, `preco` da linha), check que falha quando divergem, e atualização do `conteudo-agnostico.md` e do `AGENTS.md` _(R1.3)_

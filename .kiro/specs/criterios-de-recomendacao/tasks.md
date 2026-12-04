# Implementation Plan

## Tasks

- [ ] 0. Dono responde as decisões 1 a 6 do `requirements.md`. As tarefas 5, 6 e 7 dependem das decisões 1 e 2; a 2 depende das decisões 3 a 5. _Requirements 4, 6, 7_
- [ ] 1. Relatório `npm run relatorio:destaques` (texto, `--json`, `--lote <n>`), com estado, uso nos fluxos, papel sugerido, faixas que ficariam vazias e a seção "a evitar". A primeira saída bate com a "Situação medida" (3.579 destaques, 3.523 não verificados, 24 categorias com algum critério escrito). Teste na área do relatório. _Requirement 1_
- [ ] 2. Catálogo de critérios em `content/data/recomendacao/criterios.yaml` com schema em `lib/catalog/schema/recomendacao.ts` e os 11 critérios iniciais; `docs/operacao/criterios-de-recomendacao.md` com um exemplo por critério e a diferença entre `evitar` e `quando_evitar`. Texto agnóstico (check `nivel` e `estilo`). _Requirements 2, 4, 5_
- [ ] 3. Esquema do destaque com `evidencias` e `decidido`, `estadoDoDestaque` em `lib/catalog/recomendacao.ts`, check `destaques` com as regras 1 a 6 do design e a catraca em `tools/recomendacao/pendentes.json`. Self-test com uma nota plantada por regra. Build idêntico (nenhum destaque muda). _Requirements 3, 8_
- [ ] 4. Campo `evitar` em ferramenta, modelo, linha de tabela, técnica e abordagem; `sucessor` no modelo; `evitar` sintetizado para modelo `descontinuado`; check `evitar`. Self-test por regra. Contrato de conteúdo atualizado. _Requirement 7_
- [ ] 5. Lote 0: apagar os 2.372 destaques de caso de uso (decisão 2, opção B) e fechar o alvo `casoDeUso` para destaque não verificado. Build comparado com a `main`: só saem as seções de destaque das páginas de caso de uso. _Requirements 6, 8_
- [ ] 6. Tela: faixas só com verificado (página da categoria e do caso de uso, catálogo, painel da tarefa), linha do porquê com "Verificado em <data>", frase de faixa vazia, seção "A evitar nesta categoria", bloco no topo da página do item, faceta "Recomendação", rótulo provisório nas tabelas de slots das stacks, campos novos na API e nos schemas `catalog.v1` e `index.v1`. Selo com o mesmo componente da spec `sessao-editorial`. Teste de navegador com faixa verificada, faixa vazia e item `evitar`, e com leitor de tela (texto, não só cor). _Requirements 6, 7_
- [ ] 7. Lote 1: as 35 categorias ligadas aos fluxos, com o piso de qualidade escrito em cada nota de categoria e os destaques revistos pelo papel indicado no relatório; no máximo 60 destaques por PR. _Requirements 4, 5, 8_
- [ ] 8. Lote 2: categorias de modelo, depois da tarefa de benchmarks estruturados da área de IA (`lacunas-por-papel/areas/ia.md`, IA2). Inclui `cautela` ou nada para os 12 modelos `legado` e o `sucessor` dos descontinuados. _Requirements 4, 7, 8_
- [ ] 9. Lotes seguintes pela ordem do relatório, até a pendência zerar. Cada PR traz a contagem antes e depois. _Requirement 8_
- [ ] 10. Com a pendência zerada: aviso da DT-13 vira erro, `pendentes.json` sai, DT-13 vai para "Pagas" em `docs/registros/dividas-tecnicas.md`. _Requirement 8_
- [ ] 11. A cada tarefa: `npm run validate`, área tocada e smoke verdes. No fim: `Estado: concluída` e `npm run specs`. _Requirement 9_

As tarefas 1 e 2 são independentes. A 3 depende da 2. A 4 depende da 2 e, para antipadrão, do esquema da área de arquitetura (AQ2); sem ele, entra sem a parte de antipadrão. A 5 pode vir logo depois da 3. A 6 depende de 3 e 4. Os lotes (7 em diante) dependem de 6, e o 7 depende também da regra de preço comparável da spec `precos-revisao-dos-mecanismos`, que o critério de custo-benefício lê.

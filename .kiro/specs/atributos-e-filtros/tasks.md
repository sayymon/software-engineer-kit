# Implementation Plan

Começar só depois da revisão de requirements, design e inventário.

## Tasks

### Fase 1: Filtros declarados (entrega sozinha)
- [x] 1.1 Criar `lib/facets/declaradas.ts` e usar no Catálogo; a forma de entrega usa `tipos` até a Fase 3. _Requirement 3.1, 3.2_
- [x] 1.2 Ocultar dimensão com menos de dois valores. _Requirement 3.3_
- [x] 1.3 Rótulos de valores em pt-BR e en. _Requirement 3.4_
- [x] 1.4 Atualizar testes de facetas e o spec de navegador do catálogo.

### Fase 2: Verificar o inventário
- [x] 2.1 Revisar com o mantenedor as decisões do inventário. _Requirement 1_
- [x] 2.2 Comparar `precoUSD` e `precoMedio` nota a nota. _Requirement 1.2_

### Fase 3: Migração
- [x] 3.1 Script `tools/migrate-attrs/` com execução sem gravação. _Requirement 5.1_
- [x] 3.2 Esquemas, notas, overlay e consumidores, um grupo de campos por commit. _Requirement 2, 5.2_
- [x] 3.3 Check `atributos` e convenção em `docs/arquitetura/contrato-de-conteudo.md`. _Requirement 2.1, 2.3_
- [x] 3.4 Equivalência de nomes antigos no endereço do Catálogo. _Requirement 3.5_

### Fase 4: Linhas duplicadas
- [x] 4.1 Relatório de divergências entre linha e nota. _Requirement 4.2_
- [x] 4.2 Trocar referências, remover linhas e a deduplicação de exibição. _Requirement 4.1_

### Fase 5: Verificação
- [x] 5.1 `validate`, `test`, `build`, `smoke`, navegador e manifest local. _Requirement 5.3_

### Emenda de 2026-12-03
- [x] 6.1 Casos de uso de volta à lista declarada (`lib/catalog/facets/declaradas.ts`), logo depois de categorias: 117 valores, 866 itens de 6 tipos, todos com rótulo. _Requirement 3.2_

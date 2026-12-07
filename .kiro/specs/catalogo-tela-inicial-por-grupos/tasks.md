# Implementation Plan

## Tasks

### Fase 1: decisões e base
- [ ] 1.1 Levar as decisões 1 e 2 ao dono e registrar as respostas em `requirements.md`. _Requirements 3, 2_
- [ ] 1.2 Extrair de `categorias.ts` a função que agrupa as categorias por `grupo`, com teste, sem mudar o painel de categorias. _Requirement 1_

### Fase 2: a entrada
- [ ] 2.1 Criar `site/src/catalog/client/grupos.ts` e ligar em `island.ts` (alternar entre grupos e resultado). _Requirement 1_
- [ ] 2.2 Textos pt-BR e en, e CSS em grade com alvo de toque de 44 px. _Requirements 5, 8_
- [ ] 2.3 Definir e testar o `catalog:estado` e a contagem na entrada. _Requirement 6_
- [ ] 2.4 Reescrever os testes que partem da lista na entrada (ilha e navegador) e rodar `npm run test:area -- catalog`. _Requirement 7_

### Fase 3: ordenação e validação
- [ ] 3.1 Ordenação por tipo na busca e nos filtros, se a decisão 1 aprovar. _Requirement 3_
- [ ] 3.2 Designer valida com a preview em 390 e 1440 px; medir o contraste do texto secundário. _Requirement 5_
- [ ] 3.3 `npm run validate`, `build` e `smoke` verdes; atualizar o índice das specs (`npm run specs`) e a dívida registrada, se houver. _Requirements 7, 8_

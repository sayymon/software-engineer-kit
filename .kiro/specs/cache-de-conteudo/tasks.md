# Implementation Plan

## Tasks

- [x] 1. Decisões do dono (1 a 4 do `requirements.md`): aprovadas em 2026-12-09, todas pela recomendação.
- [ ] 2. `lib/common/content/cache.ts` com formato, hash, leitura tolerante e escrita atômica; testes de cache quebrado e de escrita concorrente. _Requisitos: invalidação, cache quebrado, processos em paralelo, fora do repositório_
- [ ] 3. `parseFile` e `readOne` do guia pelo cache, com `KIT_CACHE=0`; teste de equivalência sobre o conteúdo real e testes de invalidação e de erro. _Requisitos: mesmo resultado, invalidação, erro nunca vem do cache, desligável, guia incluído_
- [ ] 4. `globalSetup` do Vitest que aquece o cache (decisão 2). _Requisito: processos em paralelo_
- [ ] 5. Medição final: a tabela da medição de partida, a suíte nas duas máquinas e o job `build-test` antes e depois; decisão 3 tomada com esses números. _Requisito: medição final_
- [ ] 6. No fim: `docs/arquitetura` com o cache, `Estado: concluída` e `npm run specs`.

A 2 vem antes da 3; a 4 depende da 3; a 5 depende da 4.

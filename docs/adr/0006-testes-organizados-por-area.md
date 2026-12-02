# ADR 0006: Testes organizados por área

- Status: aceita
- Data da decisão: 2026-11-29 (spec `testes-por-area`, PR #17). Registrada em 2026-12-02.
- Escrito por: o agente, revisado pelo dono

## Contexto

Antes desta decisão, a suíte era um bloco só: `npm test` (Vitest) levava cerca de 35 s, e `npm run test:browser` (Playwright) nem começava, porque os specs de medição (`tests/browser/spike/`) exigiam pacotes instalados fora do repositório. Para testar uma mudança no catálogo, era preciso rodar tudo ou adivinhar quais arquivos importavam.

Hoje são 117 arquivos de teste unitário e 24 de navegador (201 testes de navegador), escritos por pessoas e por agentes. Sem um mapa, um teste novo pode ficar fora de qualquer execução por área sem ninguém perceber.

## Decisão

Os testes são organizados em áreas num mapa único, `tests/areas.ts`. Cada área lista os seus arquivos de Vitest e de Playwright. São 8 hoje: `home`, `catalogo`, `fluxos`, `jornadas`, `telas-largas`, `navegacao`, `conteudo` e `arquitetura`. O Playwright gera um projeto por área a partir do mapa, e `npm run test:area -- <área>` roda só aquela área (`--unit` ou `--browser` restringe). Um teste falha quando um arquivo de teste não pertence a nenhuma área ou pertence a mais de uma. Os specs de medição ficam fora da execução padrão e só rodam com `KIT_MEDIR=1`. Quem muda uma parte roda a área dela; a CI roda a suíte completa em todo PR.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Suíte única, sem divisão | Descartada: lenta para o ciclo de quem muda uma parte, e quebrada pelos specs de medição. |
| B. Só convenção de pastas (`tests/<área>/`) | Descartada: implícita, sem garantia de que um arquivo novo caia numa área, e os specs de navegador ficam todos em `tests/browser/`. |
| C. Marcas no nome do teste (`@fluxos`), filtradas por grep | Descartada: esquecer a marca tira o teste da área sem aviso, e nada impede um teste em duas áreas. |
| D. Mapa explícito com teste de cobertura | Escolhida: um lugar só diz o que cada área cobre, e o teste garante que nenhum arquivo fique de fora. |

## Consequências

- O ciclo local é curto: a regra de rodar a área afetada está no `AGENTS.md`, para pessoas e agentes.
- Teste novo precisa entrar no mapa no mesmo PR, senão `tests/areas.test.ts` falha.
- A CI roda a suíte inteira, cerca de 8 minutos por PR com o job de navegador. Rodar só as áreas afetadas é a DT-01, que segue com prioridade média, para uma otimização posterior.
- Medição de desempenho é separada de teste: os specs de medição não têm limite verificado e não bloqueiam o PR.
- Na Fase 4, as áreas passam a seguir os contextos do ADR 0008 (`flows`, `catalog`, `journeys` e `common`, mais a experiência), e `telas-largas`, que é uma funcionalidade e não um domínio, é distribuída nas áreas a que pertence.

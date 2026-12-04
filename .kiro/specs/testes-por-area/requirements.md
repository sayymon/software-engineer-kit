# Requirements: testes por área

Estado: concluída em 2026-11-29 (PR #17).

## Objetivo

Rodar só os testes da parte do site que mudou, com a mesma confiança da suíte completa. Hoje `npm test` (Vitest) leva cerca de 35 s e `npm run test:browser` (Playwright) não chega a começar: os specs de `tests/browser/spike/` exigem pacotes instalados fora do repositório. A suíte de navegador sem eles leva cerca de 3 min, e `performance.spec.ts` regrava `docs/registros/spikes/fluxos/baseline.json` a cada execução.

## Requisitos

### 1. Suíte padrão que roda
- THE `npm run test:browser` SHALL rodar sem pacotes externos: os specs de `spike/` e `performance.spec.ts` (medição, sem limite verificado) SHALL ficar fora da execução padrão.
- WHEN `KIT_MEDIR=1` THE Playwright SHALL incluir esses specs no projeto `medicao`.

### 2. Áreas
- THE repositório SHALL ter um mapa único de áreas de teste (`tests/areas.ts`): `home`, `catalogo`, `fluxos`, `jornadas`, `navegacao` e `conteudo`, cada uma com seus arquivos de Vitest e de Playwright.
- THE Playwright SHALL ter um projeto por área, gerado do mapa.
- THE `npm run test:area -- <área>` SHALL rodar o Vitest e o Playwright da área; `--unit` ou `--browser` restringe a um dos dois; sem área, SHALL listar as áreas e o que cada uma cobre.
- THE build SHALL continuar a cargo de quem roda (`npm run build`), como hoje.

### 3. Nenhum teste fora do mapa
- THE Vitest SHALL ter um teste que falha quando um arquivo de teste não pertence a nenhuma área, ou pertence a mais de uma.
- THE arquivos que misturam áreas SHALL ser divididos (os testes da spec `palco-nas-paginas`).

### 4. Fora do escopo
- Rodar no CI só as áreas afetadas pelo PR fica registrado em `docs/registros/dividas-tecnicas.md`.

# Implementation Plan

Começar só depois da revisão de requirements e design.

## Tasks

### Fase 1: Listagens
- [x] 1.1 Mapa de palco por tipo de rota em `Base.astro` e `PalcoDeFundo.astro`. _Requirement 1.1, 5.1_
- [x] 1.2 Listagens sem grupos por letra, com cartões do Catálogo e contagem. _Requirement 1.2, 1.3, 1.6_
- [x] 1.3 Busca local e link "Abrir no Catálogo". _Requirement 1.4, 1.5_

### Fase 2: Mapas
- [x] 2.1 Rota `hubs` e listagem agrupada por camada. _Requirement 2_

### Fase 3: 404
- [x] 3.1 Extrair `layoutDoTitulo` de `home/palco.ts` e usar na home. _Requirement 3.1_
- [x] 3.2 `404.astro` com idioma pelo endereço e versão estática. _Requirement 3_
- [x] 3.3 Servidor de testes responde `404.html`. _Requirement 3.4_

### Fase 4: Jornadas
- [x] 4.1 Palco e classes do Catálogo em `renderJourneys`, ilha por `data-*`. _Requirement 4_

### Fase 6: Fluxos
- [x] 6.1 `home/icones.ts`, `chipsDeDemanda` e parâmetro `tipos` em `criarTermos`. _Requirement 6.2, 6.3_
- [x] 6.2 `renderFluxos`, palco `fluxos` e `fluxos/palco.ts`. _Requirement 6.1, 6.2, 6.4, 6.5_
- [x] 6.3 Testes unitários e de navegador. _Requirement 6_

### Fase 5: Verificação
- [x] 5.1 Vitest e Playwright novos e atualizados; `validate`, `test`, `build`, `smoke`, navegador. _Requirement 5_

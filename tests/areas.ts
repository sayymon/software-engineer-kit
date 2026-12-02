// SPDX-License-Identifier: MIT
// Test areas (spec testes-por-area): which unit tests (Vitest) and browser specs (Playwright) cover each part of the site.
// `npm run test:area -- <área>` runs one area; playwright.config.ts makes one project per area; tests/areas.test.ts fails
// when a test file belongs to no area or to more than one.
//
// `unit`: Vitest filters, a file path or a folder ending in `/` (the filter is a substring of the path).
// `browser`: file names under tests/browser.

export interface AreaDeTeste {
  descricao: string;
  unit: readonly string[];
  browser: readonly string[];
}

export const AREAS_DE_TESTE = {
  home: {
    descricao: 'Home imersiva e ecossistema 3D',
    unit: ['tests/home/', 'tests/ecossistema/'],
    browser: ['home.spec.ts', 'ecossistema.spec.ts'],
  },
  catalogo: {
    descricao: 'Área Catálogo: ilha, facetas, API do catálogo e decisor',
    unit: ['tests/catalog-app/', 'tests/facets/', 'tests/site/catalog-api.test.ts', 'tests/decisor.test.ts'],
    browser: ['catalogo-area.spec.ts'],
  },
  fluxos: {
    descricao: 'Área Fluxos: cena, página de demanda, diagrama, modal de playbook e Mermaid',
    unit: [
      'tests/flow-app/',
      'tests/flow-graph/',
      'tests/flows/',
      'tests/mermaid-parity/',
      'tests/vendor/',
      'tests/site/flow-api.test.ts',
      'tests/site/mermaid-esm.test.ts',
      'tests/site/fluxos-cena.test.ts',
    ],
    browser: [
      'fluxos-cena.spec.ts',
      'demanda.spec.ts',
      'flow-ilha.spec.ts',
      'demanda-troca.spec.ts',
      'diagrama-ids.spec.ts',
      'diagrama-interacao.spec.ts',
      'entradas-saidas.spec.ts',
      'expansao-progressiva.spec.ts',
      'experiencia-fluxo.spec.ts',
      'label-overlap.spec.ts',
      'mermaid-carga.spec.ts',
      'modal-playbook.spec.ts',
      'nucleo-engenheiro.spec.ts',
      'ordem-views.spec.ts',
      'perspectiva.spec.ts',
      'subtarefas.spec.ts',
    ],
  },
  jornadas: {
    descricao: 'Área Jornadas: ilha, cartões e certificações',
    unit: ['tests/jornadas-app/', 'tests/site/jornadas.test.ts'],
    browser: ['jornadas.spec.ts'],
  },
  'telas-largas': {
    descricao: 'Telas largas, título da nota e som ambiente',
    unit: ['tests/telas-largas/'],
    browser: ['telas-largas.spec.ts'],
  },
  arquitetura: {
    descricao: 'Organização do repositório: índice das specs e regras de arquitetura',
    unit: ['tests/arquitetura/'],
    browser: [],
  },
  navegacao: {
    descricao: 'Menu das Áreas, rotas, listagens, mapas e 404',
    unit: ['tests/site/areas.test.ts', 'tests/site/rotas.test.ts', 'tests/site/listagens.test.ts', 'tests/site/notas-diagrama.test.ts'],
    browser: ['areas-menu.spec.ts', 'listagens.spec.ts'],
  },
  conteudo: {
    descricao: 'Conteúdo, esquemas, ids, guia, governança, licenças, termos, i18n e validate',
    unit: [
      'tests/content/',
      'tests/schema/',
      'tests/ids/',
      'tests/guide/',
      'tests/governance/',
      'tests/licenses/',
      'tests/terms/',
      'tests/wikilinks/',
      'tests/i18n/',
      'tests/validate.test.ts',
      'tests/nivel.test.ts',
      'tests/areas.test.ts',
      'private/tests/',
    ],
    browser: [],
  },
} as const satisfies Record<string, AreaDeTeste>;

export type NomeDaArea = keyof typeof AREAS_DE_TESTE;

/**
 * Measurement specs, out of the default run: the spikes need packages installed outside the repository and
 * performance.spec.ts rewrites docs/spike-fluxos/baseline.json. `KIT_MEDIR=1` adds them as the `medicao` project.
 */
export const MEDICAO: readonly string[] = ['spike/*.spec.ts', 'performance.spec.ts'];

// SPDX-License-Identifier: MIT
// DT-01: a pull request runs only the browser areas its changed files can affect.
import { describe, expect, it } from 'vitest';
import { areasAfetadas, lerGrafo } from '../../tools/test-area/afetadas';
import { AREAS_DE_TESTE } from '../areas';

describe('areasAfetadas', () => {
  it('runs nothing when only content, docs or specs change, as before', () => {
    expect(areasAfetadas(['content/guide/demandas/bug.yaml', 'docs/registros/dividas-tecnicas.md', '.kiro/specs/README.md'])).toEqual([]);
    expect(areasAfetadas([])).toEqual([]);
  });

  it('maps the code of a context to its area and to the areas whose context imports it, directly or not', () => {
    const grafo = { experience: ['catalog'], catalog: ['flows'], flows: ['catalog'], journeys: [] };
    expect(areasAfetadas(['site/src/journeys/client/x.ts'], grafo)).toEqual(['journeys']);
    expect(areasAfetadas(['site/src/experience/home/main.ts'], grafo)).toEqual(['experience']);
    expect(areasAfetadas(['lib/catalog/schema/tabela.ts'], grafo)).toEqual(['experience', 'catalog', 'flows']);
    expect(areasAfetadas(['site/src/flows/client/palco.ts'], grafo)).toEqual(['experience', 'catalog', 'flows']);
    expect(areasAfetadas(['site/src/experience/home/main.ts', 'lib/journeys/x.ts'], grafo)).toEqual(['experience', 'journeys']);
  });

  it('reads the import graph between contexts from the repository', () => {
    const grafo = lerGrafo();
    expect(Object.keys(grafo).sort()).toEqual(['catalog', 'experience', 'flows', 'journeys']);
    // The flows island reads the catalog and the catalog links the flows (checked on 2026-12-07); the home reads the catalog.
    expect(grafo.catalog).toContain('flows');
    expect(grafo.flows).toContain('catalog');
    expect(grafo.experience).toContain('catalog');
    // A context in the graph only lists other contexts.
    for (const [contexto, importa] of Object.entries(grafo)) expect(importa).not.toContain(contexto);
  });

  it('maps a browser spec to the area that lists it', () => {
    expect(areasAfetadas(['tests/browser/perspectiva.spec.ts'], {})).toEqual(['flows']);
    expect(areasAfetadas(['tests/browser/mcp-pagina.spec.ts'], {})).toEqual(['mcp']);
  });

  it('maps the sek-mcp package to the mcp area, whose page reads the tool catalog of the package', () => {
    expect(areasAfetadas(['mcp/src/catalog.ts'], {})).toEqual(['mcp']);
    expect(areasAfetadas(['mcp/package.json'], {})).toEqual(['mcp']);
    expect(areasAfetadas(['tests/browser/home.spec.ts', 'tests/browser/jornadas.spec.ts'])).toEqual(['experience', 'journeys']);
  });

  it('runs every area when a shared part changes', () => {
    const todas = Object.entries(AREAS_DE_TESTE)
      .filter(([, a]) => a.browser.length > 0)
      .map(([n]) => n);
    for (const arquivo of [
      'site/src/common/palco/termos.ts',
      'site/src/layouts/Base.astro',
      'site/src/pages/[locale]/[...slug].astro',
      'site/src/notas.ts',
      'site/astro.config.mjs',
      'lib/common/schema/common.ts',
      'lib/kit/index.ts',
      'schema/json/nota.json',
      'config/site.json',
      'tests/areas.ts',
      'tests/browser/serve.ts',
      'tests/browser/helpers/abrir.ts',
      'tools/site/x.ts',
      'tools/preview/abrir.ts',
      'tools/test-area/afetadas.ts',
      'package.json',
      'package-lock.json',
      'playwright.config.ts',
      'tsconfig.json',
      '.github/workflows/pr.yml',
    ])
      expect(areasAfetadas([arquivo]), arquivo).toEqual(todas);
  });

  it('runs nothing for a measurement spec, which is out of the default run', () => {
    expect(areasAfetadas(['tests/browser/performance.spec.ts', 'tests/browser/spike/x.spec.ts'])).toEqual([]);
    // Every dot of the glob is escaped, not just the first (CodeQL js/incomplete-sanitization).
    expect(areasAfetadas(['tests/browser/spike/a.b.c.spec.ts'], {})).toEqual([]);
    expect(areasAfetadas(['tests/browser/performanceXspec.ts'], {})).toEqual(
      Object.entries(AREAS_DE_TESTE)
        .filter(([, a]) => a.browser.length > 0)
        .map(([n]) => n),
    );
  });
});

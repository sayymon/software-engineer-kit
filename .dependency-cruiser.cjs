// SPDX-License-Identifier: MIT
// Import boundaries of the repository (spec arquitetura-e-organizacao, design section 2, task 1.4).
// The `deps` check of `npm run validate` fails on `error` violations and only counts `warn` ones (report mode).
// Every rule is an error since task 4.6: the code follows all of them, and a new violation fails the validate.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'lib-puro',
      comment: 'lib/ is shared domain code: it never imports the site or the tooling.',
      severity: 'error',
      from: { path: '^lib/' },
      to: { path: '^(site|tools)/' },
    },
    {
      name: 'navegador-sem-node',
      comment: 'Code that runs in the browser (client/ of a context) does not import Node built-ins.',
      severity: 'error',
      from: { path: ['^site/src/[^/]+/client/', '^site/src/experience/[^/]+/client/'] },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'contexto-por-api',
      comment: 'A context imports another context only through its index.ts (ADR 0008). The same context in lib/ and site/src/ is one context. navegador.ts is the light entry for browser code.',
      severity: 'error',
      from: { path: '^(lib|site/src)/(flows|catalog|journeys|experience)/' },
      to: {
        path: '^(lib|site/src)/(flows|catalog|journeys|experience)/',
        pathNot: ['^(lib|site/src)/$2/', '^(lib|site/src)/(flows|catalog|journeys|experience)/(index|navegador)\\.ts$'],
      },
    },
    {
      name: 'common-sem-contexto',
      comment: 'lib/common is shared by every context, so it never imports a context or the composition root (ADR 0008).',
      severity: 'error',
      from: { path: '^lib/common/' },
      to: { path: '^lib/(flows|catalog|journeys|experience|kit)/' },
    },
    {
      name: 'site-common-sem-contexto',
      comment: 'site/src/common is shared by the site contexts, so it never imports one of them (ADR 0008).',
      severity: 'error',
      from: { path: '^site/src/common/' },
      to: { path: '^site/src/(flows|catalog|journeys|experience)/' },
    },
    {
      name: 'contexto-sem-kit',
      comment: 'Only the site, tools, tests and the experience use lib/kit, the composition root; a domain context or lib/common never does.',
      severity: 'error',
      from: { path: '^lib/(flows|catalog|journeys|common)/' },
      to: { path: '^lib/kit/' },
    },
    {
      name: 'lib-por-alias',
      comment: 'site, tools and tests import lib through @lib, never by a relative path (also tests/arquitetura/imports-de-lib.test.ts).',
      severity: 'error',
      from: { path: '^(site|tools|tests)/' },
      to: { path: '^lib/', dependencyTypes: ['local'] },
    },
    {
      name: 'sem-framework-de-ui',
      comment: 'Islands are plain TypeScript, without a UI framework (ADR 0002). A framework only comes in through a new ADR.',
      severity: 'error',
      from: { path: '^(lib|site)/' },
      to: { path: '^(node_modules/)?(react|react-dom|preact|vue|svelte|solid-js|@angular/[^/]+|@astrojs/(react|preact|vue|svelte|solid-js))(/|$)' },
    },
    {
      name: 'sem-ciclo',
      comment: 'No import cycle that exists at run time.',
      severity: 'error',
      from: {},
      to: { circular: true, viaOnly: { dependencyTypesNot: ['type-only'] } },
    },
    {
      name: 'sem-ciclo-de-tipo',
      comment: 'Cycles made of import type vanish at run time but still couple the modules: move the shared types to their own file.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: ['^tests/fixtures/', '^tests/guide/(expected|cases)/', '^site/dist', '^site/\\.astro/'] },
    tsConfig: { fileName: 'tsconfig.json' },
    parser: 'swc',
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { extensions: ['.ts', '.mts', '.js', '.mjs', '.json', '.d.ts'] },
  },
};

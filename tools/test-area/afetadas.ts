// SPDX-License-Identifier: MIT
// DT-01: which browser areas of tests/areas.ts a pull request can affect, from its changed files.
// `git diff --name-only <base> HEAD | npx tsx tools/test-area/afetadas.ts` prints the Playwright project names, one per
// line; nothing means the browser suite has nothing to run.
//
// A context folder (site/src/<area>/ or lib/<area>/) reaches its own area and every area whose context imports it,
// directly or not: the import boundaries (ADR 0008) let a context use another through its index.ts. The import graph is
// read from the repository, so a new import between contexts is followed without editing this file. A shared part
// reaches every area. Content, docs and specs reach none, as the browser job already skipped them.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';
import { AREAS_DE_TESTE, MEDICAO } from '../../tests/areas';

const AREAS_DO_NAVEGADOR: readonly string[] = Object.entries(AREAS_DE_TESTE)
  .filter(([, area]) => area.browser.length > 0)
  .map(([nome]) => nome);

/**
 * Contexts with their own code folders. `common` names both a test area and the shared code every area imports; `mcp` has
 * its code in the package folder mcp/, outside site/ and lib/.
 */
const CONTEXTOS = AREAS_DO_NAVEGADOR.filter((nome) => nome !== 'common' && nome !== 'mcp');

/** Paths that every browser area depends on. */
const COMPARTILHADO =
  /^(site\/|lib\/|schema\/|config\/|tests\/browser\/|tests\/areas\.ts$|tools\/(site|preview|test-area)\/|package(-lock)?\.json$|playwright\.config\.ts$|tsconfig\.json$|\.github\/workflows\/pr\.yml$)/;

/** Context to the contexts it imports, read from the import specifiers of its files. */
export type GrafoDeContextos = Readonly<Record<string, readonly string[]>>;

function arquivos(pasta: string): string[] {
  try {
    return readdirSync(pasta, { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(ts|astro|mjs)$/.test(f))
      .map((f) => join(pasta, f));
  } catch {
    return [];
  }
}

export function lerGrafo(raiz = '.'): GrafoDeContextos {
  const grafo: Record<string, string[]> = {};
  for (const contexto of CONTEXTOS) {
    const importa = new Set<string>();
    for (const base of [`site/src/${contexto}`, `lib/${contexto}`])
      for (const arquivo of arquivos(join(raiz, base))) {
        const texto = readFileSync(arquivo, 'utf8');
        for (const m of texto.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
          const spec = m[1];
          const alvo = spec.startsWith('@lib/')
            ? `lib/${spec.slice(5)}`
            : spec.startsWith('.')
              ? posix.normalize(posix.join(dirname(relative(raiz, arquivo)).split(sep).join('/'), spec))
              : null;
          if (!alvo) continue;
          for (const outro of CONTEXTOS)
            if (outro !== contexto && (alvo.startsWith(`lib/${outro}/`) || alvo === `lib/${outro}` || alvo.startsWith(`site/src/${outro}/`)))
              importa.add(outro);
        }
      }
    grafo[contexto] = [...importa].sort();
  }
  return grafo;
}

/** A measurement glob such as `spike/*.spec.ts` as a regular expression: every special character escaped, `*` one path segment. */
function globParaRegex(glob: string): RegExp {
  return new RegExp(`^${glob.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]+')}$`);
}

/** The context and every context that imports it, directly or through others. */
function comDependentes(contexto: string, grafo: GrafoDeContextos): string[] {
  const alcancados = new Set([contexto]);
  for (let mudou = true; mudou; ) {
    mudou = false;
    for (const [quem, importa] of Object.entries(grafo))
      if (!alcancados.has(quem) && importa.some((c) => alcancados.has(c))) {
        alcancados.add(quem);
        mudou = true;
      }
  }
  return [...alcancados];
}

function areaDoArquivo(arquivo: string, grafo: GrafoDeContextos): string[] | 'todas' | null {
  const contexto = /^(?:site\/src|lib)\/([^/]+)\//.exec(arquivo)?.[1];
  if (contexto && CONTEXTOS.includes(contexto)) return comDependentes(contexto, grafo);
  // The MCP page of the site reads tool names and descriptions from the package (spec servidor-mcp, task 16).
  if (arquivo.startsWith('mcp/')) return ['mcp'];
  const spec = /^tests\/browser\/(.+\.spec\.ts)$/.exec(arquivo)?.[1];
  if (spec) {
    const donas = AREAS_DO_NAVEGADOR.filter((nome) => (AREAS_DE_TESTE[nome as keyof typeof AREAS_DE_TESTE].browser as readonly string[]).includes(spec));
    if (donas.length) return donas;
    const medicao = MEDICAO.some((padrao) => globParaRegex(padrao).test(spec));
    return medicao ? null : 'todas';
  }
  return COMPARTILHADO.test(arquivo) ? 'todas' : null;
}

/** Browser areas (Playwright projects) the changed files can affect, in the order of tests/areas.ts. */
export function areasAfetadas(mudados: readonly string[], grafo: GrafoDeContextos = lerGrafo()): string[] {
  const afetadas = new Set<string>();
  for (const arquivo of mudados) {
    const r = areaDoArquivo(arquivo.trim(), grafo);
    if (r === 'todas') return [...AREAS_DO_NAVEGADOR];
    for (const nome of r ?? []) afetadas.add(nome);
  }
  return AREAS_DO_NAVEGADOR.filter((nome) => afetadas.has(nome));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const mudados = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  for (const nome of areasAfetadas(mudados)) console.log(nome);
}

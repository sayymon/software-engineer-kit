// SPDX-License-Identifier: MIT
// The component map (docs/arquitetura/componentes.md) lists every context and shared module of lib/ and site/src/
// (spec arquitetura-e-organizacao, Requirement 4): a new folder or module that is not in the map fails here.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(__dirname, '..', '..');
const mapa = readFileSync(join(raiz, 'docs/arquitetura/componentes.md'), 'utf8');

/** Text of the `## <titulo>` section, up to the next `## `. */
function secao(titulo: string): string {
  const inicio = mapa.indexOf(`\n## ${titulo}\n`);
  if (inicio < 0) throw new Error(`seção ausente no mapa: ${titulo}`);
  const fim = mapa.indexOf('\n## ', inicio + 1);
  return mapa.slice(inicio, fim < 0 ? undefined : fim);
}

/** Every `code` span of a text. */
const codigos = (texto: string): string[] => [...texto.matchAll(/`([^`\n]+)`/g)].map((m) => m[1] as string);

/** Folders and modules of a directory, without type declarations. */
const componentes = (dir: string): string[] =>
  readdirSync(join(raiz, dir), { withFileTypes: true })
    .filter((e) => e.isDirectory() || (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')))
    .map((e) => (e.isDirectory() ? `${e.name}/` : e.name));

/** A component is in the section when a code span starts with its path (`common/`, `experience/home/`, `notas.ts`). */
function noMapa(texto: string, caminho: string): boolean {
  const pasta = caminho.endsWith('/') ? caminho.slice(0, -1) : undefined;
  return codigos(texto).some(
    (c) => c === caminho || c.startsWith(caminho) || (pasta !== undefined && (c === pasta || c.startsWith(`${pasta}/`) || c.startsWith(`${pasta}{`))),
  );
}

describe('component map', () => {
  const casos: Array<[string, string, string]> = [
    ...componentes('lib').map((c): [string, string, string] => ['`lib/`', 'lib', c]),
    ...componentes('lib/experience').map((c): [string, string, string] => ['`lib/`', 'lib', `experience/${c}`]),
    ...componentes('site/src').map((c): [string, string, string] => ['`site/src/`', 'site/src', c]),
    ...componentes('site/src/experience').map((c): [string, string, string] => ['`site/src/`', 'site/src', `experience/${c}`]),
  ];

  it.each(casos)('section %s lists %s/%s', (titulo, _dir, caminho) => {
    expect(noMapa(secao(titulo), caminho)).toBe(true);
  });
});

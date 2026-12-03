// SPDX-License-Identifier: MIT
// Imports of lib/ go through the @lib alias (spec arquitetura-e-organizacao, Requirement 2): a relative path such as
// '../../../lib/x' breaks when a file moves, and the folder reorganization of phase 4 moves hundreds of them.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ESTE_ARQUIVO = fileURLToPath(import.meta.url);
const PASTAS = ['site/src', 'tools', 'tests'];
const EXTENSOES = /\.(ts|mts|astro)$/;
const RELATIVO_PARA_LIB = /(?:from|import\()\s*['"]((?:\.\.\/)+lib\/[^'"]*)['"]/g;

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (nome === 'node_modules' || nome.startsWith('.')) return [];
    return statSync(caminho).isDirectory() ? arquivos(caminho) : EXTENSOES.test(nome) ? [caminho] : [];
  });
}

/** Relative imports that resolve into the root lib/ folder, as `file: path`. */
function importsRelativosDeLib(texto: string): string[] {
  return [...texto.matchAll(RELATIVO_PARA_LIB)].map((m) => m[1]!);
}

describe('imports de lib', () => {
  it('detects a relative import and ignores the alias', () => {
    expect(importsRelativosDeLib("import { a } from '../../lib/schema';\nimport { b } from '@lib/common/ids';\nconst c = await import('../lib/x');")).toEqual([
      '../../lib/schema',
      '../lib/x',
    ]);
  });

  it('site, tools and tests import lib only through @lib', () => {
    const achados = PASTAS.flatMap((p) => arquivos(join(ROOT, p)))
      .filter((f) => f !== ESTE_ARQUIVO) // its own examples are strings, not imports
      .flatMap((f) => importsRelativosDeLib(readFileSync(f, 'utf8')).map((i) => `${relative(ROOT, f)}: ${i}`));
    expect(achados).toEqual([]);
  });
});

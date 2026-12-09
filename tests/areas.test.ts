// SPDX-License-Identifier: MIT
// spec testes-por-area, Requirement 3: every test file belongs to exactly one area of tests/areas.ts (or, for browser specs,
// to the measurement set), so `npm run test:area` never skips a test without anyone noticing.
import { existsSync, readdirSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AREAS_DE_TESTE, MEDICAO, NOMES_ANTIGOS } from './areas';

const root = join(__dirname, '..');

function arquivos(dir: string, fim: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith(fim) && !f.split(sep).includes('node_modules'))
    .map((f) => relative(root, join(dir, f)).split(sep).join('/'));
}

const areas = Object.entries(AREAS_DE_TESTE);
/** The same rule of Vitest filters: a substring of the file path. */
const areasDoUnit = (arquivo: string) => areas.filter(([, a]) => a.unit.some((filtro) => arquivo.includes(filtro))).map(([n]) => n);
const naMedicao = (spec: string) => MEDICAO.some((m) => (m.endsWith('*.spec.ts') ? spec.startsWith(m.slice(0, -'*.spec.ts'.length)) : spec === m));

describe('test areas (spec testes-por-area)', () => {
  const unit = [...arquivos(join(root, 'tests'), '.test.ts'), ...arquivos(join(root, 'private', 'tests'), '.test.ts')];
  const browser = arquivos(join(root, 'tests', 'browser'), '.spec.ts').map((f) => posix.relative('tests/browser', f));

  it('finds the test files', () => {
    expect(unit.length).toBeGreaterThan(50);
    expect(browser.length).toBeGreaterThan(10);
  });

  it.each(unit)('unit test %s is in exactly one area', (arquivo) => {
    expect(areasDoUnit(arquivo)).toHaveLength(1);
  });

  it.each(browser)('browser spec %s is in exactly one area or in the measurement set', (spec) => {
    const donos = areas.filter(([, a]) => (a.browser as readonly string[]).includes(spec)).map(([n]) => n);
    expect(donos.length + (naMedicao(spec) ? 1 : 0)).toBe(1);
  });

  it('every listed browser spec exists', () => {
    for (const [, a] of areas) for (const spec of a.browser) expect(browser).toContain(spec);
  });

  it('every old area name points to an area and is not a current name', () => {
    for (const [antigo, atual] of Object.entries(NOMES_ANTIGOS)) {
      expect(Object.hasOwn(AREAS_DE_TESTE, atual), antigo).toBe(true);
      expect(Object.hasOwn(AREAS_DE_TESTE, antigo), antigo).toBe(false);
    }
  });
});

// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { classificar, descrever } from '../../tools/validate/checks/deps';

const v = (name: string, severity: string, from: string, to: string, cycle?: string[]) => ({
  rule: { name, severity },
  from,
  to,
  cycle: cycle?.map((n) => ({ name: n })),
});

describe('check deps', () => {
  it('fails only on error violations and counts warnings per rule', () => {
    const r = classificar([
      v('lib-puro', 'error', 'lib/a.ts', 'site/src/b.ts'),
      v('sem-ciclo', 'warn', 'lib/a.ts', 'lib/b.ts'),
      v('sem-ciclo', 'warn', 'lib/c.ts', 'lib/d.ts'),
    ]);
    expect(r.erros).toEqual(['lib-puro: lib/a.ts -> site/src/b.ts']);
    expect(r.avisos).toEqual({ 'sem-ciclo': 2 });
  });

  it('shows the whole path of a cycle', () => {
    expect(descrever(v('sem-ciclo', 'warn', 'a.ts', 'b.ts', ['b.ts', 'a.ts']))).toBe('sem-ciclo: a.ts -> b.ts -> a.ts');
  });
});

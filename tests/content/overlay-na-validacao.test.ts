// SPDX-License-Identifier: MIT
// The validate context lists overlays with the same `/` relPath as the pt-BR entities, so the `ids` check finds the
// source of an overlay on Windows too (it failed with `\` when the kit got its first overlay, spec estudo-e-projeto-impossivel).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ids } from '../../tools/validate/checks/ids';
import { createContext } from '../../tools/validate/context';

const NOTA = '---\nid: nota_de_teste\ntipo: abordagem\nnome: Nota de teste\n---\nCorpo.\n';
const OVERLAY = '---\nid: nota_de_teste\ntipo: abordagem\nsource_hash: x\nnome: Test note\n---\nBody.\n';

function repo(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'kit-overlay-'));
  for (const [locale, texto] of [
    ['pt-BR', NOTA],
    ['en', OVERLAY],
  ]) {
    const pasta = join(raiz, 'content', locale, 'fundamentals', 'area');
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, 'nota_de_teste.md'), texto);
  }
  return raiz;
}

describe('overlays no validate', () => {
  it('o relPath do overlay usa / em qualquer sistema', () => {
    expect(createContext(repo()).overlays().map((o) => o.relPath)).toEqual(['fundamentals/area/nota_de_teste.md']);
  });

  it('o check ids acha a fonte pt-BR do overlay numa subpasta', async () => {
    const r = await ids.run(createContext(repo()));
    expect(r.problems).not.toContainEqual(expect.stringContaining('overlay has no pt-BR source'));
  });
});

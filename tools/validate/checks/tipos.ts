// SPDX-License-Identifier: MIT
// Type check of the repository (spec arquitetura-e-organizacao, Requirement 2): `tsc --noEmit` on the root project
// (lib, tools, tests and the site folders it includes) and on the site project (all of site/src, with the Astro types).
// The build does not type check, so without this a type error ships silently.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fail, na, ok, type Check } from '../types';

/** Projects checked, relative to the root. */
export const PROJETOS = ['.', 'site'] as const;

export const tipos: Check = {
  name: 'tipos',
  description: 'tsc --noEmit passes on the root and site projects',
  run(ctx) {
    // The package entry runs under the current node, not the `.bin` shim, which Windows cannot spawn without a shell.
    const tsc = join(ctx.root, 'node_modules/typescript/bin/tsc');
    if (!existsSync(tsc)) return na('typescript not installed');
    const projetos = PROJETOS.filter((p) => existsSync(join(ctx.root, p, 'tsconfig.json')));
    if (projetos.length === 0) return na('no tsconfig.json');
    const problemas: string[] = [];
    for (const p of projetos) {
      const r = spawnSync(process.execPath, [tsc, '--noEmit', '-p', p], { cwd: ctx.root, encoding: 'utf8' });
      if (r.status === 0) continue;
      const erros = `${r.stdout}${r.stderr}`.split('\n').filter((l) => l.includes('error TS'));
      problemas.push(...(erros.length ? erros.map((e) => `${p}: ${e.trim()}`) : [`${p}: tsc saiu com ${r.status}`]));
    }
    return problemas.length ? fail(problemas) : ok(`${projetos.length} projeto(s) sem erro de tipo`);
  },
};

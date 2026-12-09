// SPDX-License-Identifier: MIT
// Import boundaries (spec arquitetura-e-organizacao, Requirement 2, task 1.4): runs dependency-cruiser with the rules of
// .dependency-cruiser.cjs. `error` violations fail; `warn` violations are only counted (report mode) and listed by
// `npm run deps`. TypeScript 7.0 has no compiler API, so the config uses the swc parser.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fail, na, ok, type Check } from '../types';

/** Folders cruised, relative to the root. */
export const PASTAS = ['lib', 'site/src', 'tools', 'tests'] as const;

type Violacao = { rule: { name: string; severity: string }; from: string; to: string; cycle?: Array<{ name: string }> };

/** One line per violation: `rule: from -> to` (cycles show the whole path). */
export function descrever(v: Violacao): string {
  const caminho = v.cycle?.length ? [v.from, ...v.cycle.map((c) => c.name)].join(' -> ') : `${v.from} -> ${v.to}`;
  return `${v.rule.name}: ${caminho}`;
}

/** Splits violations by severity and counts the warnings per rule. */
export function classificar(violacoes: Violacao[]): { erros: string[]; avisos: Record<string, number> } {
  const erros: string[] = [];
  const avisos: Record<string, number> = {};
  for (const v of violacoes) {
    if (v.rule.severity === 'error') erros.push(descrever(v));
    else avisos[v.rule.name] = (avisos[v.rule.name] ?? 0) + 1;
  }
  return { erros, avisos };
}

export const deps: Check = {
  name: 'deps',
  description: 'import boundaries of .dependency-cruiser.cjs (errors fail, warnings are counted; npm run deps lists them)',
  run(ctx) {
    // The package entry runs under the current node, not the `.bin` shim, which Windows cannot spawn without a shell.
    const bin = join(ctx.root, 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs');
    const config = join(ctx.root, '.dependency-cruiser.cjs');
    if (!existsSync(bin) || !existsSync(config)) return na('dependency-cruiser or .dependency-cruiser.cjs not present');
    const pastas = PASTAS.filter((p) => existsSync(join(ctx.root, p)));
    const r = spawnSync(process.execPath, [bin, ...pastas, '--config', config, '--output-type', 'json'], {
      cwd: ctx.root,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
    });
    let saida: { summary: { violations: Violacao[]; totalCruised: number } };
    try {
      saida = JSON.parse(r.stdout);
    } catch {
      return fail([`dependency-cruiser saiu com ${r.status} sem relatório JSON`]);
    }
    const { erros, avisos } = classificar(saida.summary.violations);
    const resumo = Object.entries(avisos)
      .map(([regra, n]) => `${n} ${regra}`)
      .join(', ');
    const info = `${saida.summary.totalCruised} módulos${resumo ? `; avisos: ${resumo}` : ''}`;
    return erros.length ? fail(erros, info) : ok(info);
  },
};

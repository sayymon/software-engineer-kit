// SPDX-License-Identifier: MIT
// npm run test:area [-- <área> [--unit | --browser]]
// Runs the unit tests (Vitest) and the browser specs (Playwright) of one area of tests/areas.ts. Without an area, lists the
// areas. The browser specs test site/dist: build it first (`npm run build`).
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AREAS_DE_TESTE, NOMES_ANTIGOS, type NomeDaArea } from '../../tests/areas';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const pedido = argv.find((a) => !a.startsWith('--'));
const nome = pedido && !Object.hasOwn(AREAS_DE_TESTE, pedido) && Object.hasOwn(NOMES_ANTIGOS, pedido) ? NOMES_ANTIGOS[pedido] : pedido;
const soUnit = argv.includes('--unit');
const soBrowser = argv.includes('--browser');

function listar(): void {
  console.log('Áreas de teste (npm run test:area -- <área> [--unit | --browser]):\n');
  for (const [n, a] of Object.entries(AREAS_DE_TESTE)) {
    console.log(`  ${n.padEnd(10)} ${a.descricao}`);
    console.log(`  ${''.padEnd(10)} unit: ${a.unit.length} filtro(s), navegador: ${a.browser.length} spec(s)`);
  }
}

/** Runs the CLI of a package by its script under the current node: `npx` is a shim that Windows cannot spawn without a shell. */
function rodar(nomeDoComando: string, script: string, args: string[]): number {
  console.log(`\n> ${nomeDoComando} ${args.join(' ')}`);
  return spawnSync(process.execPath, [join(root, 'node_modules', script), ...args], { cwd: root, stdio: 'inherit' }).status ?? 1;
}

function main(): number {
  if (!nome) {
    listar();
    return 0;
  }
  if (nome !== pedido) console.log(`A área "${pedido}" agora se chama "${nome}".`);
  if (!Object.hasOwn(AREAS_DE_TESTE, nome)) {
    console.error(`Área desconhecida: ${nome}\n`);
    listar();
    return 2;
  }
  const area = AREAS_DE_TESTE[nome as NomeDaArea];
  if (!soBrowser && area.unit.length) {
    const status = rodar('vitest', 'vitest/vitest.mjs', ['run', ...area.unit]);
    if (status !== 0) return status;
  }
  if (!soUnit && area.browser.length) return rodar('playwright', '@playwright/test/cli.js', ['test', `--project=${nome}`]);
  return 0;
}

process.exit(main());

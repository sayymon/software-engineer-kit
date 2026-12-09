// SPDX-License-Identifier: MIT
// Site build: `astro build` followed by the Pagefind index. Usage: tsx tools/site/build.ts [locale]
// Without a locale both locales are built into site/dist. With a locale only that locale is built into site/dist-<locale>.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from '@lib/kit';
import { GUIA_BIBLIOTECA_DIR, copiarBibliotecaDoGuia } from './guia-biblioteca';
import { MERMAID_ESM_DIR, copiarMermaidEsm } from './mermaid-esm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const locale = process.argv[2];
if (locale !== undefined && !(LOCALES as readonly string[]).includes(locale)) {
  console.error(`unknown locale "${locale}". Use one of: ${LOCALES.join(', ')}`);
  process.exit(2);
}
const outName = locale ? `dist-${locale}` : 'dist';
const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', KIT_ROOT: root, KIT_OUT_DIR: `./${outName}`, ...(locale ? { KIT_LOCALES: locale } : {}) };
const outDir = join(root, 'site', outName);

function run(label: string, bin: string, args: string[]): void {
  console.log(`> ${label}`);
  const r = spawnSync(bin, args, { cwd: root, env, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`${label} failed (exit ${r.status ?? 'signal'})`);
    process.exit(r.status ?? 1);
  }
}

run('astro build', process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--root', join(root, 'site')]);
if (!existsSync(join(outDir, 'index.html'))) {
  console.error(`build produced no ${outName}/index.html`);
  process.exit(1);
}
const esm = copiarMermaidEsm(root, outDir);
console.log(`> mermaid ESM ${esm.versao}: ${esm.arquivos} files, ${(esm.bytes / 1024).toFixed(0)} KiB copied to ${outName}/${MERMAID_ESM_DIR}`);
const guia = await copiarBibliotecaDoGuia(root, outDir);
console.log(`> SEK AI Bot library: ${guia.arquivos} files, ${(guia.bytes / 1048576).toFixed(1)} MiB copied to ${outName}/${GUIA_BIBLIOTECA_DIR}`);
// The package entry runs under the current node, not the `.bin` shim, which Windows cannot spawn without a shell.
run('pagefind index', process.execPath, [join(root, 'node_modules/pagefind/lib/runner/bin.cjs'), '--site', outDir]);
console.log(`built ${outName}${locale ? ` (${locale})` : ' (all locales)'}`);

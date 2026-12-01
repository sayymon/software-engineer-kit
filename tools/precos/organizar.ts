// SPDX-License-Identifier: MIT
// npm run precos:organizar [-- --dry-run]
// Moves each price file to where the layout puts it (lib/content/precos-layout.ts) and removes empty folders.
import { mkdirSync, readFileSync, readdirSync, renameSync, rmdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { arquivosDePrecos, tabelaRows } from '../../lib/content/site';
import { caminhosEsperados, produtosDoCatalogo } from '../../lib/content/precos-layout';
import { createContext } from '../validate/context';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ctx = createContext(root);
const base = join(ctx.contentRoot, 'data/precos');
const seco = process.argv.includes('--dry-run');

const catalogo = produtosDoCatalogo(ctx.source().entities, tabelaRows(ctx.contentRoot));
const atuais = new Map<string, string>();
for (const rel of arquivosDePrecos(ctx.contentRoot)) {
  atuais.set((JSON.parse(readFileSync(join(base, rel), 'utf8')) as { produto: string }).produto, rel);
}
const esperados = caminhosEsperados(catalogo, [...atuais.keys()]);

let movidos = 0;
for (const [produto, rel] of atuais) {
  const certo = esperados.get(produto);
  if (!certo || certo === rel) continue;
  movidos++;
  if (seco) continue;
  mkdirSync(dirname(join(base, certo)), { recursive: true });
  renameSync(join(base, rel), join(base, certo));
}

function podar(dir: string): void {
  for (const nome of readdirSync(dir)) {
    const sub = join(dir, nome);
    if (!statSync(sub).isDirectory()) continue;
    podar(sub);
    if (readdirSync(sub).length === 0) rmdirSync(sub);
  }
}
if (!seco) podar(base);
console.log(`${seco ? 'would move' : 'moved'} ${movidos} of ${atuais.size} price files`);

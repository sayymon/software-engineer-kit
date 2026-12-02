// SPDX-License-Identifier: MIT
// Usage: tsx tools/migrate-attrs/index.ts [--aplicar]. Without --aplicar nothing is written.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { migrarNota } from './migrar';

const raiz = join(import.meta.dirname, '../..');
const aplicar = process.argv.includes('--aplicar');
const contagem = new Map<string, number>();
let notas = 0;
for (const locale of readdirSync(join(raiz, 'content'), { withFileTypes: true })) {
  if (!locale.isDirectory() || !['pt-BR', 'en'].includes(locale.name)) continue;
  const base = join(raiz, 'content', locale.name);
  for (const rel of readdirSync(base, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.md'))
    .sort()) {
    const arquivo = join(base, rel);
    const { texto, mudancas } = migrarNota(readFileSync(arquivo, 'utf8'));
    if (!mudancas.length) continue;
    notas++;
    for (const x of mudancas) contagem.set(x, (contagem.get(x) ?? 0) + 1);
    if (aplicar) writeFileSync(arquivo, texto);
    else if (process.argv.includes('--listar')) console.log(`${relative(raiz, arquivo)}: ${mudancas.join(', ')}`);
  }
}
for (const [mudanca, n] of [...contagem].sort()) console.log(`${String(n).padStart(5)}  ${mudanca}`);
console.log(`${notas} nota(s) ${aplicar ? 'alterada(s)' : 'seriam alteradas (use --aplicar)'}`);

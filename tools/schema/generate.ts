// SPDX-License-Identifier: MIT
// Writes schema/json/<tipo>.json and schema/api/<endpoint>.v<n>.json from the Zod schemas (npm run schema:gen).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { schemasGerados } from './gerar';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const arquivos = schemasGerados();
for (const [caminho, conteudo] of arquivos) {
  mkdirSync(dirname(join(raiz, caminho)), { recursive: true });
  writeFileSync(join(raiz, caminho), conteudo);
}
const contar = (pasta: string): number => [...arquivos.keys()].filter((c) => c.startsWith(pasta)).length;
console.log(`schema:gen wrote ${contar('schema/json/')} files to schema/json and ${contar('schema/api/')} to schema/api`);

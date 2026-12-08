// SPDX-License-Identifier: MIT
// npm run mcp:conteudo -- --out <pasta> [--tag vX.Y.Z]
// Writes the content assets of a release for the MCP server from the site build (spec servidor-mcp, task 4). The tag defaults
// to the version in package.json; the site to SITE_URL, as in the release workflow.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escreverAssets } from './conteudo';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const arg = (nome: string): string | undefined => {
  const i = process.argv.indexOf(nome);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const destino = arg('--out');
if (!destino) {
  console.error('use: npm run mcp:conteudo -- --out <pasta> [--tag vX.Y.Z]');
  process.exit(1);
}
const versao = (JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')) as { version: string }).version;
const escritos = escreverAssets(
  {
    outDir: join(raiz, 'site', (process.env.KIT_OUT_DIR ?? './dist').replace(/^\.\//, '')),
    raiz,
    tag: arg('--tag') ?? `v${versao}`,
    site: process.env.SITE_URL ?? 'https://sayymon.github.io/software-engineer-kit',
    repo: 'sayymon/software-engineer-kit',
    data: new Date().toISOString().slice(0, 10),
  },
  resolve(destino),
);
for (const nome of escritos) console.log(nome);

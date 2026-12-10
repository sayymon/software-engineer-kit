// SPDX-License-Identifier: MIT
// npm run mcp:local [-- --cache <pasta absoluta>]
// Prepara o sek-mcp para testar numa máquina antes da primeira publicação (spec servidor-mcp): gera manifest, fluxos e guia do
// build do site, monta o cache com todas as notas do repositório (cada uma confere com o sha256 do manifest), compila o
// pacote e mostra o comando para registrar o servidor no cliente. Sem rede: o servidor lê tudo do cache.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from '../../mcp/src/format';
import { gerarAssets } from './conteudo';
import { gerarGuia } from './guia';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const i = process.argv.indexOf('--cache');
const cache = resolve(i > 0 ? (process.argv[i + 1] ?? '') : join(homedir(), '.cache', 'sek-mcp-local'));
if (!isAbsolute(cache)) throw new Error('--cache precisa de um caminho absoluto');
const outDir = join(raiz, 'site', 'dist');
if (!existsSync(join(outDir, 'en', 'api', 'index.json'))) {
  console.error('Sem build do site. Rode npm run build antes.');
  process.exit(1);
}
const versao = (JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')) as { version: string }).version;
const tag = `v${versao}`;
const data = new Date().toISOString().slice(0, 10);
const entrada = { outDir, raiz, tag, site: 'https://sayymon.github.io/software-engineering-kit', repo: 'sayymon/software-engineering-kit', data };

for (const locale of LOCALES) {
  const pasta = join(cache, tag, locale);
  mkdirSync(pasta, { recursive: true });
  const { manifest, fluxos } = gerarAssets(entrada, locale);
  writeFileSync(join(pasta, 'manifest.json'), JSON.stringify(manifest));
  writeFileSync(join(pasta, 'flows.json'), JSON.stringify(fluxos));
  writeFileSync(join(pasta, 'guide.json'), JSON.stringify(gerarGuia(raiz, locale, tag, data)));
  for (const f of manifest.files) {
    const destino = join(pasta, f.local);
    mkdirSync(dirname(destino), { recursive: true });
    copyFileSync(join(raiz, f.source), destino);
  }
  console.log(`${locale}: ${manifest.items.length} itens, ${manifest.files.length} notas, ${Object.keys(fluxos.flows).length} fluxos`);
}
writeFileSync(
  join(cache, 'state.json'),
  `${JSON.stringify({ current: tag, syncedAt: new Date().toISOString(), starHint: { calls: 0, shown: 0 } }, null, 1)}\n`,
);
execFileSync('npm', ['run', 'build', '-w', 'mcp'], { cwd: raiz, stdio: 'inherit' });

const servidor = join(raiz, 'mcp', 'dist', 'index.js');
console.log(`\nCache em ${cache} (versão ${tag}). Para registrar no Claude Code:\n`);
console.log(`claude mcp add sek-mcp-local -- node ${servidor} --cache ${cache} --no-star-hint\n`);
console.log('Não use sync neste servidor: a release no GitHub ainda não tem os arquivos de conteúdo.');

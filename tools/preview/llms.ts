// SPDX-License-Identifier: MIT
// Smoke check of llms.txt (ADR 0012, spec servidor-mcp task 3), apart from the preview server so tests can plant builds.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';

/** Problems of `<outDir>/llms.txt`: missing file, flow of `ordem_das_demandas` not listed, site link with no file in the build. */
export function conferirLlmsTxt(outDir: string, contentRoot: string, base: string): string[] {
  const arquivo = join(outDir, 'llms.txt');
  if (!existsSync(arquivo)) return ['missing at the site root'];
  const texto = readFileSync(arquivo, 'utf8');
  const erros: string[] = [];
  if (!texto.startsWith('# Software Engineering Kit\n')) erros.push('does not start with the "# Software Engineering Kit" title');
  const comum = YAML.parse(readFileSync(join(contentRoot, 'guide', 'comum.yaml'), 'utf8')) as { ordem_das_demandas?: string[] };
  const index = JSON.parse(readFileSync(join(outDir, 'pt-BR', 'api', 'index.json'), 'utf8')) as { items: Array<{ id: string; tipo: string; url: string }> };
  const porId = new Map(index.items.map((i) => [i.id, i]));
  for (const id of comum.ordem_das_demandas ?? []) {
    const item = porId.get(id);
    if (item?.tipo === 'demanda' && !texto.includes(`${item.url})`)) erros.push(`flow ${id} is not listed`);
  }
  // Links into the site: the path after the origin, minus the base, must be a file of the build.
  for (const m of texto.matchAll(/https?:\/\/[^\s)`]+/g)) {
    const url = new URL(m[0]);
    if (url.hostname === 'github.com' || url.hostname === 'raw.githubusercontent.com') continue;
    const caminho = decodeURIComponent(url.pathname).replace(new RegExp(`^${base}`), '');
    if (caminho.includes('<')) continue;
    const alvo = caminho.endsWith('/') ? join(outDir, caminho, 'index.html') : join(outDir, caminho);
    if (!existsSync(alvo)) erros.push(`link to ${m[0]} has no file in the build`);
  }
  return erros;
}

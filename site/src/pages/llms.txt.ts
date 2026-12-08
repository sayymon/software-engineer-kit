// SPDX-License-Identifier: MIT
// llms.txt at the site root (ADR 0012, spec servidor-mcp task 3).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { buildLocales, ctxFor } from '../common/kit';
import { llmsTxt } from '../common/render/llms';
import { demandasDoSeletor } from '../flows/render/flow';

const root = process.env.KIT_ROOT ?? process.cwd();

/** The install line only appears once the package can be published: it exists and is no longer marked private (task 12 of the spec). */
function mcpPublicado(): boolean {
  const arquivo = join(root, 'mcp', 'package.json');
  return existsSync(arquivo) && (JSON.parse(readFileSync(arquivo, 'utf8')) as { private?: boolean }).private !== true;
}

export const GET: APIRoute = ({ site }) => {
  const locales = buildLocales();
  const pt = ctxFor('pt-BR');
  const en = locales.includes('en') ? ctxFor('en') : undefined;
  const versao = (JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string }).version;
  const texto = llmsTxt(pt, en, {
    site: String(site ?? 'https://sayymon.github.io/software-engineer-kit'),
    tag: `v${versao}`,
    repo: 'sayymon/software-engineer-kit',
    demandas: demandasDoSeletor(pt),
    mcp: mcpPublicado(),
  });
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

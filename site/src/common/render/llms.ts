// SPDX-License-Identifier: MIT
// `llms.txt` at the site root (ADR 0012, spec servidor-mcp task 3): the entry point for a language model. It lists the demand
// flows and the hubs, each with the page, the JSON of the API and the source file at the release tag, and says how to read the
// repository: an `[[id]]` resolves through `index.json`, and the file comes from the `fonte` field. Built from the same SiteIndex
// as the pages; plain text, no HTML.
import type { Page } from '@lib/kit';
import type { Ctx } from './util';

export type LlmsEntrada = {
  /** Absolute URL of the site, with its base path (`https://host/base`). */
  site: string;
  /** Release tag the build publishes (`vX.Y.Z`); source links point to it. */
  tag: string;
  /** GitHub repository, `owner/name`. */
  repo: string;
  /** Demand pages in the guide order (the flow selector order). */
  demandas: Page[];
  /** True once the MCP package is published (exists and is not private); the install line only appears then. */
  mcp: boolean;
};

const umaLinha = (s: string): string => s.replace(/\s+/g, ' ').trim();

export function llmsTxt(pt: Ctx, en: Ctx | undefined, e: LlmsEntrada): string {
  const origem = new URL(e.site).origin;
  const abs = (href: string): string => `${origem}${href}`;
  const fonte = (p: Page): string => (p.entity.fonte ? ` · source: https://github.com/${e.repo}/blob/${e.tag}/${p.entity.fonte}` : '');
  const descricao = (p: Page): string => {
    const d = typeof p.entity.data.descricao === 'string' ? umaLinha(p.entity.data.descricao) : '';
    return d ? `: ${d}` : '';
  };
  const api = (ctx: Ctx, caminho: string): string => abs(`${ctx.href('').replace(/\/$/, '')}/api/${caminho}`);
  const hubs = pt.index.pages.filter((p) => p.tipo === 'hub').sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const linhas: string[] = [
    '# Software Engineering Kit',
    '',
    `> ${umaLinha(pt.t('home.lede'))} Content in Brazilian Portuguese (pt-BR, the source) with an English interface (en). Release ${e.tag}.`,
    '',
    'How to read the kit:',
    '',
    `- Every page has a stable id. \`${api(pt, 'index.json')}\` lists all of them (id, type, name, description, page url and \`fonte\`, the source file in the repository).`,
    `- \`fonte\` is a path in https://github.com/${e.repo} . Read it at the tag ${e.tag}, never on \`main\`: https://raw.githubusercontent.com/${e.repo}/${e.tag}/<fonte>`,
    '- In the Markdown sources, `[[id]]` and `[[id|label]]` are links to other notes: resolve the id through `index.json`.',
    `- Relations between ids are in \`${api(pt, 'graph.json')}\`. A demand flow (lanes, steps, key questions, RACI, artifacts, gates) is in \`api/flows/<id>.json\`; flows are generated from YAML in \`content/guide/\` and have no Markdown.`,
    '- The contract of every JSON file is in `docs/arquitetura/api.md` and `schema/api/` of the repository.',
  ];
  if (en) linhas.push(`- English API: \`${api(en, 'index.json')}\` (same ids; notes without translation keep the pt-BR text and say \`fallback: true\`).`);
  if (e.mcp) {
    linhas.push(
      '',
      '## MCP server',
      '',
      `- \`npx sek-mcp\`: local MCP server (stdio) that reads this kit by id, downloads only what the conversation uses and verifies each file. Tools: search, read_note, read_flow, get_relations, sync, suggest.`,
    );
  }
  linhas.push('', '## Demand flows', '');
  for (const p of e.demandas) linhas.push(`- [${p.nome}](${abs(pt.href(p.route))})${descricao(p)} · JSON: ${api(pt, `flows/${p.id}.json`)}${fonte(p)}`);
  linhas.push('', '## Hubs', '');
  for (const p of hubs) linhas.push(`- [${p.nome}](${abs(pt.href(p.route))})${descricao(p)}${fonte(p)}`);
  linhas.push('', '## Optional', '', `- [Repository](https://github.com/${e.repo}): content is CC BY 4.0, code is MIT.`, '');
  return linhas.join('\n');
}

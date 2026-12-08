// SPDX-License-Identifier: MIT
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { normalize } from '@lib/common/terms';
import { fail, na, ok, type Check } from '../types';

/** Guide items whose labels repeat across demands by design (the same step in many flows). Their ids are unique and checked by `ids`. */
const LABELS_MAY_REPEAT = new Set(['tarefa', 'decisao', 'no', 'subtarefa', 'playbook', 'celula']);
/** Table rows that share a url on purpose: different products of one vendor whose page is the same. Key: the two ids, sorted. */
const MESMA_URL_DE_PROPOSITO = new Map([
  ['qodo|qodo-merge', 'Qodo (plataforma) e Qodo Merge (revisão de PR) são produtos distintos com a mesma página da empresa'],
  ['agentcore-gateway|amazon-bedrock-agentcore', 'o AgentCore Gateway é um componente do AgentCore e não tem página própria'],
]);
export const duplicates: Check = {
  name: 'duplicates',
  description: 'no two entities of the same tipo share a normalized title, and no two table rows share a url',
  run(ctx) {
    const { entities } = ctx.source();
    if (entities.length === 0) return na('no content yet');
    const seen = new Map<string, string>();
    const problems: string[] = [];
    for (const e of entities) {
      if (e.derived && LABELS_MAY_REPEAT.has(e.tipo)) continue;
      const key = `${e.tipo}:${normalize(String(e.data.nome ?? ''))
        .replace(/\s+/g, ' ')
        .trim()}`;
      const first = seen.get(key);
      if (first) problems.push(`${relative(ctx.root, e.file)}: title of ${e.tipo} "${e.data.nome}" repeats ${first}`);
      else seen.set(key, relative(ctx.root, e.file));
    }
    // correcoes-da-avaliacao D24: two table rows for the same product ("Drone CI" and "Drone") share the url, not the name.
    const rowDir = join(ctx.contentRoot, 'data/tabela');
    if (existsSync(rowDir)) {
      const urls = new Map<string, { id: string; f: string }>();
      for (const f of readdirSync(rowDir)
        .filter((x) => x.endsWith('.json'))
        .sort()) {
        const rows = JSON.parse(readFileSync(join(rowDir, f), 'utf8')) as Array<{ id?: string; url?: string }>;
        for (const r of rows) {
          if (!r.url) continue;
          const chave = urlNormalizada(r.url);
          const primeira = urls.get(chave);
          if (!primeira) urls.set(chave, { id: String(r.id), f });
          else if (!MESMA_URL_DE_PROPOSITO.has([primeira.id, String(r.id)].sort().join('|')))
            problems.push(`content/data/tabela/${f}: row ${r.id} has the url of ${primeira.id} (${primeira.f}): ${r.url}`);
        }
      }
    }
    return problems.length ? fail(problems) : ok(`${entities.length} entities`);
  },
};

/** Same page whatever the scheme, the www and the trailing slash. */
export function urlNormalizada(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/+$/, '');
}

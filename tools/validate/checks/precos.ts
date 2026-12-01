// SPDX-License-Identifier: MIT
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrecosArquivo } from '../../../lib/schema/planos';
import { fail, na, ok, type Check } from '../types';

function idsDeLinhas(dir: string): Set<string> {
  const ids = new Set<string>();
  if (!existsSync(dir)) return ids;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    for (const r of JSON.parse(readFileSync(join(dir, f), 'utf8')) as Array<{ id: string }>) ids.add(r.id);
  }
  return ids;
}

export const precos: Check = {
  name: 'precos',
  description: 'content/data/precos/*.json: schema, one entry per id, and every id is a tool or model note or a table row',
  run(ctx) {
    const dir = join(ctx.contentRoot, 'data/precos');
    if (!existsSync(dir)) return na('no price files yet');
    const { entities } = ctx.source();
    const alvos = new Set(entities.filter((e) => e.tipo === 'ferramenta' || e.tipo === 'modelo').map((e) => e.id));
    for (const id of idsDeLinhas(join(ctx.contentRoot, 'data/tabela'))) alvos.add(id);
    const problems: string[] = [];
    const vistos = new Map<string, string>();
    let total = 0;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const parsed = PrecosArquivo.safeParse(JSON.parse(readFileSync(join(dir, f), 'utf8')));
      if (!parsed.success) {
        for (const i of parsed.error.issues) problems.push(`content/data/precos/${f}: ${i.path.join('.')}: ${i.message}`);
        continue;
      }
      for (const e of parsed.data) {
        total++;
        if (vistos.has(e.id)) problems.push(`content/data/precos/${f}: id ${e.id} repeats ${vistos.get(e.id)}`);
        else vistos.set(e.id, f);
        if (!alvos.has(e.id)) problems.push(`content/data/precos/${f}: id ${e.id} is not a tool or model note or a table row`);
      }
    }
    return problems.length ? fail(problems) : ok(`${total} entries with structured prices`);
  },
};

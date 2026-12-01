// SPDX-License-Identifier: MIT
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PrecosProduto } from '../../../lib/schema/planos';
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
  description:
    'content/data/precos/<empresa>/<produto>.json: schema, file named after its product, one file per product, the product is a tool note or table row and each plan model is a model note',
  run(ctx) {
    const dir = join(ctx.contentRoot, 'data/precos');
    if (!existsSync(dir)) return na('no price files yet');
    const { entities } = ctx.source();
    const produtos = new Set(entities.filter((e) => e.tipo === 'ferramenta').map((e) => e.id));
    for (const id of idsDeLinhas(join(ctx.contentRoot, 'data/tabela'))) produtos.add(id);
    const modelos = new Set(entities.filter((e) => e.tipo === 'modelo').map((e) => e.id));
    const problems: string[] = [];
    const vistos = new Map<string, string>();
    let arquivos = 0;
    for (const empresa of readdirSync(dir).sort()) {
      if (!statSync(join(dir, empresa)).isDirectory()) {
        problems.push(`content/data/precos/${empresa}: expected a folder per company`);
        continue;
      }
      for (const f of readdirSync(join(dir, empresa)).filter((x) => x.endsWith('.json')).sort()) {
        const where = `content/data/precos/${empresa}/${f}`;
        const parsed = PrecosProduto.safeParse(JSON.parse(readFileSync(join(dir, empresa, f), 'utf8')));
        if (!parsed.success) {
          for (const i of parsed.error.issues) problems.push(`${where}: ${i.path.join('.')}: ${i.message}`);
          continue;
        }
        arquivos++;
        const { produto, planos } = parsed.data;
        if (f !== `${produto}.json`) problems.push(`${where}: file name must be ${produto}.json`);
        if (vistos.has(produto)) problems.push(`${where}: product ${produto} repeats ${vistos.get(produto)}`);
        else vistos.set(produto, where);
        if (!produtos.has(produto)) problems.push(`${where}: product ${produto} is not a tool note or a table row`);
        for (const p of planos) {
          if (p.modelo && !modelos.has(p.modelo)) problems.push(`${where}: plan model ${p.modelo} is not a model note`);
        }
      }
    }
    return problems.length ? fail(problems) : ok(`${arquivos} products with structured prices`);
  },
};

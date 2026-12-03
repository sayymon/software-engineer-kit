// SPDX-License-Identifier: MIT
// Reads the catalog data files: comparison table rows and structured prices (content/data).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Plano, PrecosProduto } from '../schema/planos';
import type { TabelaRow } from '../schema/tabela';

export function tabelaRows(contentRoot: string): TabelaRow[] {
  const dir = join(contentRoot, 'data', 'tabela');
  if (!existsSync(dir)) return [];
  const rows: TabelaRow[] = [];
  for (const f of readdirSync(dir)
    .filter((x) => x.endsWith('.json'))
    .sort()) {
    rows.push(...(JSON.parse(readFileSync(join(dir, f), 'utf8')) as TabelaRow[]));
  }
  return rows;
}

/** Price files, as paths relative to `content/data/precos`, at any depth. */
export function arquivosDePrecos(contentRoot: string): string[] {
  const base = join(contentRoot, 'data', 'precos');
  const out: string[] = [];
  const andar = (dir: string, rel: string) => {
    for (const nome of readdirSync(dir).sort()) {
      const cheio = join(dir, nome);
      if (statSync(cheio).isDirectory()) andar(cheio, rel ? `${rel}/${nome}` : nome);
      else if (nome.endsWith('.json')) out.push(rel ? `${rel}/${nome}` : nome);
    }
  };
  if (existsSync(base)) andar(base, '');
  return out;
}

/** Structured prices by product id, from `content/data/precos/**` (spec revisao-editorial-agnostica, D5). */
export function planosPorProduto(contentRoot: string): Map<string, Plano[]> {
  const out = new Map<string, Plano[]>();
  for (const rel of arquivosDePrecos(contentRoot)) {
    const e = JSON.parse(readFileSync(join(contentRoot, 'data', 'precos', rel), 'utf8')) as PrecosProduto;
    out.set(e.produto, e.planos);
  }
  return out;
}

/** Every product that charges for a model, with the plans that name it. */
export function precosDoModelo(planos: Map<string, Plano[]>, modelo: string): Array<{ produto: string; planos: Plano[] }> {
  const out: Array<{ produto: string; planos: Plano[] }> = [];
  for (const [produto, lista] of planos) {
    const meus = lista.filter((p) => p.modelo === modelo);
    if (meus.length) out.push({ produto, planos: meus });
  }
  return out;
}

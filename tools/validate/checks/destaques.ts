// SPDX-License-Identifier: MIT
import { relative } from 'node:path';
import type { Destaque } from '@lib/catalog/schema/destaques';
import { NAO_VERIFICADO } from '@lib/common/verificacao';
import { tabelaRows } from '@lib/kit';
import { fail, na, ok, type Check } from '../types';

export const destaques: Check = {
  name: 'destaques',
  description:
    'highlights declared by tools, models and table rows point to an existing category or use case, are not repeated, and list the ones whose criterion is still "não verificado" (DT-13, warning only)',
  run(ctx) {
    const { entities } = ctx.source();
    const tipoDe = new Map(entities.map((e) => [e.id, e.tipo as string]));
    const variacoesDe = new Map(
      entities
        .filter((e) => e.tipo === 'caso-de-uso')
        .map((e) => [e.id, new Set(((e.data.variacoes as Array<{ id: string }> | undefined) ?? []).map((v) => v.id))]),
    );
    const donos: Array<{ onde: string; lista: Destaque[] }> = [];
    for (const e of entities) {
      if ((e.tipo === 'ferramenta' || e.tipo === 'modelo') && Array.isArray(e.data.destaques)) {
        donos.push({ onde: relative(ctx.root, e.file), lista: e.data.destaques as Destaque[] });
      }
    }
    for (const r of tabelaRows(ctx.contentRoot)) {
      if (r.destaques?.length) donos.push({ onde: `content/data/tabela row ${r.id}`, lista: r.destaques });
    }
    if (donos.length === 0) return na('no highlights declared yet');
    const problems: string[] = [];
    let total = 0;
    let pendentes = 0;
    for (const { onde, lista } of donos) {
      const vistos = new Set<string>();
      for (const d of lista) {
        total++;
        if (d.criterio === NAO_VERIFICADO) pendentes++;
        const alvo = d.categoria ?? d.casoDeUso ?? '';
        const esperado = d.categoria ? 'categoria' : 'caso-de-uso';
        if (tipoDe.get(alvo) !== esperado)
          problems.push(`${onde}: destaque aponta "${alvo}", que não é ${esperado === 'categoria' ? 'uma categoria' : 'um caso de uso'}`);
        if (d.variacao && !variacoesDe.get(alvo)?.has(d.variacao)) problems.push(`${onde}: o caso de uso "${alvo}" não tem a variação "${d.variacao}"`);
        const chave = `${alvo}|${d.variacao ?? ''}|${d.nivel}`;
        if (vistos.has(chave)) problems.push(`${onde}: destaque repetido (${alvo}, ${d.nivel})`);
        vistos.add(chave);
      }
    }
    return problems.length ? fail(problems) : ok(`aviso: ${total} destaque(s), ${pendentes} com critério "${NAO_VERIFICADO}" (DT-13)`);
  },
};

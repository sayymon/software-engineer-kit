// SPDX-License-Identifier: MIT
import { guideDir, hasGuide, loadGuideDoc } from '../../../lib/guide';
import { elosDasTarefas } from '../../../lib/guide/elos';
import { na, ok, type Check } from '../types';

/** Warnings only (spec fluxo-de-demanda, 5.1): the count of missing links per demand, never a failure. */
export const elos: Check = {
  name: 'elos-da-tarefa',
  description: 'key questions with technique and record, and every step with a tool category or sem_ferramenta (warnings, per demand)',
  run(ctx) {
    if (!hasGuide(guideDir(ctx.contentRoot))) return na('no guide yet');
    const avisos = elosDasTarefas(loadGuideDoc(guideDir(ctx.contentRoot)));
    if (avisos.length === 0) return ok('every task fully linked');
    const porDemanda = new Map<string, number>();
    for (const a of avisos) porDemanda.set(a.demanda || 'sem demanda', (porDemanda.get(a.demanda || 'sem demanda') ?? 0) + 1);
    return ok(`${avisos.length} warning(s): ${[...porDemanda].map(([d, n]) => `${d} ${n}`).join(', ')}`);
  },
};

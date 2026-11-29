// SPDX-License-Identifier: MIT
// Refuses front matter names that the convention replaced (spec atributos-e-filtros, Requirement 2.3).
import { relative } from 'node:path';
import { regrasDoTipo } from '../../migrate-attrs/rules';
import { fail, ok, type Check } from '../types';

export function nomesAntigos(tipo: string, dados: Record<string, unknown>): string[] {
  return regrasDoTipo(tipo)
    .filter((r) => r.de in dados)
    .map((r) => (r.para ? `use '${r.para}' no lugar de '${r.de}'` : `o campo '${r.de}' foi removido`));
}

export const atributos: Check = {
  name: 'atributos',
  description: 'notes use the current front matter names',
  run(ctx) {
    const { entities } = ctx.source();
    const problemas = entities.filter((e) => !e.derived).flatMap((e) => nomesAntigos(e.tipo, e.data).map((m) => `${relative(ctx.root, e.file)}: ${m}`));
    return problemas.length ? fail(problemas) : ok(`${entities.length} entities`);
  },
};

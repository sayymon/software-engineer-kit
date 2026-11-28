// SPDX-License-Identifier: MIT
// Skill notes link to the guide and to tools. `links` already proves that every target exists; this check proves that
// each target has the right tipo, and warns when a skill is not yet tied to a task or a technique.
import { relative } from 'node:path';
import type { LoadedEntity } from '../../../lib/content';
import { linkTarget } from '../../../lib/wikilinks';
import { fail, na, ok, type Check } from '../types';

/** Allowed target tipos per relation field of a skill. */
export const SKILL_TARGETS: Record<string, string[]> = {
  colecao: ['ferramenta'],
  agentes: ['ferramenta'],
  papeis: ['papel'],
  tarefas: ['tarefa', 'subtarefa'],
  tecnicas: ['tecnica', 'padrao', 'abordagem'],
  artefatos: ['artefato'],
};
const RISKS_HEADING = /^#{2,3}\s.*Riscos e permissões/m;

export type SkillReport = { errors: string[]; warnings: string[] };

export function checkSkills(entities: LoadedEntity[], where: (e: LoadedEntity) => string = (e) => e.relPath): SkillReport {
  const tipoOf = new Map(entities.map((e) => [e.id, e.tipo]));
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const e of entities.filter((x) => x.tipo === 'skill')) {
    for (const [field, allowed] of Object.entries(SKILL_TARGETS)) {
      const raw = e.data[field];
      for (const value of Array.isArray(raw) ? raw : raw === undefined ? [] : [raw]) {
        const target = typeof value === 'string' ? linkTarget(value) : null;
        const tipo = target === null ? undefined : tipoOf.get(target);
        // Unknown ids are reported by `links`; here only a wrong tipo fails.
        if (tipo !== undefined && !allowed.includes(tipo)) errors.push(`${where(e)}: ${field} points to ${target} (${tipo}), expected ${allowed.join(' or ')}`);
      }
    }
    if (e.data.acoesExternas === true && !RISKS_HEADING.test(e.body)) errors.push(`${where(e)}: acoesExternas is true but the body has no "Riscos e permissões" section`);
    for (const field of ['tarefas', 'tecnicas'] as const) {
      const list = e.data[field];
      if (!Array.isArray(list) || list.length === 0) warnings.push(`${where(e)}: no ${field}`);
    }
  }
  return { errors, warnings };
}

export const skills: Check = {
  name: 'skills',
  description: 'skill notes link to roles, tasks, techniques, artifacts and tools of the right tipo',
  run(ctx) {
    const { entities } = ctx.source();
    const count = entities.filter((e) => e.tipo === 'skill').length;
    if (count === 0) return na('no skill notes yet');
    const { errors, warnings } = checkSkills(entities, (e) => relative(ctx.root, e.file));
    const info = `${count} skills${warnings.length ? `, ${warnings.length} warning(s): ${warnings.join('; ')}` : ''}`;
    return errors.length ? fail(errors, info) : ok(info);
  },
};

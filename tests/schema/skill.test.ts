// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import type { LoadedEntity } from '@lib/content';
import { validateEntity } from '@lib/schema';
import { checkSkills } from '../../tools/validate/checks/skills';

const skillData = (extra: Record<string, unknown> = {}) => ({
  id: 'tdd',
  tipo: 'skill',
  nome: 'TDD',
  descricao: 'Red, green, refactor guiado pelo agente.',
  colecao: '[[mattpocock_skills]]',
  agentes: ['[[claude_code]]'],
  papeis: ['[[dev]]'],
  tarefas: ['[[com_val_t1]]'],
  tecnicas: ['[[tec_tdd]]'],
  invocacao: 'ambas',
  acoesExternas: false,
  repositorio: 'https://github.com/mattpocock/skills',
  caminho: 'skills/tdd/SKILL.md',
  commit: '6f7f7831a625f040a8e06a0e7954826b87ce775a',
  licenca: ['MIT'],
  dataVerificacao: '2026-11-28',
  ...extra,
});

const entity = (id: string, tipo: string, data: Record<string, unknown> = {}, body = ''): LoadedEntity => ({
  id,
  tipo,
  locale: 'pt-BR',
  relPath: `${id}.md`,
  file: `/x/${id}.md`,
  data: { id, tipo, nome: id, ...data },
  body,
  fallback: false,
  stale: false,
});
const world = (skill: LoadedEntity): LoadedEntity[] => [
  skill,
  entity('mattpocock_skills', 'ferramenta'),
  entity('claude_code', 'ferramenta'),
  entity('dev', 'papel'),
  entity('com_val_t1', 'tarefa'),
  entity('com_set_t1_st1', 'subtarefa'),
  entity('tec_tdd', 'tecnica'),
  entity('spec', 'artefato'),
];

describe('skill schema', () => {
  it('accepts a complete note', () => {
    expect(validateEntity(skillData()).ok).toBe(true);
  });
  it('rejects an unknown field, a missing role and a plain-text collection', () => {
    expect(validateEntity(skillData({ estrelas: 10 })).ok).toBe(false);
    expect(validateEntity(skillData({ papeis: [] })).ok).toBe(false);
    expect(validateEntity(skillData({ colecao: 'mattpocock/skills' })).ok).toBe(false);
  });
  it('rejects a repository that is not https and a commit that is not a hash', () => {
    expect(validateEntity(skillData({ repositorio: 'http://github.com/x' })).ok).toBe(false);
    expect(validateEntity(skillData({ commit: 'main' })).ok).toBe(false);
  });
});

describe('skills check', () => {
  it('passes a skill linked to targets of the right tipo, with tasks and subtasks', () => {
    const r = checkSkills(world(entity('tdd', 'skill', skillData({ tarefas: ['[[com_val_t1]]', '[[com_set_t1_st1]]'], artefatos: ['[[spec]]'] }))));
    expect(r).toEqual({ errors: [], warnings: [] });
  });
  it('fails when a field points to the wrong tipo', () => {
    const r = checkSkills(world(entity('tdd', 'skill', skillData({ papeis: ['[[tec_tdd]]'], tecnicas: ['[[dev]]'], colecao: '[[dev]]' }))));
    expect(r.errors.join('\n')).toMatch(/papeis points to tec_tdd \(tecnica\), expected papel/);
    expect(r.errors.join('\n')).toMatch(/tecnicas points to dev \(papel\)/);
    expect(r.errors.join('\n')).toMatch(/colecao points to dev/);
  });
  it('warns when the skill has no task or no technique', () => {
    const r = checkSkills(world(entity('tdd', 'skill', skillData({ tarefas: [], tecnicas: undefined }))));
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual(['tdd.md: no tarefas', 'tdd.md: no tecnicas']);
  });
  it('requires the risks section when the skill acts outside the repository', () => {
    const data = skillData({ acoesExternas: true });
    expect(checkSkills(world(entity('pr', 'skill', data, '## O que faz\nAbre o PR.'))).errors.join('\n')).toMatch(/Riscos e permissões/);
    expect(checkSkills(world(entity('pr', 'skill', data, '## ⚠️ Riscos e permissões\nPede confirmação.'))).errors).toEqual([]);
  });
});

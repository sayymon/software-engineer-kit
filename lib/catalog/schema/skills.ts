// SPDX-License-Identifier: MIT
// One agent skill per note (content/pt-BR/ai/skills/<id>.md). The skill holds the links to the guide (roles, tasks,
// techniques, artifacts); the pages of those items and of the collection list the skill through the inverse relations.
import { z } from 'zod';
import { BASE_TRANSLATABLE, baseShape, conceitualShape, httpsUrl, isoDate, text, wikilink, wikilinks } from '../../common/schema/common';

export const Skill = z.strictObject({
  ...baseShape,
  ...conceitualShape,
  tipo: z.literal('skill'),
  /** Tool note of the collection or repository that publishes the skill. */
  colecao: wikilink,
  /** Coding agents where the skill runs (tool notes). */
  agentes: wikilinks.min(1),
  /** Guide roles that use the skill. */
  papeis: wikilinks.min(1),
  /** Guide tasks or subtasks where the skill helps. */
  tarefas: wikilinks.optional(),
  /** Techniques the skill implements (guide `tec_*` ids or fundamentals notes). */
  tecnicas: wikilinks.optional(),
  /** Guide artifacts the skill produces. */
  artefatos: wikilinks.optional(),
  invocacao: z.enum(['automatica', 'manual', 'ambas']),
  /** True when the skill acts outside the repository (opens a PR, writes to a tracker, sends a message). */
  acoesExternas: z.boolean(),
  repositorio: httpsUrl,
  /** Path of the SKILL.md inside the repository. */
  caminho: text,
  /** Commit the note was verified against, when the project pins one (skills-lock.json). */
  commit: z
    .string()
    .regex(/^[0-9a-f]{7,40}$/)
    .optional(),
  /** SPDX ids confirmed from the repository. Empty when not verified. */
  licenca: z.array(text),
  dataVerificacao: isoDate,
});
export const SKILL_TRANSLATABLE = [...BASE_TRANSLATABLE, 'exemplo', 'quando_usar', 'quando_evitar'] as const;

// SPDX-License-Identifier: MIT
import { z } from 'zod';
import { BASE_TRANSLATABLE, baseShape, wikilinks } from '../../common/schema/common';

/** Layer hub (map of tools, patterns, stacks...). Children are listed by id and resolved at build. */
export const Hub = z.strictObject({
  ...baseShape,
  tipo: z.literal('hub'),
  camada: z.enum(['tools', 'ai', 'fundamentals', 'stacks', 'guides', 'certifications', 'flows', 'journeys']),
  ordem: z.number().int().optional(),
  itens: wikilinks.optional(),
});
export const HUB_TRANSLATABLE = [...BASE_TRANSLATABLE] as const;

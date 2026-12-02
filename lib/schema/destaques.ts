// SPDX-License-Identifier: MIT
import { z } from 'zod';

/**
 * Highlight a tool, model or table row declares about itself, in a category or in a use case
 * (spec revisao-editorial-agnostica, D8). The category no longer lists tools: it shows who declares it.
 */
export const NIVEIS_DE_DESTAQUE = ['essencial', 'custo-beneficio', 'qualidade-maxima'] as const;
export const NivelDeDestaque = z.enum(NIVEIS_DE_DESTAQUE);

/** Criterion of a highlight migrated from the old tiers. Listed as pending by `npm run validate` (DT-13). */
export const CRITERIO_NAO_VERIFICADO = 'não verificado';

const idDeNota = z.string().regex(/^[a-z0-9][a-z0-9_.-]*$/, 'id must be lowercase ascii');

export const Destaque = z
  .strictObject({
    /** Category the highlight is about. Exactly one of `categoria` and `casoDeUso`. */
    categoria: idDeNota.optional(),
    /** Use case the highlight is about, and optionally one of its variations. */
    casoDeUso: idDeNota.optional(),
    variacao: z.string().min(1).optional(),
    nivel: NivelDeDestaque,
    /** How the level was decided, such as "preço público de 2026-11" or "adoção na pesquisa X". */
    criterio: z.string().min(1),
    justificativa: z.string().min(1).optional(),
  })
  .superRefine((d, ctx) => {
    if (Boolean(d.categoria) === Boolean(d.casoDeUso)) {
      ctx.addIssue({ code: 'custom', message: 'declare exactly one of categoria and casoDeUso' });
    }
    if (d.variacao && !d.casoDeUso) ctx.addIssue({ code: 'custom', path: ['variacao'], message: 'variacao only goes with casoDeUso' });
  });
export type Destaque = z.infer<typeof Destaque>;
export const Destaques = z.array(Destaque);

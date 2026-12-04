// SPDX-License-Identifier: MIT
// Contract of the generic endpoints of the static API (ADR 0005): `api/index.json` (every page) and `api/graph.json`
// (pages and typed edges). The site builds them in site/src/common/render/api.ts; the JSON Schema is generated from here.
import { z } from 'zod';
import { LOCALES } from './content';

const Locale = z.enum(LOCALES);

export const IndexApiSchema = z.object({
  locale: Locale,
  count: z.number().int().nonnegative(),
  items: z.array(
    z.object({
      id: z.string().min(1),
      tipo: z.string(),
      layer: z.string(),
      nome: z.string(),
      descricao: z.string(),
      url: z.string(),
      /** True when this locale has no translation and the pt-BR text is served. */
      fallback: z.boolean(),
    }),
  ),
});
export type IndexApi = z.infer<typeof IndexApiSchema>;

export const GraphApiSchema = z.object({
  locale: Locale,
  nodes: z.array(z.object({ id: z.string().min(1), tipo: z.string(), layer: z.string(), nome: z.string() })),
  /** `kind` is the relation field name, or `body` for a wikilink in the text. */
  edges: z.array(z.object({ source: z.string(), target: z.string(), kind: z.string() })),
});
export type GraphApi = z.infer<typeof GraphApiSchema>;

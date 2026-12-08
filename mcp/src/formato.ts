// SPDX-License-Identifier: MIT
// Format 1 of the content assets a kit release publishes for the MCP server (spec servidor-mcp, design "Conteúdo sob demanda"):
// one manifest and one flows file per locale. The release tooling writes them and the server reads them, both through these
// schemas. A change a reader cannot ignore raises FORMATO; the server refuses a format it does not know.
import { z } from 'zod';

export const FORMATO = 1;
export const LOCALES = ['pt-BR', 'en'] as const;
export const Locale = z.enum(LOCALES);
export type Locale = z.infer<typeof Locale>;

const Tag = z.string().regex(/^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/);
const Sha256 = z.string().regex(/^[0-9a-f]{64}$/);
/** Path inside the cache: lowercase segments, no `..`, ends in `.md`. Built from the site route, never from agent input. */
export const CaminhoLocal = z
  .string()
  .max(240)
  .regex(/^[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9_-]*)*\.md$/);
/** Repository path of a note, as the `fonte` of the API index. */
export const CaminhoFonte = z
  .string()
  .max(240)
  .regex(/^content\/(pt-BR|en)\/[A-Za-z0-9_./-]+\.md$/)
  .refine((s) => !s.split('/').includes('..'), 'no parent segment');

const Cabecalho = {
  formato: z.literal(FORMATO),
  versao: Tag,
  locale: Locale,
  geradoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
};

export const ManifestSchema = z
  .object({
    ...Cabecalho,
    /** Site with its base path, for absolute page urls (`https://host/base`). */
    site: z.url({ protocol: /^https$/ }),
    /** GitHub repository, `owner/name`. */
    repo: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/),
    itens: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z0-9_-]{1,120}$/),
          tipo: z.string(),
          layer: z.string(),
          nome: z.string(),
          descricao: z.string(),
          /** Page path on the site, from the site root (`/en/fundamentals/patterns/cqrs/`). */
          url: z.string().startsWith('/'),
          fallback: z.boolean(),
        })
        .strict(),
    ),
    /** Relations between ids (`kind` is the field name, or `body` for a link in the text). */
    relacoes: z.array(z.object({ source: z.string(), target: z.string(), kind: z.string() }).strict()),
    /** Notes the server downloads on demand: where to read them at the tag, where to keep them, and their hash. */
    arquivos: z.array(z.object({ id: z.string(), fonte: CaminhoFonte, local: CaminhoLocal, sha256: Sha256 }).strict()),
  })
  .strict();
export type Manifest = z.infer<typeof ManifestSchema>;

export const FluxosSchema = z
  .object({
    ...Cabecalho,
    /** Flow JSON of each demand, as `api/flows/<id>.json` of the site (contract `schema/api/flow.v1.json`). */
    fluxos: z.record(z.string().regex(/^[a-z0-9_-]{1,120}$/), z.record(z.string(), z.unknown())),
  })
  .strict();
export type Fluxos = z.infer<typeof FluxosSchema>;

/** File names of the release assets. */
export const nomeDoManifest = (locale: Locale, tag: string) => `kit-manifest-${locale}-${tag}.json.gz`;
export const nomeDosFluxos = (locale: Locale, tag: string) => `kit-flows-${locale}-${tag}.json.gz`;

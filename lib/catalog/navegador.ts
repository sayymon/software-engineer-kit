// SPDX-License-Identifier: MIT
// Light public API of the catalog context for browser code (ADR 0008). index.ts also carries the Zod schemas,
// which would end up in the page bundle; this entry exposes only what islands need.
export { classificar } from './precos/classificacao-preco';
export type { Plano } from './schema/planos';

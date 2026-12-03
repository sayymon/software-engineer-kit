// SPDX-License-Identifier: MIT
// Shape shared by the conceptual types (tecnica, estrategia and requisito of flows, abordagem of catalog).
// Kept out of common.ts so browser bundles that use common.ts do not carry it.
import { CONCEITUAL_TRANSLATABLE, baseShape, conceitualShape, wikilinks } from './common';

/** Guide `ItemConceitual` kinds. `relacoes` holds the [[id]] links derived from the guide reference fields. */
export const conceitual = { ...baseShape, ...conceitualShape, relacoes: wikilinks.optional() };
export const CONCEITUAL_ONLY_TRANSLATABLE = [...CONCEITUAL_TRANSLATABLE] as const;

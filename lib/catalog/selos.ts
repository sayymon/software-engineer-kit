// SPDX-License-Identifier: MIT
// Single switch for the recommendation seals ("Essencial", "Melhor custo-benefício", "Qualidade máxima" and the tier
// columns). Spec recomendacao-e-selos, phase 1 (D18): the seals leave the screen, the data stays in the notes, in
// `content/data/tabela`, in the stacks and in the catalog API. Phase 4 turns this into a per-category list of released
// categories, so bringing a seal back is a small change here and nowhere else.

export type Selo = 'essencial' | 'custo-beneficio' | 'qualidade-maxima' | 'mais-barata';

/** Whether a seal may be drawn on screen, for the given category when the question is per category. */
export function selosVisiveis(_selo?: Selo, _categoria?: string): boolean {
  return false;
}

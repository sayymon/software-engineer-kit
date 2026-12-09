// SPDX-License-Identifier: MIT
// Reduced motion (spec correcoes-da-avaliacao, D06): the system setting or the accessibility mode of the preferences. The inline
// script of Base.astro marks `<html data-movimento="reduzido">` before the first paint; the scripts ask here instead of the media query.
export const CHAVE_ACESSIVEL = 'software-engineering-kit:acessivel';

/** True when the page should not animate. */
export function menosMovimento(doc: Document = document): boolean {
  if (doc.documentElement?.dataset.movimento === 'reduzido') return true;
  return doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
}

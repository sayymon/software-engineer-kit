// SPDX-License-Identifier: MIT
// DOM helpers of the Catalogo island. Everything reaches the DOM through `createElement` and `textContent`,
// never `innerHTML` (the repo rule for dynamic data, same as flows/client/modal-dom.ts).
export function el<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, classe?: string, texto?: string): HTMLElementTagNameMap[K] {
  const e = doc.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

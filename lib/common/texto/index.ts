// SPDX-License-Identifier: MIT
// Text rules shared by every search of the kit (catalog facets, list search, journeys).

/** Minúsculas e sem acentos. */
export function normalizarTexto(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

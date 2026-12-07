// SPDX-License-Identifier: MIT
// Category filter of "Ferramentas que uso" on the role page (spec experiencia-por-papel, Requirement 2). Without JavaScript every
// category stays on the page and the selector stays hidden.
export function iniciarFiltroDeFerramentas(doc: Document = document): void {
  for (const secao of doc.querySelectorAll<HTMLElement>('[data-ferramentas-do-papel]')) {
    const select = secao.querySelector<HTMLSelectElement>('select');
    if (!select) continue;
    select.closest<HTMLElement>('[data-filtro]')!.hidden = false;
    select.addEventListener('change', () => {
      for (const grupo of secao.querySelectorAll<HTMLElement>('[data-categoria]'))
        grupo.hidden = select.value !== '' && grupo.dataset.categoria !== select.value;
    });
  }
}

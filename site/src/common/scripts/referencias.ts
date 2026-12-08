// SPDX-License-Identifier: MIT
// Filter, search and paging of the long "Referenciado por" table. Without JavaScript the whole table is there and the controls stay
// hidden.
export const LINHAS_POR_VEZ = 20;

const semAcento = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function iniciarReferencias(doc: Document = document): void {
  for (const caixa of doc.querySelectorAll<HTMLElement>('[data-referencias]')) {
    const tipo = caixa.querySelector<HTMLSelectElement>('select');
    const busca = caixa.querySelector<HTMLInputElement>('input');
    const mais = caixa.querySelector<HTMLButtonElement>('[data-mais]');
    const status = caixa.querySelector<HTMLElement>('[role="status"]');
    if (!tipo || !busca || !mais || !status) continue;
    const linhas = [...caixa.querySelectorAll<HTMLTableRowElement>('tbody tr')];
    // The whole row opens the note. The link in the name stays as the keyboard and screen reader path; selecting text does not navigate.
    caixa.querySelector('table')?.classList.add('referencias--clicavel');
    for (const l of linhas) {
      l.addEventListener('click', (e) => {
        const link = l.querySelector('a');
        if (!link || (e.target as Element).closest('a') || doc.defaultView?.getSelection()?.toString()) return;
        if (e.metaKey || e.ctrlKey) doc.defaultView?.open(link.href, '_blank', 'noopener');
        else link.click();
      });
    }
    let limite = LINHAS_POR_VEZ;
    const aplicar = (): void => {
      const q = semAcento(busca.value.trim());
      const achadas = linhas.filter((l) => (!tipo.value || l.dataset.tipo === tipo.value) && semAcento(l.cells[0]?.textContent ?? '').includes(q));
      const visiveis = new Set(achadas.slice(0, limite));
      for (const l of linhas) l.hidden = !visiveis.has(l);
      mais.hidden = achadas.length <= limite;
      status.textContent = (status.dataset.modelo ?? '').replace('{n}', String(visiveis.size)).replace('{total}', String(achadas.length));
    };
    const doInicio = (): void => {
      limite = LINHAS_POR_VEZ;
      aplicar();
    };
    tipo.addEventListener('change', doInicio);
    busca.addEventListener('input', doInicio);
    mais.addEventListener('click', () => {
      limite += LINHAS_POR_VEZ;
      aplicar();
    });
    caixa.querySelector<HTMLElement>('[data-controles]')!.hidden = false;
    aplicar();
  }
}

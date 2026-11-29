// SPDX-License-Identifier: MIT
// Local filter of a listing: hides the cards whose text does not contain the term, and the group headings left empty.
// Without JavaScript the box stays hidden and the whole list is visible.
import { normalizarTexto } from '@lib/facets/filtrar';

export function iniciarBuscaDaLista(doc: Document = document): void {
  const caixa = doc.querySelector<HTMLElement>('[data-lista-busca]');
  const campo = caixa?.querySelector('input');
  if (!caixa || !campo) return;
  const vazia = caixa.querySelector<HTMLElement>('[data-lista-vazia]');
  const listas = [...doc.querySelectorAll<HTMLUListElement>('main ul.cards')];
  const textos = new Map(listas.flatMap((ul) => [...ul.children].map((li) => [li as HTMLElement, normalizarTexto(li.textContent ?? '')] as const)));
  caixa.hidden = false;
  campo.addEventListener('input', () => {
    const termo = normalizarTexto(campo.value.trim());
    let visiveis = 0;
    for (const [li, texto] of textos) {
      li.hidden = termo !== '' && !texto.includes(termo);
      if (!li.hidden) visiveis++;
    }
    for (const ul of listas) {
      const alguma = [...ul.children].some((li) => !(li as HTMLElement).hidden);
      ul.hidden = !alguma;
      const titulo = ul.previousElementSibling;
      if (titulo instanceof HTMLHeadingElement && titulo.tagName === 'H3') titulo.hidden = !alguma;
    }
    if (vazia) vazia.hidden = visiveis > 0;
  });
}

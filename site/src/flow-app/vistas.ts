// SPDX-License-Identifier: MIT
// Extra views below the diagram (spec fluxo-de-demanda, Requirement 4): "Por papel" on a lane tab, "Linha da demanda" and
// "Estratégia de branch" on the overview. The server puts each Mermaid text of the demand in a <template>; this draws the ones of
// the selected tab with the same loader as the diagram, one figure each, and hides the block on views that have none.
import { carregarMermaid, renderizarDiagrama } from './mermaid-loader';

let desenho = 0;

/** Key of the extra views for a tab: the lane itself, or `geral` for the overview. */
const chaveDaVista = (view: string): string => (view.startsWith('raia:') ? view : view === 'geral' ? 'geral' : '');

export async function mostrarVista(raiz: ParentNode, view: string, base: string): Promise<void> {
  const bloco = raiz.querySelector<HTMLElement>('[data-flow-vista]');
  if (!bloco) return;
  const chave = chaveDaVista(view);
  const modelos = chave ? [...raiz.querySelectorAll<HTMLTemplateElement>(`template[data-flow-vista-texto="${CSS.escape(chave)}"]`)] : [];
  if (modelos.length === 0) {
    bloco.hidden = true;
    return;
  }
  bloco.hidden = false;
  if (bloco.dataset.vista === chave && bloco.dataset.rendered === 'true') return;
  const meu = ++desenho;
  bloco.dataset.vista = chave;
  bloco.dataset.rendered = 'false';
  const doc = bloco.ownerDocument;
  const figuras = modelos.map((m) => {
    const fig = doc.createElement('figure');
    fig.className = 'flow-vista__item';
    const titulo = doc.createElement('h3');
    titulo.textContent = m.dataset.titulo ?? '';
    const dica = doc.createElement('p');
    dica.className = 'muted';
    dica.textContent = m.dataset.dica ?? '';
    const desenhoEl = doc.createElement('div');
    desenhoEl.className = 'flow-vista__desenho';
    desenhoEl.dataset.flowVistaDesenho = '';
    fig.append(titulo, dica, desenhoEl);
    return { fig, desenhoEl, texto: m.content.textContent ?? '' };
  });
  bloco.replaceChildren(...figuras.map((f) => f.fig));
  try {
    const { api } = await carregarMermaid({ base });
    for (const [i, f] of figuras.entries()) {
      const svg = await renderizarDiagrama(api, `flow-vista-${meu}-${i}`, f.texto);
      if (meu !== desenho) return;
      f.desenhoEl.innerHTML = svg; // Mermaid output, rendered with securityLevel strict (mermaid-loader.ts)
    }
    bloco.dataset.rendered = 'true';
  } catch (e) {
    if (meu !== desenho) return;
    bloco.hidden = true;
    console.warn('fluxo: vista extra indisponível', e);
  }
}

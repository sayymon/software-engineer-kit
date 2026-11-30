// SPDX-License-Identifier: MIT
// Extra view below the diagram (spec fluxo-de-demanda, Requirement 4): "Por papel" on a lane tab and "Linha da demanda" on the
// overview. The server puts each Mermaid text of the demand in a <template>; this draws the one of the selected tab with the same
// loader as the diagram, and hides the block on views that have none.
import { carregarMermaid, renderizarDiagrama } from './mermaid-loader';

let desenho = 0;

/** Key of the extra view for a tab: the lane itself, or `geral` for the overview. */
const chaveDaVista = (view: string): string => (view.startsWith('raia:') ? view : view === 'geral' ? 'geral' : '');

export async function mostrarVista(raiz: ParentNode, view: string, base: string): Promise<void> {
  const bloco = raiz.querySelector<HTMLElement>('[data-flow-vista]');
  if (!bloco) return;
  const chave = chaveDaVista(view);
  const modelo = chave ? raiz.querySelector<HTMLTemplateElement>(`template[data-flow-vista-texto="${CSS.escape(chave)}"]`) : null;
  const desenhoEl = bloco.querySelector<HTMLElement>('[data-flow-vista-desenho]');
  if (!modelo || !desenhoEl) {
    bloco.hidden = true;
    return;
  }
  if (bloco.dataset.vista === chave && desenhoEl.dataset.rendered === 'true') {
    bloco.hidden = false;
    return;
  }
  const meu = ++desenho;
  bloco.dataset.vista = chave;
  bloco.hidden = false;
  bloco.querySelector('[data-flow-vista-titulo]')!.textContent = modelo.dataset.titulo ?? '';
  bloco.querySelector('[data-flow-vista-dica]')!.textContent = modelo.dataset.dica ?? '';
  desenhoEl.dataset.rendered = 'false';
  desenhoEl.replaceChildren();
  try {
    const { api } = await carregarMermaid({ base });
    const svg = await renderizarDiagrama(api, `flow-vista-${meu}`, modelo.content.textContent ?? '');
    if (meu !== desenho) return;
    desenhoEl.innerHTML = svg; // Mermaid output, rendered with securityLevel strict (mermaid-loader.ts)
    desenhoEl.dataset.rendered = 'true';
  } catch (e) {
    if (meu !== desenho) return;
    bloco.hidden = true;
    console.warn('fluxo: vista extra indisponível', e);
  }
}

// SPDX-License-Identifier: MIT
// Own diagram of a task in the Modal_de_Playbook (spec fluxo-de-demanda, Requirement 4): root cause fishbone, Cynefin domains or
// the flow of an agent. The Mermaid text comes from the API; it is drawn with the loader of the diagram, after the panel opens.
import type { NoApi } from '../../common/render/api';
import type { ContextoDoModal } from './modal';
import { el, limpar, secao } from './modal-dom';
import { carregarMermaid, renderizarDiagrama } from './mermaid-loader';

let desenho = 0;

export function diagramaDaTarefa(doc: Document, ctx: ContextoDoModal, api: NoApi | undefined): HTMLElement | undefined {
  const d = api?.diagrama;
  if (!d) return undefined;
  const desenhoEl = el(doc, 'div', 'flow-vista__desenho');
  desenhoEl.dataset.flowDiagramaTarefa = d.tipo;
  const partes: Node[] = [];
  if (d.porque) partes.push(el(doc, 'p', 'muted', limpar(d.porque)));
  partes.push(desenhoEl);
  const meu = ++desenho;
  const base = doc.querySelector<HTMLElement>('[data-island="flow"]')?.dataset.flowBase ?? '';
  void carregarMermaid({ base })
    .then(({ api: m }) => renderizarDiagrama(m, `flow-tarefa-${meu}`, d.texto))
    .then((svg) => {
      desenhoEl.innerHTML = svg; // Mermaid output, rendered with securityLevel strict (mermaid-loader.ts)
      desenhoEl.dataset.rendered = 'true';
    })
    .catch((e) => {
      desenhoEl.textContent = ctx.t('flow.diagrama.erro');
      console.warn('fluxo: diagrama da tarefa indisponível', e);
    });
  return secao(doc, ctx.t(`flow.diagrama.${d.tipo}`), 'diagrama', ...partes);
}

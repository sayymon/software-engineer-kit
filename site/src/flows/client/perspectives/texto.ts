// SPDX-License-Identifier: MIT
// Perspectiva `texto` (Requirements 19.2, 19.3, 2.10): the flow as an ordered text, one lane per section and one line per Nó with
// its transitions, derived from `textoAcessivel`. The same View rules of the Mermaid one: `raia:<id>` shows one lane, `completo`
// every lane, and the Visão geral shows the expanded lanes in full and a summary with an "Expandir" button for each collapsed one.
// Every Nó and Subtarefa is a `data-id` button: the click opens the Modal_de_Playbook through the same event the Diagrama uses.
import { textoAcessivel, type RaiaTexto } from '@lib/flows/graph';
import type { ModeloDeGrafo, NoDoGrafo } from '@lib/flows/schema/grafo';
import { EVENTO_EXPANDIR_RAIA } from '../interaction';
import { el } from '../modal-dom';
import type { EstadoDiagrama, InstanciaRenderizador, Renderizador } from '../contrato';

export const PERSPECTIVA_TEXTO = 'texto';
const PREFIXO_RAIA = 'raia:';
const PREFIXO_CLUSTER = 'cluster:';

type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;

/** Lanes the state shows as full text: the lane of a `raia:<id>` View, every lane in `completo`, the expanded ones in the Visão geral. */
function raiasAbertas(grafo: ModeloDeGrafo, estado: EstadoDiagrama): Set<string> {
  if (estado.view.startsWith(PREFIXO_RAIA)) return new Set([estado.view.slice(PREFIXO_RAIA.length)]);
  if (estado.view === 'completo') return new Set(grafo.raias.map((r) => r.id));
  return new Set(estado.expandidas.raias);
}

/** True when the state draws the Subtarefas of `no`: the global toggle, or the per-task expansion of the Visão geral. */
function mostraSubtarefas(_grafo: ModeloDeGrafo, estado: EstadoDiagrama, no: NoDoGrafo): boolean {
  return estado.subtarefas || estado.expandidas.subtarefas.has(no.id);
}

const porDataId = (raiz: ParentNode, id: string): HTMLElement | undefined =>
  [...raiz.querySelectorAll<HTMLElement>('[data-id]')].find((e) => e.dataset.id === id);

function marcar(raiz: ParentNode, atributo: string, id: string | undefined): void {
  for (const e of raiz.querySelectorAll(`[${atributo}]`)) e.removeAttribute(atributo);
  if (id === undefined) return;
  const alvo = porDataId(raiz, id);
  alvo?.setAttribute(atributo, 'true');
}

/** One Nó as a text line: a `data-id` button (the click opens the Modal), the type, the Subtarefas when the state shows them, and
 *  the transitions under it. */
function linhaDoNo(doc: Document, t: Traduzir, grafo: ModeloDeGrafo, estado: EstadoDiagrama, no: NoDoGrafo, raia: RaiaTexto): HTMLElement {
  const li = el(doc, 'li', 'flow-texto__item');
  const b = el(doc, 'button', 'flow-texto__no', no.rotulo);
  b.type = 'button';
  b.dataset.id = no.id;
  b.setAttribute('role', 'button');
  b.tabIndex = 0;
  li.appendChild(b);
  li.append(' ', el(doc, 'span', 'muted', `(${t(`flow.legend.${no.tipo}`)})`));
  const filhos: HTMLElement[] = [];
  if (mostraSubtarefas(grafo, estado, no)) {
    for (const sub of no.subtarefas) {
      const linha = el(doc, 'li', 'flow-texto__subtarefa');
      const botao = el(doc, 'button', 'flow-texto__no', sub.rotulo);
      botao.type = 'button';
      botao.dataset.id = sub.id;
      botao.setAttribute('role', 'button');
      botao.tabIndex = 0;
      if (sub.condicional) {
        const marca = el(doc, 'span', 'flow-texto__cond', '◆');
        marca.setAttribute('aria-hidden', 'true');
        linha.append(marca, ' ');
      }
      linha.appendChild(botao);
      linha.append(' ', el(doc, 'span', 'muted', `(${t(sub.condicional ? 'flow.legend.subtarefa.cond' : 'flow.legend.subtarefa')})`));
      filhos.push(linha);
    }
  }
  if (filhos.length) {
    const ul = el(doc, 'ul', 'flow-texto__lista');
    ul.append(...filhos);
    li.appendChild(ul);
  }
  const texto = raia.nos.find((n) => n.id === no.id);
  if (texto?.transicoes.length) {
    const ul = el(doc, 'ul', 'flow-texto__lista flow-texto__lista--transicoes');
    for (const tr of texto.transicoes) {
      const linha = el(doc, 'li', 'flow-texto__transicao');
      linha.append(el(doc, 'span', 'muted', `${t(tr.tracejada ? 'flow.text.cross' : 'flow.text.to')} `));
      if (tr.rotulo) linha.append(el(doc, 'strong', undefined, `${tr.rotulo}: `));
      linha.append(el(doc, 'span', undefined, `${tr.destinoRotulo} (${tr.destinoRaia})`));
      ul.appendChild(linha);
    }
    li.appendChild(ul);
  }
  return li;
}

/** Section of one open lane: name with the lane color and the Nós in `ordem`. */
function secaoDaRaia(doc: Document, t: Traduzir, grafo: ModeloDeGrafo, raia: RaiaTexto, estado: EstadoDiagrama): HTMLElement {
  const s = el(doc, 'section', 'flow-texto__raia');
  s.dataset.flowRaia = raia.id;
  const raiaDoGrafo = grafo.raias.find((r) => r.id === raia.id);
  if (raiaDoGrafo) s.style.setProperty('--raia-cor', raiaDoGrafo.cor);
  const h = el(doc, 'h3', undefined, raia.nome);
  s.appendChild(h);
  const ol = el(doc, 'ol', 'flow-texto__nos');
  for (const no of grafo.nos.filter((n) => n.raia === raia.id)) {
    ol.appendChild(linhaDoNo(doc, t, grafo, estado, no, raia));
  }
  s.appendChild(ol);
  return s;
}

/** Section of one collapsed lane of the Visão geral: the counts and an "Expandir" button (the cluster of the text flow). */
function secaoColapsada(doc: Document, t: Traduzir, grafo: ModeloDeGrafo, raiaId: string): HTMLElement {
  const raia = grafo.raias.find((r) => r.id === raiaId);
  const s = el(doc, 'section', 'flow-texto__raia flow-texto__raia--colapsada');
  s.dataset.flowRaia = raiaId;
  if (raia) s.style.setProperty('--raia-cor', raia.cor);
  const nos = grafo.nos.filter((n) => n.raia === raiaId);
  const h = el(doc, 'h3', undefined, raia?.nome ?? raiaId);
  s.appendChild(h);
  const resumo = el(
    doc,
    'p',
    'muted',
    t('flow.cluster.label', {
      nome: raia?.nome ?? raiaId,
      nos: nos.length,
      tarefas: nos.filter((n) => n.tipo === 'tarefa').length,
      gateways: nos.filter((n) => n.tipo === 'bifurcacao').length,
      subtarefas: nos.reduce((acc, n) => acc + n.subtarefas.length, 0),
    }),
  );
  s.appendChild(resumo);
  const b = el(doc, 'button', 'flow-texto__expandir', t('flow.raias.expandir'));
  b.type = 'button';
  b.setAttribute('aria-label', t('flow.raias.expandir.rotulo', { nome: raia?.nome ?? raiaId }));
  b.dataset.flowTextoExpandir = raiaId;
  s.appendChild(b);
  return s;
}

/** The whole text flow of a state: one section per lane, expanded ones first in the order the raias bar shows. A `raia:<id>`
 *  View shows only that lane (the same rule of the Mermaid one); the Visão geral also summarizes the collapsed lanes. */
export function htmlDoTexto(doc: Document, grafo: ModeloDeGrafo, estado: EstadoDiagrama, t: Traduzir): HTMLElement {
  const raiz = el(doc, 'div', 'flow-texto__raias');
  const abertas = raiasAbertas(grafo, estado);
  const soUmaRaia = estado.view.startsWith(PREFIXO_RAIA);
  const textos = new Map(textoAcessivel(grafo).map((r) => [r.id, r]));
  for (const r of [...grafo.raias].sort((a, b) => a.ordem - b.ordem)) {
    if (abertas.has(r.id)) {
      const texto = textos.get(r.id);
      if (texto) raiz.appendChild(secaoDaRaia(doc, t, grafo, texto, estado));
    } else if (!soUmaRaia) raiz.appendChild(secaoColapsada(doc, t, grafo, r.id));
  }
  return raiz;
}

export interface DependenciasTexto {
  /** Builds the flow text of a state. Injectable for tests. */
  render: (doc: Document, grafo: ModeloDeGrafo, estado: EstadoDiagrama, t: Traduzir) => HTMLElement;
}

const dependenciasPadrao: DependenciasTexto = { render: htmlDoTexto };

export function criarRenderizadorTexto(deps: DependenciasTexto = dependenciasPadrao): Renderizador {
  return {
    perspectiva: PERSPECTIVA_TEXTO,
    async montar(container, grafo, estado, opcoes): Promise<InstanciaRenderizador> {
      const doc = container.ownerDocument;
      const t = opcoes?.t ?? ((chave: string) => chave);
      const raiz = el(doc, 'div', 'flow-texto');
      raiz.setAttribute('data-perspectiva', PERSPECTIVA_TEXTO); // the same attribute the Mermaid root carries
      container.appendChild(raiz);

      /** A click on "Expandir" of a collapsed lane asks the island to expand it, the same way a cluster click does. */
      const aoClicar = (ev: Event): void => {
        const b = (ev.target as Element).closest<HTMLElement>('[data-flow-texto-expandir]');
        if (!b?.dataset.flowTextoExpandir) return;
        container.dispatchEvent(new CustomEvent(EVENTO_EXPANDIR_RAIA, { detail: { raia: b.dataset.flowTextoExpandir }, bubbles: true }));
      };
      container.addEventListener('click', aoClicar);

      const desenhar = (e: EstadoDiagrama): void => {
        raiz.replaceChildren(deps.render(doc, grafo, e, t));
        marcar(raiz, 'data-selecionado', e.noSelecionado);
        marcar(raiz, 'data-destacado', e.noDestacado);
      };
      desenhar(estado);
      return {
        async atualizar(e) {
          desenhar(e);
        },
        focarNo(idNo) {
          porDataId(raiz, idNo.startsWith(PREFIXO_CLUSTER) ? idNo.slice(PREFIXO_CLUSTER.length) : idNo)?.focus();
        },
        destruir() {
          container.removeEventListener('click', aoClicar);
          raiz.remove();
        },
      };
    },
  };
}

export const renderizadorTexto: Renderizador = criarRenderizadorTexto();

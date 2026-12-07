// SPDX-License-Identifier: MIT
// Role lens on the diagram (spec experiencia-por-papel, Requirements 3 and 14). Applied after each draw without redrawing Mermaid:
// a badge with the letter inside the node, the others greyed and dashed, a legend and a status line. Rules live in lib/flows/papel.
import { marcasDosPapeis, passosDosPapeis, type Marca } from '@lib/flows/papel';
import type { ModeloDeGrafo } from '@lib/flows/schema/grafo';
import type { FluxoJson } from './loader';

type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;

const SVG = 'http://www.w3.org/2000/svg';
const MARCAS = ['R', 'A', 'C', 'I'] as const;

function selo(doc: Document, no: SVGGraphicsElement, letra: string): void {
  const caixa = no.getBBox?.();
  if (!caixa) return;
  const g = doc.createElementNS(SVG, 'g');
  g.setAttribute('class', 'flow-selo');
  g.setAttribute('data-selo', letra);
  g.setAttribute('aria-hidden', 'true');
  const circulo = doc.createElementNS(SVG, 'circle');
  circulo.setAttribute('cx', String(caixa.x + caixa.width));
  circulo.setAttribute('cy', String(caixa.y));
  circulo.setAttribute('r', '11');
  const texto = doc.createElementNS(SVG, 'text');
  texto.setAttribute('x', String(caixa.x + caixa.width));
  texto.setAttribute('y', String(caixa.y + 4));
  texto.setAttribute('text-anchor', 'middle');
  texto.textContent = letra;
  g.append(circulo, texto);
  no.append(g);
}

/** Marks (or clears, with no `marcas`) every drawn node of the stage. */
export function marcarPalco(palco: HTMLElement, t: Traduzir, marcas: Map<string, Marca> | undefined): void {
  for (const no of palco.querySelectorAll<SVGGraphicsElement>('[data-id]')) {
    no.querySelector(':scope > .flow-selo')?.remove();
    no.removeAttribute('data-papel-letra');
    no.removeAttribute('data-papel-fora');
    const rotulo = no.getAttribute('data-rotulo');
    if (rotulo !== null) no.setAttribute('aria-label', rotulo);
    const marca = marcas?.get(no.getAttribute('data-id') ?? '');
    if (!marca) continue;
    if (marca === 'fora') {
      no.setAttribute('data-papel-fora', '');
      continue;
    }
    no.setAttribute('data-papel-letra', marca);
    selo(palco.ownerDocument, no, marca);
    const atual = rotulo ?? no.getAttribute('aria-label') ?? '';
    no.setAttribute('data-rotulo', atual);
    no.setAttribute('aria-label', `${atual}, ${t(`flow.lente.${marca}`)}`);
  }
}

export interface Lente {
  /** Applies the selection to the current drawing. Empty selection removes every mark. */
  aplicar(papeis: readonly string[]): Promise<void>;
  destruir(): void;
}

export function montarLente(opcoes: {
  raiz: HTMLElement;
  palco: HTMLElement;
  grafo: ModeloDeGrafo;
  t: Traduzir;
  carregar(): Promise<FluxoJson>;
  verTudo(): void;
}): Lente {
  const { raiz, palco, grafo, t, carregar, verTudo } = opcoes;
  const doc = raiz.ownerDocument;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texto = ''): HTMLElementTagNameMap[K] => {
    const e = doc.createElement(tag);
    e.className = classe;
    e.textContent = texto;
    return e;
  };
  const barra = el('div', 'flow-lente');
  barra.hidden = true;
  const status = el('p', 'flow-lente__status');
  status.setAttribute('role', 'status');
  const escolher = el('button', 'flow-lente__botao', t('flow.lente.escolher'));
  escolher.type = 'button';
  escolher.dataset.prefsAbrir = '';
  const limpar = el('button', 'flow-lente__botao', t('flow.lente.verTudo'));
  limpar.type = 'button';
  limpar.addEventListener('click', verTudo);
  const legenda = el('ul', 'flow-lente__legenda');
  for (const m of [...MARCAS, 'fora'] as const) {
    const item = el('li', '');
    item.append(el('span', `flow-lente__marca flow-lente__marca--${m}`, m === 'fora' ? '' : m), ` ${t(`flow.lente.${m}`)}`);
    legenda.append(item);
  }
  barra.append(status, escolher, limpar, legenda);
  palco.before(barra);
  let vez = 0;

  return {
    async aplicar(papeis) {
      const minha = ++vez;
      if (papeis.length === 0) {
        barra.hidden = true;
        marcarPalco(palco, t, undefined);
        return;
      }
      let fluxo: FluxoJson;
      try {
        fluxo = await carregar();
      } catch {
        return; // without the flow data the diagram stays as it is
      }
      if (minha !== vez) return;
      const escolhidos = new Set(papeis);
      marcarPalco(palco, t, marcasDosPapeis(fluxo, grafo, escolhidos));
      // A role without a part in this demand is not in its data: the preferences box lists every role by name.
      const nomeDe = (id: string): string =>
        fluxo.papeis.find((p) => p.id === id)?.nome ??
        [...doc.querySelectorAll<HTMLInputElement>('[data-prefs] input')].find((i) => i.value === id)?.parentElement?.textContent?.trim() ??
        id;
      const nomes = papeis.map(nomeDe).join(', ');
      const passos = passosDosPapeis(fluxo, grafo, escolhidos).length;
      const texto = passos ? t('flow.lente.status', { nomes, n: passos }) : t('flow.lente.semPassos', { nomes });
      if (status.textContent !== texto) status.textContent = texto;
      barra.hidden = false;
    },
    destruir() {
      vez++;
      barra.remove();
    },
  };
}

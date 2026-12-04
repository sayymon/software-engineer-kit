// SPDX-License-Identifier: MIT
// What every part of the Ecossistema page shares: the loaded model, the UI strings and the chip that jumps to a node.
// main.ts builds it once; painel.ts, legenda.ts and busca.ts receive it.
import { corDe, formaDe } from '@lib/experience/ecosystem/camadas';
import type { Modelo } from './dados';
import { icone } from './icones';

export type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;

export interface BaseDoEcossistema {
  base: string;
  locale: 'pt-BR' | 'en';
  modelo: Modelo;
  tr: Traduzir;
  tipoRotulo(tipo: string): string;
  /** Chip with the node icon and name; a click focuses the node. */
  linkBotao(i: number, rotulo?: string): HTMLButtonElement;
}

export function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`ecossistema: elemento #${id} ausente`);
  return el as T;
}

export function criarLinkBotao(modelo: Modelo, irPara: (i: number) => void): (i: number, rotulo?: string) => HTMLButtonElement {
  return (i, rotulo) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'eco-chip';
    b.dataset.idx = String(i);
    const t = modelo.tipos[modelo.tipoDoNo[i]];
    b.append(icone(formaDe(t), corDe(t), 14), document.createTextNode(rotulo ?? modelo.nomes[i]));
    b.onclick = () => irPara(i);
    return b;
  };
}

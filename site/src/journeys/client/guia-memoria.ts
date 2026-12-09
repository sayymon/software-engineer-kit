// SPDX-License-Identifier: MIT
// What SEK AI Bot remembers, all in the browser: the conversation while the tab lives and whether the person turned the model on.
import type { Estado } from '@lib/common/guia/conversa';

const CONVERSA = 'software-engineering-kit:bot-conversa';
const MODELO = 'software-engineering-kit:bot-modelo';
const MAXIMO = 80;

export type Entrada =
  | { tipo: 'fala'; texto: string; eu?: boolean }
  | { tipo: 'grupo'; texto: string }
  | { tipo: 'cartao'; nome: string; url: string; resumo?: string; aba?: boolean };

export interface Memoria {
  locale: string;
  /** Page of the last greeting, so another page greets again. */
  pagina: string;
  estado: Estado;
  entradas: Entrada[];
}

export function lerMemoria(win: Window, locale: string): Memoria | undefined {
  try {
    const m = JSON.parse(win.sessionStorage.getItem(CONVERSA) ?? 'null') as Memoria | null;
    return m?.locale === locale && Array.isArray(m.entradas) ? m : undefined;
  } catch {
    return undefined;
  }
}
export function guardarMemoria(win: Window, m: Memoria | undefined): void {
  try {
    if (m) win.sessionStorage.setItem(CONVERSA, JSON.stringify({ ...m, entradas: m.entradas.slice(-MAXIMO) }));
    else win.sessionStorage.removeItem(CONVERSA);
  } catch {}
}
export function modeloLigado(win: Window): boolean {
  try {
    return win.localStorage.getItem(MODELO) === 'sim';
  } catch {
    return false;
  }
}
export function ligarModelo(win: Window, ligado: boolean): void {
  try {
    if (ligado) win.localStorage.setItem(MODELO, 'sim');
    else win.localStorage.removeItem(MODELO);
  } catch {}
}

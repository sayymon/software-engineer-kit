// SPDX-License-Identifier: MIT
// Sound energy for the backdrop (spec telas-largas, Requirement 5): the generated ambient publishes `kit:som` events with
// a value from 0 to 1; the circuit and the particles read the latest one. Without events for half a second it falls to 0,
// and it stays 0 when the person asks for reduced motion (the sound plays, the backdrop stays still).
import { menosMovimento } from '../scripts/movimento';

export const EVENTO_DO_SOM = 'kit:som';

let valor = 0;
let quando = 0;

if (typeof window !== 'undefined') {
  window.addEventListener(EVENTO_DO_SOM, (e) => {
    valor = Math.min(1, Math.max(0, Number((e as CustomEvent<number>).detail) || 0));
    quando = performance.now();
  });
}

const reduzido = (): boolean => typeof document !== 'undefined' && menosMovimento(document);

export function energiaDoSom(agora = typeof performance !== 'undefined' ? performance.now() : 0): number {
  if (agora - quando > 500 || reduzido()) return 0;
  return valor;
}

/** Mean of the low bins of an analyser frame (kick and bass), from 0 to 1. */
export function energiaDasFaixas(bins: ArrayLike<number>, ate = 16): number {
  const n = Math.min(ate, bins.length);
  if (n === 0) return 0;
  let soma = 0;
  for (let i = 0; i < n; i++) soma += bins[i]!;
  return soma / (n * 255);
}

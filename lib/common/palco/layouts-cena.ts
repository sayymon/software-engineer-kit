// SPDX-License-Identifier: MIT
// Layout of scene 2 of the Home: one icon per demand, drawn with particles. (The journeys scene draws icons since spec
// home-cenas-e-mapas; its old brain-and-books layout left with spec arrumacao-pos-arquitetura.)
import { layoutVazio, preencherPoeira, semeada, type Layout } from './layouts';

type Cor = readonly [number, number, number];

function pôr(l: Layout, i: number, x: number, y: number, z: number, tam: number, cor: Cor, brilho = 1): void {
  l.posicoes[i * 4] = x;
  l.posicoes[i * 4 + 1] = y;
  l.posicoes[i * 4 + 2] = z;
  l.posicoes[i * 4 + 3] = tam;
  l.cores[i * 3] = Math.min(1, cor[0] * brilho);
  l.cores[i * 3 + 1] = Math.min(1, cor[1] * brilho);
  l.cores[i * 3 + 2] = Math.min(1, cor[2] * brilho);
}

// ----- Scene 2: one icon per demand ---------------------------------------------------------------------------------

/** `pontos` are normalized (0..1) positions inside a square drawing of the icon. */
export function layoutIcone(
  pontos: ReadonlyArray<readonly [number, number]>,
  centro: readonly [number, number],
  tamanho: number,
  n: number,
  cor: Cor,
  seed: number,
): Layout {
  const l = layoutVazio(n);
  const r = semeada(seed);
  const m = Math.min(pontos.length, Math.floor(n * 0.6));
  const passo = pontos.length / Math.max(m, 1);
  for (let i = 0; i < m; i++) {
    const p = pontos[Math.floor(i * passo)];
    pôr(l, i, centro[0] + (p[0] - 0.5) * tamanho, centro[1] - (p[1] - 0.5) * tamanho, (r() - 0.5) * 0.5, 0.5 + r() * 0.3, cor, 0.95);
  }
  // A faint orbit ring around the icon.
  const aneis = Math.min(Math.floor(n * 0.12), n - m);
  for (let k = 0; k < aneis; k++) {
    const ang = (k / aneis) * Math.PI * 2;
    pôr(l, m + k, centro[0] + Math.cos(ang) * tamanho * 0.72, centro[1] + Math.sin(ang) * tamanho * 0.72, (r() - 0.5) * 0.3, 0.5, cor, 0.5);
  }
  preencherPoeira(l, m + aneis, seed + 2, [0.45, 0.55, 0.85]);
  return l;
}

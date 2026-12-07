// SPDX-License-Identifier: MIT
// Demand icons for the particles: colors, the neutral icon and the sampler. Used by the Home and the Fluxos Area.

/** Color of each demand icon (Okabe-Ito based). */
export const COR_DEMANDA: Record<string, string> = {
  feature: '#56B4E9',
  bug: '#D55E00',
  incidente: '#E69F00',
  chore: '#9fb2d9',
  seguranca: '#009E73',
  spike: '#CC79A7',
  divida_tecnica: '#F0E442',
  infraestrutura: '#56B4E9',
  teste_qa: '#009E73',
  documentacao: '#7aa8ff',
  migracao: '#E69F00',
  descontinuacao: '#aab3c5',
  proposta: '#DDAA33',
  apresentacao: '#44AA99',
  mentoria: '#AA4499',
  projeto: '#117733',
  programa: '#882255',
  sustentacao_de_produto: '#88CCEE',
  formacao_de_time: '#999933',
  criacao_de_unidade: '#6699CC',
};
/** Neutral branching icon shown before a demand is chosen. */
export const ICONE_PADRAO = 'M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9';
const cacheIcones = new Map<string, Array<[number, number]>>();
/** Rasterizes a 24x24 stroke icon and returns its points (0..1) for the particles. */
export function amostrarIcone(caminho: string, maximo = 900): Array<[number, number]> {
  const memo = cacheIcones.get(caminho);
  if (memo) return memo;
  const T = 240;
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(T / 24, T / 24);
  g.strokeStyle = '#fff';
  g.lineWidth = 2.1;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(new Path2D(caminho));
  const dados = g.getImageData(0, 0, T, T).data;
  const todos: Array<[number, number]> = [];
  for (let y = 0; y < T; y += 2) for (let x = 0; x < T; x += 2) if (dados[(y * T + x) * 4 + 3] > 120) todos.push([x / T, y / T]);
  const passo = Math.max(1, todos.length / maximo);
  const saida: Array<[number, number]> = [];
  for (let i = 0; i < todos.length && saida.length < maximo; i += passo) saida.push(todos[Math.floor(i)]);
  cacheIcones.set(caminho, saida);
  return saida;
}

// SPDX-License-Identifier: MIT
// Colors of the Mermaid port: validation, lighten and darken with Python rounding, and the WCAG text color.
const COR_PADRAO = '#CCCCCC';
const RE_COR = /^#[0-9A-Fa-f]{6}$/;

/** Python `round()` (half to even) so colors match the reference exactly. */
function pyRound(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d < 0.5) return f;
  if (d > 0.5) return f + 1;
  return f % 2 === 0 ? f : f + 1;
}
const rgb = (cor: string): [number, number, number] => [
  Number.parseInt(cor.slice(1, 3), 16),
  Number.parseInt(cor.slice(3, 5), 16),
  Number.parseInt(cor.slice(5, 7), 16),
];
const hex = (r: number, g: number, b: number): string =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.max(0, Math.min(255, pyRound(v)))
        .toString(16)
        .toUpperCase()
        .padStart(2, '0'),
    )
    .join('');

export function corValida(cor: unknown): string {
  return typeof cor === 'string' && RE_COR.test(cor) ? cor.toUpperCase() : COR_PADRAO;
}
export function clarear(cor: string, fracao: number): string {
  const [r, g, b] = rgb(cor);
  return hex(r + (255 - r) * fracao, g + (255 - g) * fracao, b + (255 - b) * fracao);
}
export function escurecer(cor: string, fracao: number): string {
  const [r, g, b] = rgb(cor);
  return hex(r * (1 - fracao), g * (1 - fracao), b * (1 - fracao));
}
function luminancia(cor: string): number {
  const canal = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(cor).map(canal) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Black or white, whichever has the better WCAG contrast over `fundo`. */
export function corTexto(fundo: string): string {
  const lum = luminancia(fundo);
  return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? '#000000' : '#FFFFFF';
}

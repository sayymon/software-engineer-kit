// SPDX-License-Identifier: MIT
// Text and ids of the Mermaid port: cleaning, escapes, injective node ids and label wrapping, byte for byte with the
// Python reference (`guias_diagrama.py`).
const RESERVADAS = new Set([
  'end',
  'graph',
  'flowchart',
  'subgraph',
  'style',
  'class',
  'classdef',
  'click',
  'linkstyle',
  'default',
  'direction',
  'call',
  'href',
  'interpolate',
]);
const RE_ID_SEGURO = /^[A-Za-z][A-Za-z0-9_]*$/;

/** Python truthiness for the values the reference tests with `or`. */
export const truthy = (v: unknown): boolean => !(v == null || v === '' || v === 0 || v === false || (Array.isArray(v) && v.length === 0));
export const or = <T>(v: T | null | undefined, d: T): T => (truthy(v) ? (v as T) : d);
export const codePoints = (s: string): number => [...s].length;

// ---------------------------------------------------------------- text and ids
const RE_TRAVESSAO_ESPACADO = /\s+[\u2012-\u2015\u2212]\s+/g;
const RE_TRAVESSAO = /[\u2012-\u2015\u2212]/g;
// eslint-disable-next-line no-control-regex
// biome-ignore lint/suspicious/noControlCharactersInRegex: strips control characters on purpose (they break Mermaid labels)
const RE_CONTROLE = /[\x00-\x08\x0b-\x1f\x7f\u2028\u2029\u0085]/g;

/** Replaces dashes with a comma (spaced) or a hyphen (attached). */
export function semTravessoes(texto: string): string {
  return texto.replace(RE_TRAVESSAO_ESPACADO, ', ').replace(RE_TRAVESSAO, '-');
}

export function limparTexto(valor: unknown): string {
  let texto = valor == null ? '' : String(valor);
  texto = texto.replace(/\t/g, ' ').replace(/\r/g, ' ').replace(/\n/g, ' ').replace(RE_CONTROLE, ' ');
  texto = semTravessoes(texto);
  return texto.replace(/ {2,}/g, ' ').trim();
}

const ESCAPES: Array<[string, string]> = [
  ['#', '#35;'],
  ['"', '#quot;'],
  ['<', '#lt;'],
  ['>', '#gt;'],
  ['&', '#amp;'],
  ['`', '#96;'],
  ['%', '#37;'],
  ['\\', '#92;'],
];

export function escaparRotulo(valor: unknown): string {
  let texto = limparTexto(valor);
  for (const [origem, destino] of ESCAPES) texto = texto.split(origem).join(destino);
  return texto;
}

/** Mermaid node id. Injective: distinct ids never collide. */
export function sanitizarId(id: string): string {
  if (RE_ID_SEGURO.test(id) && !RESERVADAS.has(id.toLowerCase()) && !id.startsWith('x_') && !id.startsWith('z_')) return id;
  const partes = [...id].map((c) => (/^[A-Za-z0-9]$/.test(c) ? c : `_${(c.codePointAt(0) as number).toString(16)}_`));
  return `x_${partes.join('')}`;
}

export const idSg = (raiaId: string) => `z_SG_${sanitizarId(raiaId)}`;
export const idSubgraph = idSg;

export const LIMITE_LINHA_GATEWAY = 20;
export const FONTE_GATEWAY_PX = 11;

/** Breaks text into lines of at most `limite` characters without splitting words. */
export function quebrarRotulo(valor: unknown, limite = LIMITE_LINHA_GATEWAY): string[] {
  const palavras = limparTexto(valor).split(' ');
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of palavras) {
    if (!palavra) continue;
    if (atual && codePoints(atual) + 1 + codePoints(palavra) > limite) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = atual ? `${atual} ${palavra}` : palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [''];
}

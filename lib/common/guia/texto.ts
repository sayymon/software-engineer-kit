// SPDX-License-Identifier: MIT
// Text normalization shared by the guided conversation (spec autoavaliacao-com-ia-local).
export const normalizar = (texto: string): string => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();

const VAZIAS = new Set(
  'que qual quais como para com uma uns umas dos das nos nas por mais meu minha voce recomenda recomendar estudar usar dia ferramenta ferramentas tecnica tecnicas desenvolvimento software quero preciso devo sobre isso esta estou sou tem alguma algum indica ajuda onde comeco faco fazer conduzir tratar aprender'.split(
    ' ',
  ),
);
const CURTAS = new Set(['ia', 'qa', 'ci', 'cd']);
const raiz = (p: string): string =>
  p.length > 4
    ? p
        .replace(/(coes|cao)$/, 'ca')
        .replace(/(oes|ao)$/, '')
        .replace(/s$/, '')
    : p;

export const palavras = (texto: string): string[] =>
  (normalizar(texto).match(/[a-z0-9+#]{2,}/g) ?? []).filter((p) => (p.length > 2 || CURTAS.has(p)) && !VAZIAS.has(p)).map(raiz);

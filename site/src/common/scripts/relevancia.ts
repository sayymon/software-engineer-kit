// SPDX-License-Identifier: MIT
// Relevance of the search results (correcoes-da-avaliacao D09, D10). Pagefind matches a prefix of the last term and, when a
// term matches nothing, shortens it until something matches ("xyzzyqwe" ends up matching "x"). Its score does not tell these
// apart, so the results are classified by the words of the page: every term as a whole word comes first, then pages where
// every term only starts a word; a page where some term matched only a shorter word is dropped.
import { normalizarTexto } from '@lib/common/texto';

/** Words in lower case without diacritics, so "Raciocínio" and "raciocinio" are the same word. */
export function palavras(texto: string): string[] {
  return normalizarTexto(texto).match(/[\p{L}\p{N}]+/gu) ?? [];
}

export type Casamento = 'inteiro' | 'prefixo' | 'nenhum';

/** How the page text matches every term of the query: the weakest term decides. */
export function casamento(consulta: string, texto: string): Casamento {
  const termos = palavras(consulta);
  if (termos.length === 0) return 'nenhum';
  const doTexto = new Set(palavras(texto));
  let resultado: Casamento = 'inteiro';
  for (const termo of termos) {
    if (doTexto.has(termo)) continue;
    let prefixo = false;
    for (const p of doTexto)
      if (p.startsWith(termo)) {
        prefixo = true;
        break;
      }
    if (!prefixo) return 'nenhum';
    resultado = 'prefixo';
  }
  return resultado;
}

/**
 * Whole-word results first, then prefix-only ones; the order of the engine is kept inside each group, except that a page
 * whose title is the query itself comes first among the whole-word ones.
 */
export function ordenarPorRelevancia<T>(
  consulta: string,
  itens: readonly T[],
  texto: (item: T) => string,
  titulo: (item: T) => string = () => '',
): { inteiros: T[]; prefixos: T[] } {
  const alvo = palavras(consulta).join(' ');
  const exatos: T[] = [];
  const inteiros: T[] = [];
  const prefixos: T[] = [];
  for (const item of itens) {
    const c = casamento(consulta, texto(item));
    if (c === 'inteiro') (palavras(titulo(item)).join(' ') === alvo ? exatos : inteiros).push(item);
    else if (c === 'prefixo') prefixos.push(item);
  }
  return { inteiros: [...exatos, ...inteiros], prefixos };
}

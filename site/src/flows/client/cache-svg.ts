// SPDX-License-Identifier: MIT
// SVG cache of the Diagrama redraws (spike decision: 6 sets, 24 MiB of SVG text), least recently used out first.
// Its own module so the Perspectiva contract (contrato.ts) can name it without importing the redraw queue.
export const CACHE_MAX_CONJUNTOS = 6;
export const CACHE_MAX_BYTES = 24 * 1024 * 1024;

const bytesDe = (texto: string): number => (typeof TextEncoder === 'undefined' ? texto.length : new TextEncoder().encode(texto).length);

/** LRU cache of SVG text bounded by entry count and total bytes. An SVG bigger than the byte limit is not stored. */
export class CacheDeSvg {
  private readonly itens = new Map<string, { svg: string; bytes: number }>();
  private total = 0;

  constructor(
    readonly maxConjuntos = CACHE_MAX_CONJUNTOS,
    readonly maxBytes = CACHE_MAX_BYTES,
  ) {}

  get tamanho(): number {
    return this.itens.size;
  }

  get bytes(): number {
    return this.total;
  }

  has(chave: string): boolean {
    return this.itens.has(chave);
  }

  /** Cached SVG, marked as the most recently used. */
  get(chave: string): string | undefined {
    const item = this.itens.get(chave);
    if (!item) return undefined;
    this.itens.delete(chave);
    this.itens.set(chave, item);
    return item.svg;
  }

  /** Stores `svg`, evicting the least recently used entries to fit. Returns false when it alone exceeds the byte limit. */
  set(chave: string, svg: string): boolean {
    this.remover(chave);
    const bytes = bytesDe(svg);
    if (bytes > this.maxBytes || this.maxConjuntos < 1) return false;
    this.itens.set(chave, { svg, bytes });
    this.total += bytes;
    for (const [antiga] of this.itens) {
      if (this.itens.size <= this.maxConjuntos && this.total <= this.maxBytes) break;
      this.remover(antiga);
    }
    return true;
  }

  remover(chave: string): void {
    const item = this.itens.get(chave);
    if (!item) return;
    this.total -= item.bytes;
    this.itens.delete(chave);
  }

  limpar(): void {
    this.itens.clear();
    this.total = 0;
  }
}

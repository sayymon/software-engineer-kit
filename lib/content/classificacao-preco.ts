// SPDX-License-Identifier: MIT
import type { Plano } from '../schema/planos';

/**
 * Price classification computed at build time (spec revisao-editorial-agnostica, R3.3 to R3.5).
 * Nothing here is declared by hand: it reads the structured plans, so there is no manual "cheapest" list.
 */
export type ClasseDePreco = 'gratuito' | 'gratuito-com-pago' | 'pago' | 'nao-verificado';

export type Classificacao = {
  classe: ClasseDePreco;
  /** Lowest paid plan of the product, with the unit it is quoted in. For `pago` and `gratuito-com-pago`. */
  menor?: { valorUSD: number; unidade: string };
};

/** Price kept in the old fields while the migration is not finished. Free text unit: never compared. */
export type PrecoLegado = { verificado: boolean; usd?: number; unidade?: string };

export function classificar(planos: Plano[] | undefined, legado?: PrecoLegado): Classificacao {
  if (planos && planos.length > 0) {
    // A paid plan quoted at 0 is a data gap, not a price: it never becomes "the cheapest paid plan".
    const pagos = planos.filter((p) => p.cobranca !== 'gratuito' && p.unidade && p.valorUSD > 0);
    const menor = pagos.length > 0 ? pagos.reduce((a, b) => (menorQue(b, a) ? b : a)) : undefined;
    const preco = menor ? { menor: { valorUSD: menor.valorUSD, unidade: menor.unidade! } } : {};
    // A free plan with paid tiers keeps both facts: it starts free, and the paid tier is still shown.
    if (planos.some((p) => p.cobranca === 'gratuito')) return menor ? { classe: 'gratuito-com-pago', ...preco } : { classe: 'gratuito' };
    if (menor) return { classe: 'pago', ...preco };
  }
  if (legado?.verificado && legado.usd === 0) return { classe: 'gratuito' };
  if (legado?.verificado && typeof legado.usd === 'number' && legado.usd > 0) {
    return { classe: 'pago', ...(legado.unidade ? { menor: { valorUSD: legado.usd, unidade: legado.unidade } } : {}) };
  }
  return { classe: 'nao-verificado' };
}

/** Plans of different units are never compared: only the same unit decides which is cheaper. */
function menorQue(a: Plano, b: Plano): boolean {
  return a.unidade === b.unidade && a.valorUSD < b.valorUSD;
}

/** Negative when `a` is cheaper than `b`, `null` when the units differ and there is nothing to compare. */
export function compararPreco(a: Classificacao, b: Classificacao): number | null {
  if (!a.menor || !b.menor || a.menor.unidade !== b.menor.unidade) return null;
  return a.menor.valorUSD - b.menor.valorUSD;
}

export type ItemClassificado<T> = { item: T; preco: Classificacao };

export type Grupos<T> = {
  gratuito: Array<ItemClassificado<T>>;
  /** Free to start, with paid tiers on top: ordered by name, never mixed with the paid price ranking. */
  gratuitoComPago: Array<ItemClassificado<T>>;
  /** Paid items grouped by unit, each group ordered from cheapest. The first of a group is the cheapest of that unit. */
  pago: Array<{ unidade: string; itens: Array<ItemClassificado<T>> }>;
  /** Paid, but the price has no unit (legacy field): shown, never ordered. */
  semUnidade: Array<ItemClassificado<T>>;
  naoVerificado: Array<ItemClassificado<T>>;
};

export function agruparPorPreco<T>(itens: Array<ItemClassificado<T>>, nome: (i: T) => string): Grupos<T> {
  const porNome = (a: ItemClassificado<T>, b: ItemClassificado<T>) => nome(a.item).localeCompare(nome(b.item), 'pt-BR');
  const gratuito = itens.filter((i) => i.preco.classe === 'gratuito').sort(porNome);
  const gratuitoComPago = itens.filter((i) => i.preco.classe === 'gratuito-com-pago').sort(porNome);
  const naoVerificado = itens.filter((i) => i.preco.classe === 'nao-verificado').sort(porNome);
  const pagos = itens.filter((i) => i.preco.classe === 'pago');
  const semUnidade = pagos.filter((i) => !i.preco.menor).sort(porNome);
  const porUnidade = new Map<string, Array<ItemClassificado<T>>>();
  for (const i of pagos) if (i.preco.menor) (porUnidade.get(i.preco.menor.unidade) ?? porUnidade.set(i.preco.menor.unidade, []).get(i.preco.menor.unidade)!).push(i);
  const pago = [...porUnidade.entries()]
    .map(([unidade, lista]) => ({ unidade, itens: lista.sort((a, b) => compararPreco(a.preco, b.preco)! || porNome(a, b)) }))
    .sort((a, b) => b.itens.length - a.itens.length || a.unidade.localeCompare(b.unidade));
  return { gratuito, gratuitoComPago, pago, semUnidade, naoVerificado };
}

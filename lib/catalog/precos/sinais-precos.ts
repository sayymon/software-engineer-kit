// SPDX-License-Identifier: MIT
// Signals from price aggregators (spec precos-automatizados, R6): they say where to look on the official page, never what to store.
// Pure: the HTTP lives in tools/precos/sinais.ts. Amounts in a currency other than USD are dropped, as in the proposal tool.
import type { Plano } from '../schema/planos';

export type TipoDeSinal = 'mudanca-declarada' | 'divergencia' | 'descoberta';
export type Sinal = { produto: string; tipo: TipoDeSinal; fonte: 'pricepulse' | 'verifiedpricing'; detalhe: string; data: string };

export type EmpresaPricePulse = {
  slug: string;
  name: string;
  url?: string;
  last_change?: string;
  change_type?: string;
  old_price?: string;
  new_price?: string;
  summary?: string;
};
export type ProdutoParaSinal = { id: string; site?: string };
export type ObservacaoVp = { amount?: string | null; currency?: string | null };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const host = (u?: string) =>
  u
    ? norm(
        u
          .replace(/^https?:\/\//, '')
          .replace(/^www\./, '')
          .split('/')[0] ?? '',
      )
    : '';

/** "2026-03" is the last day of that month, so a plan read in March is not older than the change. */
function fimDoMes(anoMes: string): number {
  const [a, m] = anoMes.split('-').map(Number);
  return a && m ? Date.UTC(a, m, 0) : Number.NaN;
}

export function casarPricePulse(empresas: EmpresaPricePulse[], produtos: ProdutoParaSinal[], planos: Map<string, Plano[]>, data: string): Sinal[] {
  const out: Sinal[] = [];
  for (const e of empresas) {
    const achado = produtos.find((p) => norm(p.id) === norm(e.name) || norm(p.id) === norm(e.slug) || (host(p.site) !== '' && host(p.site) === host(e.url)));
    if (!achado) continue;
    const lista = planos.get(achado.id);
    const resumo = e.summary ?? [e.old_price, e.new_price].filter(Boolean).join(' para ');
    if (!lista?.length) {
      out.push({
        produto: achado.id,
        tipo: 'descoberta',
        fonte: 'pricepulse',
        detalhe: `mudança declarada em ${e.last_change ?? 'data não informada'}: ${resumo}`,
        data,
      });
      continue;
    }
    const lido = Math.max(...lista.map((p) => Date.parse(p.data)));
    if (e.last_change && fimDoMes(e.last_change) <= lido) continue;
    out.push({ produto: achado.id, tipo: 'mudanca-declarada', fonte: 'pricepulse', detalhe: `${e.last_change ?? 'sem data'}: ${resumo}`, data });
  }
  return out;
}

const ehDolar = (c?: string | null) => c === 'USD' || c === '$';

/** Positive USD amounts of the observations, without repeats. */
export function valoresEmDolar(observacoes: ObservacaoVp[]): number[] {
  const valores = observacoes
    .filter((o) => ehDolar(o.currency))
    .map((o) => Number(o.amount))
    .filter((v) => Number.isFinite(v) && v > 0);
  return [...new Set(valores)].sort((a, b) => a - b);
}

/** A divergence is an aggregator with USD amounts and none of them near a paid plan we store (5%). */
export function sinalDoVerifiedPricing(produto: string, planos: Plano[] | undefined, valores: number[], data: string): Sinal | null {
  if (!valores.length) return null;
  const lista = valores.map((v) => `US$ ${v}`).join(', ');
  const pagos = (planos ?? []).map((p) => p.valorUSD).filter((v) => v > 0);
  if (!planos?.length) return { produto, tipo: 'descoberta', fonte: 'verifiedpricing', detalhe: `valores em dólar: ${lista}`, data };
  if (!pagos.length) return null;
  const algumPerto = valores.some((v) => pagos.some((p) => Math.abs(v - p) <= Math.max(0.01, p * 0.05)));
  return algumPerto
    ? null
    : {
        produto,
        tipo: 'divergencia',
        fonte: 'verifiedpricing',
        detalhe: `agregador: ${lista}; gravado: ${[...new Set(pagos)].map((v) => `US$ ${v}`).join(', ')}`,
        data,
      };
}

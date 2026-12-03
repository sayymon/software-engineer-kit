// SPDX-License-Identifier: MIT
// Queue of products worth reading on the official page this week (spec precos-automatizados, R4 and R6, D12).
// Pure: it joins signals, stale plans and the most referenced products without a plan, and cuts at `limite`.
import type { Sinal } from './sinais-precos';

export type ItemDaFila = { produto: string; prioridade: number; motivos: string[] };

export type EntradaDaFila = {
  sinais: Sinal[];
  vencidos: Array<{ produto: string; data: string }>;
  semPlano: Array<{ id: string; referencias: number }>;
  /** Products a person decided to read by hand: the tool does not queue them. */
  leituraManual?: string[];
  limite: number;
};

// Lower first: a declared change or a divergence, then a stale plan, then a discovery, then references.
const PRIORIDADE = { mudanca: 0, vencido: 1, descoberta: 2, referencias: 3 } as const;

export function montarFila(e: EntradaDaFila): ItemDaFila[] {
  const manual = new Set(e.leituraManual ?? []);
  const itens = new Map<string, ItemDaFila & { refs: number }>();
  const refs = new Map(e.semPlano.map((p) => [p.id, p.referencias]));
  const soma = (produto: string, prioridade: number, motivo: string) => {
    if (manual.has(produto)) return;
    const atual = itens.get(produto);
    if (atual) {
      atual.prioridade = Math.min(atual.prioridade, prioridade);
      if (!atual.motivos.includes(motivo)) atual.motivos.push(motivo);
    } else itens.set(produto, { produto, prioridade, motivos: [motivo], refs: refs.get(produto) ?? 0 });
  };
  for (const s of e.sinais) soma(s.produto, s.tipo === 'descoberta' ? PRIORIDADE.descoberta : PRIORIDADE.mudanca, `${s.fonte} ${s.tipo}: ${s.detalhe}`);
  for (const v of e.vencidos) soma(v.produto, PRIORIDADE.vencido, `plano lido em ${v.data}`);
  for (const p of e.semPlano) soma(p.id, PRIORIDADE.referencias, `sem plano, ${p.referencias} notas apontam`);
  return [...itens.values()]
    .sort((a, b) => a.prioridade - b.prioridade || b.refs - a.refs || a.produto.localeCompare(b.produto))
    .slice(0, Math.max(0, e.limite))
    .map(({ produto, prioridade, motivos }) => ({ produto, prioridade, motivos }));
}

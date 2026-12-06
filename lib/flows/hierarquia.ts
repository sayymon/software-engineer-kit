// SPDX-License-Identifier: MIT
// Hierarchy of demands (spec hierarquia-de-demandas, P1 to P3): a projeto or a programa declares `tipo: orquestra` links on its
// nodes; the children of a demand and the demands it can be part of are computed here, never authored.
type Item = Record<string, unknown>;

export const NIVEIS_DE_DEMANDA = ['execucao', 'projeto', 'programa'] as const;
export type NivelDeDemanda = (typeof NIVEIS_DE_DEMANDA)[number];

export type Hierarquia = { nivel: NivelDeDemanda; filhas: string[]; pais: string[] };

const lista = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]).filter((x) => x !== null && typeof x === 'object') : []);

/** Level of a demand: execucao when the guide does not say. */
export function nivelDaDemanda(demanda: Item | undefined): NivelDeDemanda {
  const n = demanda?.nivel;
  return (NIVEIS_DE_DEMANDA as readonly unknown[]).includes(n) ? (n as NivelDeDemanda) : 'execucao';
}

/**
 * Level, children and parents of every demand of the guide document, in the order the links appear. Children are the targets
 * of `orquestra` links on the demand's nodes; parents are the demands whose `orquestra` links point to it.
 */
export function hierarquiaDoGuia(doc: { demandas?: unknown; raias?: unknown; decisoes?: unknown }): Map<string, Hierarquia> {
  const saida = new Map<string, Hierarquia>();
  for (const d of lista(doc.demandas)) saida.set(String(d.id), { nivel: nivelDaDemanda(d), filhas: [], pais: [] });
  const demandaDaRaia = new Map(lista(doc.raias).map((r) => [String(r.id), String(r.demanda)]));
  for (const no of lista(doc.decisoes)) {
    const pai = demandaDaRaia.get(String(no.raia)) ?? (typeof no.demanda === 'string' ? no.demanda : undefined);
    if (pai === undefined) continue;
    for (const lig of lista(no.ligacoes)) {
      if (lig.tipo !== 'orquestra') continue;
      const filha = String(lig.demanda_destino);
      const p = saida.get(pai);
      const f = saida.get(filha);
      if (!p || !f) continue;
      if (!p.filhas.includes(filha)) p.filhas.push(filha);
      if (!f.pais.includes(pai)) f.pais.push(pai);
    }
  }
  return saida;
}

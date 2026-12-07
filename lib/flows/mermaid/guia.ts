// SPDX-License-Identifier: MIT
// Practical guides (kit addition): a GuiaPratico front matter becomes a guide document and its views.
import { comRotulosLegiveis, gerarGrafo } from '../graph';
import { corValida } from './cores';
import { gerarDiagramaDoGrafo, visoesDaDemanda } from './grafo';
import { mostrarIdNoRotulo, PREFIXO_RAIA } from './pecas';
import { truthy } from './texto';
import type { Item } from './types';

/** Practical guide front matter (GuiaPratico) to the guide document shape (`demandas`, `raias`, `decisoes`). */
export function guiaParaDoc(fm: Item): Item {
  const gid = String(fm.id);
  const raias = fm.raias.map((r: Item) => ({
    id: r.id,
    nome: r.nome,
    demanda: gid,
    responsabilidade: r.responsabilidade ?? '',
    cor: r.cor,
    orquestradora: Boolean(r.orquestradora),
  }));
  const decisoes = fm.nos.map((n: Item) => {
    const d: Item = { id: n.id, raia: n.raia, tipo: n.tipo, rotulo: n.rotulo ?? '', proximo: [...(n.proximo ?? [])] };
    for (const k of ['raia_chamada', 'retorno']) if (truthy(n[k])) d[k] = n[k];
    return d;
  });
  return { demandas: [{ id: gid, nome: fm.nome, sigla: fm.sigla }], raias, decisoes };
}

export type VisaoDoGuia = { visao: string; raia: string | null; cor: string | null; mmd: string; mapa: Record<string, string> };

/**
 * Views of a guide in order `visao`, `raia:<id>`..., `completo`, with Mermaid text and the id map. `legivel` draws what the
 * site shows (spec correcoes-da-avaliacao, D04): no id in the node labels and the edge labels from the guide.
 */
export function visoesDoGuia(fm: Item, comLegenda = false, legivel = false): VisaoDoGuia[] {
  if (legivel) {
    mostrarIdNoRotulo(false);
    try {
      return visoes(fm, comLegenda, true);
    } finally {
      mostrarIdNoRotulo(true);
    }
  }
  return visoes(fm, comLegenda, false);
}

function visoes(fm: Item, comLegenda: boolean, legivel: boolean): VisaoDoGuia[] {
  const doc = guiaParaDoc(fm);
  const gid = String(fm.id);
  const cores = new Map<string, string>(fm.raias.map((r: Item) => [String(r.id), corValida(r.cor)]));
  const bruto = gerarGrafo(doc, gid);
  const grafo = legivel ? comRotulosLegiveis(bruto) : bruto;
  return visoesDaDemanda(doc, gid).map((v) => {
    const dg = gerarDiagramaDoGrafo(grafo, v, comLegenda);
    const rid = v.startsWith(PREFIXO_RAIA) ? v.slice(PREFIXO_RAIA.length) : null;
    return { visao: v, raia: rid, cor: rid ? (cores.get(rid) ?? null) : null, mmd: dg.texto, mapa: dg.mapaIds };
  });
}

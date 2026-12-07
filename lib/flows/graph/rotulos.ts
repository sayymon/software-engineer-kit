// SPDX-License-Identifier: MIT
// Spec correcoes-da-avaliacao, D03: readable edge labels for display. The graph keeps the guide ids in its edge labels,
// so the Mermaid text stays byte for byte equal to the old generator (Property 5); the site applies this function before
// drawing and before filling the task panel, and the ids stay in the node ids and in `data-id`.
import type { ArestaDoGrafo, ModeloDeGrafo } from '../schema/grafo';

const ID = /^[a-z0-9]+(_[a-z0-9]+)+$/;
const RETORNO = /^retorno: (\S+)(?: \((\S+)\))?$/;

/** The graph with the edge labels resolved to the guide labels and without the return id inside the end nodes. */
export function comRotulosLegiveis(grafo: ModeloDeGrafo): ModeloDeGrafo {
  const porId = new Map(grafo.nos.map((n) => [n.id, n]));
  // Return id to the label of the end node that returns it, per lane: the same id has other labels in other demands.
  const fimDaRaia = new Map<string, string>();
  for (const n of grafo.nos) if (n.tipo === 'fim' && n.retorno) fimDaRaia.set(`${n.raia}\u0000${n.retorno}`, n.rotulo);

  const legivel = (a: ArestaDoGrafo): string => {
    const origem = porId.get(a.origem);
    const r = a.rotulo;
    const retorno = RETORNO.exec(r);
    if (retorno && origem?.tipo === 'fim') {
      // `retorno: <id>` when one call reaches the lane, `retorno: <id> (<call id>)` when several do.
      const chamada = retorno[2] ? porId.get(retorno[2]) : undefined;
      return chamada ? `retorno: ${chamada.rotulo}` : 'retorno';
    }
    if (origem?.tipo === 'chamada' && origem.raiaChamada) {
      const fim = fimDaRaia.get(`${origem.raiaChamada}\u0000${r}`);
      if (fim) return fim;
    }
    return ID.test(r) ? r.replaceAll('_', ' ') : r;
  };
  const trocar = (as: readonly ArestaDoGrafo[]): ArestaDoGrafo[] => as.map((a) => ({ ...a, rotulo: legivel(a) }));

  return {
    ...grafo,
    nos: grafo.nos.map((n) => {
      if (n.retorno === undefined) return n;
      const { retorno: _retorno, ...semRetorno } = n;
      return semRetorno;
    }),
    arestas: trocar(grafo.arestas),
    ...(grafo.transicoes ? { transicoes: trocar(grafo.transicoes) } : {}),
  };
}

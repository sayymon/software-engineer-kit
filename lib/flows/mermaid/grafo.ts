// SPDX-License-Identifier: MIT
// Views of a demand from its Modelo_de_Grafo (`visao`, `raia:<id>`, `completo`) and every diagram of the guide document.
import { type Contexto, GeracaoError, contexto, lista, pyRepr } from '../graph/contexto';
import { gerarGrafo } from '../graph';
import type { LigacaoDoGrafo, ModeloDeGrafo } from '../schema/grafo';
import { montar } from './montar';
import { type Aresta, type Ligacoes, aresta, COMPLETO, PREFIXO_RAIA, VISAO } from './pecas';
import type { Diagrama, Item } from './types';

const RE_NOME_ARQUIVO = /^[A-Za-z0-9_.-]+$/;

export function raiasOrdenadas(doc: Item, demandaId: string): string[] {
  return [...contexto(doc, demandaId).ordemRaias];
}

/** Views of a demand in stable order: visao, raia:<id>..., completo. */
export function visoesDaDemanda(doc: Item, demandaId: string): string[] {
  const ctx = contexto(doc, demandaId);
  return [VISAO, ...ctx.ordemRaias.map((i) => PREFIXO_RAIA + i), COMPLETO];
}

export function nomeArquivo(demandaId: string, visao: string): string {
  const meio = visao.startsWith(PREFIXO_RAIA) ? visao.slice(PREFIXO_RAIA.length) : visao;
  const nome = `${demandaId}.${meio}.mmd`;
  if (!RE_NOME_ARQUIVO.test(nome)) throw new GeracaoError(`id não pode virar nome de arquivo: ${pyRepr(nome)}`);
  return nome;
}

/**
 * Generates one view: `visao`, `raia:<id>` or `completo`. Compatibility layer: always derives the text
 * from the Modelo_de_Grafo of the demand (`gerarDiagramaDoGrafo`).
 * `comLegenda=false` omits the legend subgraph. `subtarefas=true` expands the subtasks of each task.
 */
export function gerarDiagrama(doc: Item, demandaId: string, visao: string, comLegenda = true, subtarefas = false): Diagrama {
  return gerarDiagramaDoGrafo(gerarGrafo(doc, demandaId), visao, comLegenda, subtarefas);
}

/** Context-shaped view of a Modelo_de_Grafo: only what `montar` reads, no YAML involved. */
export function contextoDoGrafo(grafo: ModeloDeGrafo): Contexto {
  const papeis = new Map<string, string>();
  for (const n of grafo.nos) for (const s of n.subtarefas) if (s.papel !== undefined && s.papelNome !== undefined) papeis.set(s.papel, s.papelNome);
  const raias = new Map<string, Item>(grafo.raias.map((r) => [r.id, { id: r.id, nome: r.nome, cor: r.cor, orquestradora: r.orquestradora }]));
  const nos = new Map<string, Item>(
    grafo.nos.map((n) => {
      const no: Item = { id: n.id, tipo: n.tipo, rotulo: n.rotulo, raia: n.raia };
      if (n.raiaChamada !== undefined) no.raia_chamada = n.raiaChamada;
      if (n.retorno !== undefined) no.retorno = n.retorno;
      if (n.tipo === 'tarefa') {
        no.subtarefas = n.subtarefas.map((s) => {
          const sub: Item = { id: s.id, rotulo: s.rotulo };
          if (s.condicional) sub.quando = true;
          if (s.papel !== undefined) sub.papel = s.papel;
          if (s.responsavel !== undefined) sub.responsavel = s.responsavel;
          return sub;
        });
      }
      return [n.id, no];
    }),
  );
  return {
    demanda: { id: grafo.demanda, nome: grafo.nomeDemanda },
    raias,
    nos,
    todasRaias: raias,
    demandas: new Map(),
    ordemRaias: grafo.raias.map((r) => r.id),
    ordemNos: grafo.nos.map((n) => n.id),
    papeis,
  };
}

/**
 * Text of one view derived from a Modelo_de_Grafo (`visao`, `raia:<id>` or `completo`). Pure TypeScript,
 * no fs or node:*: it runs at build time and in the client. `subtarefas=true` expands the subtasks of each task.
 */
export function gerarDiagramaDoGrafo(grafo: ModeloDeGrafo, visao: string, comLegenda = true, subtarefas = false, agruparRaias = true): Diagrama {
  const ctx = contextoDoGrafo(grafo);
  const ligacoes: Ligacoes = new Map(grafo.nos.filter((n) => n.ligacoes?.length).map((n) => [n.id, n.ligacoes as LigacaoDoGrafo[]]));
  const transicoes = (ids: Set<string>): Aresta[] =>
    (grafo.transicoes ?? []).filter((a) => ids.has(a.origem) && ids.has(a.destino)).map((a) => aresta(a.origem, a.destino, a.rotulo, a.tracejada));
  const daRaia = (rid: string) => new Set(grafo.nos.filter((n) => n.raia === rid).map((n) => n.id));
  if (visao === VISAO) {
    const orq = grafo.raias.find((r) => r.orquestradora);
    if (!orq) throw new GeracaoError(`a demanda ${grafo.demanda} não tem raia orquestradora`);
    const ids = daRaia(orq.id);
    return montar(ctx, [orq.id], ids, transicoes(ids), ligacoes, true, comLegenda, subtarefas);
  }
  if (visao === COMPLETO) {
    const arestas = grafo.arestas.map((a) => aresta(a.origem, a.destino, a.rotulo, a.tracejada));
    return montar(ctx, [...ctx.ordemRaias], new Set(ctx.nos.keys()), arestas, ligacoes, true, comLegenda, subtarefas, agruparRaias);
  }
  if (visao.startsWith(PREFIXO_RAIA)) {
    const rid = visao.slice(PREFIXO_RAIA.length);
    if (!ctx.raias.has(rid)) throw new GeracaoError(`raia desconhecida na demanda ${grafo.demanda}: ${rid}`);
    const ids = daRaia(rid);
    return montar(ctx, [rid], ids, transicoes(ids), ligacoes, false, comLegenda, subtarefas);
  }
  throw new GeracaoError(`visão desconhecida: ${pyRepr(visao)}`);
}

/** All diagrams of the document by file name, in stable order. */
export function gerarTodos(doc: Item, comLegenda = true, subtarefas = false): Map<string, Diagrama> {
  const saida = new Map<string, Diagrama>();
  for (const d of lista(doc, 'demandas')) {
    const demandaId = String(d.id);
    if (d.biblioteca === true) continue;
    if (!lista(doc, 'raias').some((r) => r.demanda === demandaId)) continue;
    const grafo = gerarGrafo(doc, demandaId);
    for (const v of visoesDaDemanda(doc, demandaId)) {
      saida.set(nomeArquivo(demandaId, v), gerarDiagramaDoGrafo(grafo, v, comLegenda, subtarefas));
    }
  }
  return saida;
}

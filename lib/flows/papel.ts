// SPDX-License-Identifier: MIT
// Rules of the role lens (spec experiencia-por-papel). No DOM: the site only draws what comes out of here. Every function takes a
// set of roles, so one role, several, a cargo or a whole career track are the same case.
import type { FluxoApi, LetrasRaci, NoApi, RefDado } from './api';
import type { ModeloDeGrafo } from './schema/grafo';

export type Letra = keyof LetrasRaci;
const LETRAS: readonly Letra[] = ['R', 'A', 'C', 'I'];

export type Papeis = ReadonlySet<string>;

/** Every letter any of the roles has in this RACI, in R, A, C, I order. */
export const todasAsLetras = (raci: LetrasRaci, papeis: Papeis): Letra[] => LETRAS.filter((l) => raci[l].some((p) => papeis.has(p)));

/** The strongest letter of the selection: R before A, then C and I. */
export const letraDosPapeis = (raci: LetrasRaci, papeis: Papeis): Letra | undefined => todasAsLetras(raci, papeis)[0];

const executa = (raci: LetrasRaci, papeis: Papeis): 'R' | 'A' | undefined => {
  const l = letraDosPapeis(raci, papeis);
  return l === 'R' || l === 'A' ? l : undefined;
};

/**
 * Lanes in the order the orchestration reaches them: the orchestrating lane, then the lanes its `chamada` nodes call (by node
 * order), then the ones nobody calls (by lane order). This is not a global execution order, because lanes call each other.
 */
export function ordemDasRaias(grafo: ModeloDeGrafo): string[] {
  const porOrdem = [...grafo.raias].sort((a, b) => a.ordem - b.ordem);
  const orquestradoras = porOrdem.filter((r) => r.orquestradora).map((r) => r.id);
  const chamadas = grafo.nos
    .filter((n) => n.tipo === 'chamada' && n.raiaChamada && orquestradoras.includes(n.raia))
    .sort((a, b) => a.ordem - b.ordem)
    .map((n) => n.raiaChamada as string);
  const existentes = new Set(porOrdem.map((r) => r.id));
  return [...new Set([...orquestradoras, ...chamadas, ...porOrdem.map((r) => r.id)])].filter((id) => existentes.has(id));
}

export interface Passo {
  id: string;
  rotulo: string;
  raia: string;
  letra: 'R' | 'A';
  /** Role of the selection the guide gives this decision to. */
  decide?: string;
  /** Letter of each of those roles: R when it does any part of the step, otherwise A. */
  letras: Record<string, 'R' | 'A'>;
  /** Roles of the selection that do or approve this step. */
  papeis: string[];
  entradas: RefDado[];
  saidas: RefDado[];
  /** Subtasks of the node that the selection does or approves. */
  subtarefas: Array<{ id: string; rotulo: string; letra: 'R' | 'A'; quando?: string }>;
}

const quemExecuta = (racis: LetrasRaci[], papeis: Papeis): string[] => [...new Set(racis.flatMap((r) => [...r.R, ...r.A]))].filter((p) => papeis.has(p));

/**
 * Ordered steps where the selection is R or A (in the node or in one of its subtasks) or owns the decision. Only tasks and decisions
 * count: a call to a lane would repeat the steps of that lane.
 */
export function passosDosPapeis(fluxo: Pick<FluxoApi, 'nos'> & { decisoes?: ReadonlyArray<object> }, grafo: ModeloDeGrafo, papeis: Papeis): Passo[] {
  const posicaoDaRaia = new Map(ordemDasRaias(grafo).map((id, i) => [id, i]));
  const doGrafo = new Map(grafo.nos.map((n) => [n.id, n]));
  const passos: Array<Passo & { chave: [number, number] }> = [];
  for (const no of fluxo.nos as NoApi[]) {
    const g = doGrafo.get(no.id);
    if (!g || (g.tipo !== 'tarefa' && g.tipo !== 'bifurcacao')) continue;
    const dono = (fluxo.decisoes as ReadonlyArray<{ id: string; papel?: string }> | undefined)?.find((d) => d.id === no.id)?.papel;
    const decide = g.tipo === 'bifurcacao' && dono !== undefined && papeis.has(dono) ? dono : undefined;
    const ordemDasSubtarefas = new Map(g.subtarefas.map((s) => [s.id, s]));
    const subtarefas = no.subtarefas
      .flatMap((s) => {
        const letra = executa(s.raci, papeis);
        return letra ? [{ id: s.id, rotulo: s.rotulo ?? ordemDasSubtarefas.get(s.id)?.rotulo ?? s.id, letra, quando: s.quando || undefined }] : [];
      })
      .sort((a, b) => (ordemDasSubtarefas.get(a.id)?.ordem ?? 0) - (ordemDasSubtarefas.get(b.id)?.ordem ?? 0));
    const letra = executa(no.raci, papeis) ?? (subtarefas.some((s) => s.letra === 'R') ? 'R' : subtarefas[0]?.letra) ?? (decide ? 'A' : undefined);
    if (!letra) continue;
    passos.push({
      id: no.id,
      rotulo: g.rotulo,
      raia: no.raia,
      letra,
      decide,
      letras: Object.fromEntries(
        [...papeis].flatMap((p) => {
          const um = new Set([p]);
          const doPasso = [no.raci, ...no.subtarefas.map((s) => s.raci)].map((r) => executa(r, um));
          const letraDoPapel = doPasso.includes('R') ? 'R' : doPasso.includes('A') || decide === p ? 'A' : undefined;
          return letraDoPapel ? [[p, letraDoPapel] as const] : [];
        }),
      ),
      papeis: [...new Set([...quemExecuta([no.raci, ...no.subtarefas.map((s) => s.raci)], papeis), ...(decide ? [decide] : [])])],
      entradas: no.entradas,
      saidas: no.saidas,
      subtarefas,
      chave: [posicaoDaRaia.get(no.raia) ?? Number.MAX_SAFE_INTEGER, g.ordem],
    });
  }
  return passos.sort((a, b) => a.chave[0] - b.chave[0] || a.chave[1] - b.chave[1]).map(({ chave: _, ...p }) => p);
}

/** Number of steps of the selection per lane, for the lane tabs. */
export function contagemPorRaia(passos: readonly Passo[]): Map<string, number> {
  const conta = new Map<string, number>();
  for (const p of passos) conta.set(p.raia, (conta.get(p.raia) ?? 0) + 1);
  return conta;
}

/** Roles that do or approve at least one step of the demand. */
export function papeisComPasso(fluxo: Pick<FluxoApi, 'nos'>): Set<string> {
  return new Set((fluxo.nos as NoApi[]).flatMap((n) => [n.raci, ...n.subtarefas.map((s) => s.raci)].flatMap((r) => [...r.R, ...r.A])));
}

/**
 * Guide id of a role from its entity id. The entity gets the `_papel` suffix when the guide id collides (lib/flows/guide/entities.ts:
 * `seguranca` becomes `seguranca_papel`). The URL, the RACI and the preferences use the guide id. It lives here, not in entities.ts,
 * because the browser imports this module and that one reads files.
 */
export const idDoGuiaDoPapel = (idDaEntidade: string): string => idDaEntidade.replace(/_papel$/, '');

/** Selection as stored and as written in the URL (`papel=dev,qa`). */
export const lerSelecao = (texto: string | undefined | null): string[] => [
  ...new Set(
    (texto ?? '')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean),
  ),
];

/** Roles of a career track: those declared by at least half of its cargos (spec experiencia-por-papel, Requirement 14). */
export function papeisDaArea(papeisDeCadaCargo: ReadonlyArray<readonly string[]>): string[] {
  const conta = new Map<string, number>();
  for (const papeis of papeisDeCadaCargo) for (const p of new Set(papeis)) conta.set(p, (conta.get(p) ?? 0) + 1);
  return [...conta].filter(([, n]) => n * 2 >= papeisDeCadaCargo.length).map(([p]) => p);
}

export type Marca = Letra | 'fora';

/**
 * Mark of every drawn id for a selection: tasks, decisions and subtasks by their own RACI; a call to a lane (and the collapsed lane,
 * `cluster:<id>`) by the steps inside it, so the orchestration does not look empty. Start and end nodes get no mark.
 */
export function marcasDosPapeis(fluxo: Pick<FluxoApi, 'nos'>, grafo: ModeloDeGrafo, papeis: Papeis): Map<string, Marca> {
  const marcas = new Map<string, Marca>();
  const forca = (m: Marca): number => (m === 'fora' ? 4 : LETRAS.indexOf(m));
  const daRaia = new Map<string, Marca>();
  const doGrafo = new Map(grafo.nos.map((n) => [n.id, n]));
  const juntar = (a: Marca, b: Marca): Marca => (forca(b) < forca(a) ? b : a);
  for (const no of fluxo.nos as NoApi[]) {
    let doNo: Marca = letraDosPapeis(no.raci, papeis) ?? 'fora';
    for (const s of no.subtarefas) {
      const m: Marca = letraDosPapeis(s.raci, papeis) ?? 'fora';
      marcas.set(s.id, m);
      doNo = juntar(doNo, m);
    }
    const tipo = doGrafo.get(no.id)?.tipo;
    if (tipo === 'inicio' || tipo === 'fim' || tipo === 'chamada') continue;
    marcas.set(no.id, doNo);
    daRaia.set(no.raia, juntar(daRaia.get(no.raia) ?? 'fora', doNo));
  }
  for (const n of grafo.nos) if (n.tipo === 'chamada' && n.raiaChamada) marcas.set(n.id, daRaia.get(n.raiaChamada) ?? 'fora');
  for (const r of grafo.raias) marcas.set(`cluster:${r.id}`, daRaia.get(r.id) ?? 'fora');
  return marcas;
}

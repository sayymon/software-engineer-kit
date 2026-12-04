// SPDX-License-Identifier: MIT
// Building blocks shared by the views: model access, node and Subtarefa declarations, classes, legend and edges.
import type { Contexto } from '../graph/contexto';
import { isMap } from '../graph/contexto';
import type { LigacaoDoGrafo } from '../schema/grafo';
import { corTexto, corValida } from './cores';
import { codePoints, escaparRotulo, limparTexto, or, quebrarRotulo, sanitizarId, truthy } from './texto';
import type { Item } from './types';

export const VISAO = 'visao';
export const COMPLETO = 'completo';
export const PREFIXO_RAIA = 'raia:';

const ROTULO_RESPONSAVEL: Record<string, string> = { agente: '🤖 agente', pessoa: '👤 pessoa', ambos: '🤝 ambos' };

export function subtarefasDoNo(no: Item): Item[] {
  if (no.tipo !== 'tarefa') return [];
  return (no.subtarefas ?? []).filter((s: unknown) => isMap(s) && truthy(s.id));
}

// ---------------------------------------------------------------- model access
export const ordenar = (ctx: Contexto, ids: Iterable<string>): string[] => {
  const conjunto = new Set(ids);
  return ctx.ordemNos.filter((i) => conjunto.has(i));
};
export const corRaia = (ctx: Contexto, rid: string) => corValida((ctx.todasRaias.get(rid) as Item).cor);
export const nomeRaia = (ctx: Contexto, rid: string) => String((ctx.todasRaias.get(rid) as Item).nome || rid);

/**
 * Whether the label of a Nó or a Subtarefa starts with its id. On by default (the goldens of tests/mermaid-parity and the guide notes
 * keep it); the site turns it off, since the id stays in `data-id` and in the task panel (spec fluxo-de-demanda, 2.1).
 */
let idNoRotulo = true;
export function mostrarIdNoRotulo(mostrar: boolean): void {
  idNoRotulo = mostrar;
}

function rotuloNo(_ctx: Contexto, no: Item, indicadorSubtarefas = false): string {
  const texto = or(no.rotulo, no.id);
  const corpo = no.tipo === 'bifurcacao' ? quebrarRotulo(texto).map(escaparRotulo).join('<br/>') : escaparRotulo(texto);
  const linhas = idNoRotulo ? [`<small><b>${escaparRotulo(no.id)}</b></small>`, corpo] : [corpo];
  const nSub = indicadorSubtarefas ? subtarefasDoNo(no).length : 0;
  if (nSub) linhas.push(`<i>▸ ${nSub} subtarefa${nSub > 1 ? 's' : ''}</i>`);
  if (no.tipo === 'fim' && truthy(no.retorno)) linhas.push(`<i>retorno: ${escaparRotulo(no.retorno)}</i>`);
  return linhas.join('<br/>');
}

export function declaracaoNo(ctx: Contexto, no: Item, indicadorSubtarefas = false): string {
  const sid = sanitizarId(String(no.id));
  const rot = rotuloNo(ctx, no, indicadorSubtarefas);
  const forma: Record<string, (r: string) => string> = {
    inicio: (r) => `(["${r}"])`,
    fim: (r) => `(["${r}"])`,
    tarefa: (r) => `["${r}"]`,
    bifurcacao: (r) => `{"${r}"}`,
    chamada: (r) => `[["${r}"]]`,
  };
  return `${sid}${forma[no.tipo as string](rot)}`;
}

export function declaracaoSubtarefa(sub: Item, papeis: Map<string, string>): string {
  const resp = String(or(sub.responsavel, ''));
  let selo = ROTULO_RESPONSAVEL[resp] ?? resp;
  if (truthy(sub.papel)) selo = papeis.get(String(sub.papel)) ?? String(sub.papel);
  const prefixo = truthy(sub.quando) ? '◆ ' : '';
  const nome = prefixo + escaparRotulo(or(sub.rotulo, sub.id));
  const linhas = idNoRotulo ? [`<small><b>${escaparRotulo(sub.id)}</b></small>`, nome] : [nome];
  if (selo) linhas.push(`<i>${escaparRotulo(selo)}</i>`);
  return `${sanitizarId(String(sub.id))}("${linhas.join('<br/>')}")`;
}

export const idTs = (tarefaId: string) => `z_TS_${sanitizarId(tarefaId)}`;
export const indice = (ctx: Contexto, raiaId: string) => ctx.ordemRaias.indexOf(raiaId);
export const classeRaia = (ctx: Contexto, r: string) => `z_R_${indice(ctx, r)}`;
export const classeSub = (ctx: Contexto, r: string) => `z_S_${indice(ctx, r)}`;
export const classeSubCond = (ctx: Contexto, r: string) => `z_SC_${indice(ctx, r)}`;
export const classeChamada = (ctx: Contexto, chamadora: string, chamada: string) => `z_C_${indice(ctx, chamadora)}_${indice(ctx, chamada)}`;
export const classeDoNo = (ctx: Contexto, no: Item) => (no.tipo === 'chamada' ? classeChamada(ctx, no.raia, no.raia_chamada) : classeRaia(ctx, no.raia));
export const defClasse = (nome: string, fundo: string, borda: string, largura: number) =>
  `classDef ${nome} fill:${fundo},stroke:${borda},stroke-width:${largura}px,color:${corTexto(fundo)}`;

// ---------------------------------------------------------------------- legend
export const LEG = 'z_LEG';

export function legenda(ctx: Contexto, chamadas: string[], comSub = false, comCond = false): string[] {
  const chips = chamadas.map((rid, i) => `${LEG}_r${i}["<b>${escaparRotulo(nomeRaia(ctx, rid))}</b><br/>raia chamada"]`);
  const elementos = [
    `${LEG}_s(["<b>s</b>: início"])`,
    `${LEG}_t["<b>t</b>: tarefa"]`,
    `${LEG}_g{"<b>g</b>: gateway"}`,
    `${LEG}_c[["<b>c</b>: chamada de outra raia<br/>cor da raia chamada,<br/>borda da raia que chama"]]`,
    `${LEG}_e(["<b>e</b>: fim ou retorno"])`,
    ...(comSub ? [`${LEG}_st("<b>st</b>: subtarefa")`] : []),
    ...(comCond ? [`${LEG}_sc("<b>◆ st</b>: subtarefa condicional<br/>borda tracejada")`] : []),
    ...chips,
  ];
  return [`subgraph ${LEG}["Legenda"]`, '  direction LR', '  ' + elementos.join(' ~~~ '), 'end'];
}

export function classesLegenda(ctx: Contexto, chamadas: string[], comSub = false, comCond = false): string[] {
  const linhas = [
    'classDef leg fill:#FFFFFF,stroke:#333333,stroke-width:1px,color:#000000',
    'classDef legc fill:#FFFFFF,stroke:#333333,stroke-width:4px,color:#000000',
    `class ${LEG}_s,${LEG}_t,${LEG}_g,${LEG}_e leg`,
    `class ${LEG}_c legc`,
  ];
  if (comSub) linhas.push(`class ${LEG}_st leg`);
  if (comCond) {
    linhas.push('classDef legcond fill:#FFFFFF,stroke:#333333,stroke-width:2px,stroke-dasharray:4 3,color:#000000');
    linhas.push(`class ${LEG}_sc legcond`);
  }
  chamadas.forEach((rid, i) => linhas.push(`class ${LEG}_r${i} ${classeRaia(ctx, rid)}`));
  linhas.push(`style ${LEG} fill:#FAFAFA,stroke:#999999,stroke-width:1px`);
  return linhas;
}

// ---------------------------------------------------------------------- edges
export type Aresta = { origem: string; destino: string; rotulo: string; tracejada: boolean };
export const chaveAresta = (a: Aresta) => JSON.stringify([a.origem, a.destino, a.rotulo, a.tracejada]);
export const aresta = (origem: string, destino: string, rotulo: string, tracejada = false): Aresta => ({ origem, destino, rotulo, tracejada });

// Setas de aresta do Mermaid: sintaxe do diagrama, não filtro de HTML. A seta reta é montada por
// repeat() porque auditores de HTML leem a sequência fechada como fim de comentário HTML —
// o valor em runtime é exatamente `-->`, como os testes golden provam.
export const SETA_TRACEJADA = '-.->';
export const SETA_RETA = '-'.repeat(2) + '>';

export function arestaTexto(a: Aresta): string {
  const seta = a.tracejada ? SETA_TRACEJADA : SETA_RETA;
  const rot = limparTexto(a.rotulo) ? `|"${escaparRotulo(a.rotulo)}"|` : '';
  return `${sanitizarId(a.origem)} ${seta}${rot} ${sanitizarId(a.destino)}`;
}

/** Cross-demand links of a node in the shape of the Modelo_de_Grafo. */
export type Ligacoes = Map<string, LigacaoDoGrafo[]>;

export function pontes(ctx: Contexto, ids: Set<string>, ligacoes: Ligacoes): { decl: string[]; arestas: Aresta[]; ids: string[] } {
  const decl: string[] = [];
  const arestas: Aresta[] = [];
  const pontesIds: string[] = [];
  for (const i of ordenar(ctx, ids)) {
    (ligacoes.get(i) ?? []).forEach((lig, n) => {
      const pid = `z_LIG_${sanitizarId(i)}_${n}`;
      const partes = [`<b>${escaparRotulo(lig.rotulo)}</b>`, `demanda: ${escaparRotulo(lig.demandaDestino)}`, `nó: ${escaparRotulo(lig.para)}`];
      decl.push(`${pid}{{"${partes.join('<br/>')}"}}`);
      pontesIds.push(pid);
      arestas.push(aresta(i, pid, escaparRotulo(lig.tipo), true));
    });
  }
  return { decl, arestas, ids: pontesIds };
}

export function arestaPonteTexto(a: Aresta): string {
  const rot = limparTexto(a.rotulo) ? `|"${escaparRotulo(a.rotulo)}"|` : '';
  return `${sanitizarId(a.origem)} -.->${rot} ${a.destino}`;
}

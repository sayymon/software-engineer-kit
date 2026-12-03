// SPDX-License-Identifier: MIT
// Test oracle: verbatim copy of the former YAML-driven generator (lib/flow-mermaid/index.ts at commit e45fd8f),
// removed from the library in task 4.2. Frozen on purpose: do not edit, do not import from production code.
// Only the relative imports changed. Used by mermaid.props.test.ts (Property 5).
// Original header: port of the reference `guias_diagrama.py` generator.
// Assembly, ids, colors (Okabe-Ito), escapes, flow order and views (`visao`, `raia:<id>`, `completo`)
// match the Python reference byte for byte. See tests/mermaid-parity.
import { chaveNatural, cmpKey, demandasBiblioteca, ordemFluxo, ordemRaias, ordenarNatural, raiasDoContexto } from '@lib/flows/mermaid/order';
import type { Diagrama, Item } from '@lib/flows/mermaid/types';

export type { Diagrama, Item } from '@lib/flows/mermaid/types';
export { chaveNatural, ordemFluxo, ordemRaias, ordenarNatural } from '@lib/flows/mermaid/order';

export const VISAO = 'visao';
export const COMPLETO = 'completo';
export const PREFIXO_RAIA = 'raia:';
const COR_PADRAO = '#CCCCCC';
const RE_COR = /^#[0-9A-Fa-f]{6}$/;
const RE_NOME_ARQUIVO = /^[A-Za-z0-9_.-]+$/;
const RESERVADAS = new Set([
  'end',
  'graph',
  'flowchart',
  'subgraph',
  'style',
  'class',
  'classdef',
  'click',
  'linkstyle',
  'default',
  'direction',
  'call',
  'href',
  'interpolate',
]);
const RE_ID_SEGURO = /^[A-Za-z][A-Za-z0-9_]*$/;

/** Letter of the node id by node type. */
export const LETRA_TIPO: Record<string, string> = { inicio: 's', tarefa: 't', bifurcacao: 'g', chamada: 'c', fim: 'e' };
const ROTULO_RESPONSAVEL: Record<string, string> = { agente: '🤖 agente', pessoa: '👤 pessoa', ambos: '🤝 ambos' };

export class GeracaoError extends Error {}

const isMap = (v: unknown): v is Item => v !== null && typeof v === 'object' && !Array.isArray(v);
/** Python truthiness for the values the reference tests with `or`. */
const truthy = (v: unknown): boolean => !(v == null || v === '' || v === 0 || v === false || (Array.isArray(v) && v.length === 0));
const or = <T>(v: T | null | undefined, d: T): T => (truthy(v) ? (v as T) : d);
const codePoints = (s: string): number => [...s].length;

export function subtarefasDoNo(no: Item): Item[] {
  if (no.tipo !== 'tarefa') return [];
  return (no.subtarefas ?? []).filter((s: unknown) => isMap(s) && truthy(s.id));
}

// ---------------------------------------------------------------- text and ids
const RE_TRAVESSAO_ESPACADO = /\s+[\u2012-\u2015\u2212]\s+/g;
const RE_TRAVESSAO = /[\u2012-\u2015\u2212]/g;
// eslint-disable-next-line no-control-regex
// biome-ignore lint/suspicious/noControlCharactersInRegex: strips control characters on purpose (they break Mermaid labels)
const RE_CONTROLE = /[\x00-\x08\x0b-\x1f\x7f\u2028\u2029\u0085]/g;

/** Replaces dashes with a comma (spaced) or a hyphen (attached). */
export function semTravessoes(texto: string): string {
  return texto.replace(RE_TRAVESSAO_ESPACADO, ', ').replace(RE_TRAVESSAO, '-');
}

export function limparTexto(valor: unknown): string {
  let texto = valor == null ? '' : String(valor);
  texto = texto.replace(/\t/g, ' ').replace(/\r/g, ' ').replace(/\n/g, ' ').replace(RE_CONTROLE, ' ');
  texto = semTravessoes(texto);
  return texto.replace(/ {2,}/g, ' ').trim();
}

const ESCAPES: Array<[string, string]> = [
  ['#', '#35;'],
  ['"', '#quot;'],
  ['<', '#lt;'],
  ['>', '#gt;'],
  ['&', '#amp;'],
  ['`', '#96;'],
  ['%', '#37;'],
  ['\\', '#92;'],
];

export function escaparRotulo(valor: unknown): string {
  let texto = limparTexto(valor);
  for (const [origem, destino] of ESCAPES) texto = texto.split(origem).join(destino);
  return texto;
}

/** Mermaid node id. Injective: distinct ids never collide. */
export function sanitizarId(id: string): string {
  if (RE_ID_SEGURO.test(id) && !RESERVADAS.has(id.toLowerCase()) && !id.startsWith('x_') && !id.startsWith('z_')) return id;
  const partes = [...id].map((c) => (/^[A-Za-z0-9]$/.test(c) ? c : `_${(c.codePointAt(0) as number).toString(16)}_`));
  return `x_${partes.join('')}`;
}

const idSg = (raiaId: string) => `z_SG_${sanitizarId(raiaId)}`;
export const idSubgraph = idSg;

// ---------------------------------------------------------------------- colors
/** Python `round()` (half to even) so colors match the reference exactly. */
function pyRound(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d < 0.5) return f;
  if (d > 0.5) return f + 1;
  return f % 2 === 0 ? f : f + 1;
}
const rgb = (cor: string): [number, number, number] => [
  Number.parseInt(cor.slice(1, 3), 16),
  Number.parseInt(cor.slice(3, 5), 16),
  Number.parseInt(cor.slice(5, 7), 16),
];
const hex = (r: number, g: number, b: number): string =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.max(0, Math.min(255, pyRound(v)))
        .toString(16)
        .toUpperCase()
        .padStart(2, '0'),
    )
    .join('');

export function corValida(cor: unknown): string {
  return typeof cor === 'string' && RE_COR.test(cor) ? cor.toUpperCase() : COR_PADRAO;
}
export function clarear(cor: string, fracao: number): string {
  const [r, g, b] = rgb(cor);
  return hex(r + (255 - r) * fracao, g + (255 - g) * fracao, b + (255 - b) * fracao);
}
export function escurecer(cor: string, fracao: number): string {
  const [r, g, b] = rgb(cor);
  return hex(r * (1 - fracao), g * (1 - fracao), b * (1 - fracao));
}
function luminancia(cor: string): number {
  const canal = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(cor).map(canal) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Black or white, whichever has the better WCAG contrast over `fundo`. */
export function corTexto(fundo: string): string {
  const lum = luminancia(fundo);
  return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? '#000000' : '#FFFFFF';
}

// ---------------------------------------------------------------- model access
const lista = (doc: Item, colecao: string): Item[] => (doc[colecao] ?? []).filter((x: unknown) => isMap(x) && 'id' in x);
const porId = (itens: Item[]): Map<string, Item> => new Map(itens.map((x) => [String(x.id), x]));

type Contexto = {
  demanda: Item;
  raias: Map<string, Item>;
  nos: Map<string, Item>;
  todasRaias: Map<string, Item>;
  demandas: Map<string, Item>;
  ordemRaias: string[];
  ordemNos: string[];
  papeis: Map<string, string>;
};

const ordenar = (ctx: Contexto, ids: Iterable<string>): string[] => {
  const conjunto = new Set(ids);
  return ctx.ordemNos.filter((i) => conjunto.has(i));
};
const corRaia = (ctx: Contexto, rid: string) => corValida((ctx.todasRaias.get(rid) as Item).cor);
const nomeRaia = (ctx: Contexto, rid: string) => String((ctx.todasRaias.get(rid) as Item).nome || rid);

function contexto(doc: Item, demandaId: string): Contexto {
  const demandas = porId(lista(doc, 'demandas'));
  if (!demandas.has(demandaId)) throw new GeracaoError(`demanda desconhecida: ${demandaId}`);
  const todas = porId(lista(doc, 'raias'));
  if (todas.size === 0) {
    throw new GeracaoError('o documento não tem a coleção `raias`: remodele os fluxos para o padrão de raias antes de gerar');
  }
  if (demandasBiblioteca(doc).has(demandaId)) {
    throw new GeracaoError(`a demanda ${demandaId} é uma biblioteca de raias: entra no diagrama de quem a chama`);
  }
  const noContexto = raiasDoContexto(doc, demandaId);
  const raias = new Map([...todas].filter(([i]) => noContexto.has(i)));
  if (raias.size === 0) throw new GeracaoError(`a demanda ${demandaId} não tem raias`);
  const nos = new Map(
    lista(doc, 'decisoes')
      .filter((d) => noContexto.has(String(d.raia)))
      .map((d) => [String(d.id), d]),
  );
  const chaves = [...nos.keys()].sort((a, b) => cmpKey(chaveNatural(a), chaveNatural(b)));
  for (const i of chaves) {
    const n = nos.get(i) as Item;
    if (!todas.has(n.raia)) throw new GeracaoError(`o nó ${i} referencia a raia inexistente: ${pyRepr(n.raia)}`);
    if (!(n.tipo in LETRA_TIPO)) throw new GeracaoError(`o nó ${i} tem tipo inválido: ${pyRepr(n.tipo)}`);
    if (n.tipo === 'chamada' && !todas.has(n.raia_chamada)) {
      throw new GeracaoError(`a chamada ${i} referencia a raia inexistente: ${pyRepr(n.raia_chamada)}`);
    }
  }
  const ordemR = ordemRaias(raias, nos);
  const ordemN: string[] = [];
  for (const rid of ordemR) {
    ordemN.push(
      ...ordemFluxo(
        nos,
        [...nos].filter(([, n]) => n.raia === rid).map(([i]) => i),
      ),
    );
  }
  const dentro = new Set(ordemN);
  ordemN.push(...ordenarNatural([...nos.keys()].filter((i) => !dentro.has(i))));
  const papeis = new Map(lista(doc, 'papeis').map((p) => [String(p.id), String(p.nome || p.id)]));
  return {
    demanda: demandas.get(demandaId) as Item,
    raias,
    nos,
    todasRaias: todas,
    demandas,
    ordemRaias: ordemR,
    ordemNos: ordemN,
    papeis,
  };
}

const pyRepr = (v: unknown): string => (typeof v === 'string' ? `'${v}'` : v == null ? 'None' : String(v));

function orquestradora(ctx: Contexto): string {
  for (const i of ctx.ordemRaias) if ((ctx.raias.get(i) as Item).orquestradora === true) return i;
  throw new GeracaoError(`a demanda ${ctx.demanda.id} não tem raia orquestradora`);
}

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

// ---------------------------------------------------------------------- nodes
export const LIMITE_LINHA_GATEWAY = 20;
export const FONTE_GATEWAY_PX = 11;

/** Breaks text into lines of at most `limite` characters without splitting words. */
export function quebrarRotulo(valor: unknown, limite = LIMITE_LINHA_GATEWAY): string[] {
  const palavras = limparTexto(valor).split(' ');
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of palavras) {
    if (!palavra) continue;
    if (atual && codePoints(atual) + 1 + codePoints(palavra) > limite) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = atual ? `${atual} ${palavra}` : palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [''];
}

function rotuloNo(_ctx: Contexto, no: Item, indicadorSubtarefas = false): string {
  const texto = or(no.rotulo, no.id);
  const corpo = no.tipo === 'bifurcacao' ? quebrarRotulo(texto).map(escaparRotulo).join('<br/>') : escaparRotulo(texto);
  const linhas = [`<small><b>${escaparRotulo(no.id)}</b></small>`, corpo];
  const nSub = indicadorSubtarefas ? subtarefasDoNo(no).length : 0;
  if (nSub) linhas.push(`<i>▸ ${nSub} subtarefa${nSub > 1 ? 's' : ''}</i>`);
  if (no.tipo === 'fim' && truthy(no.retorno)) linhas.push(`<i>retorno: ${escaparRotulo(no.retorno)}</i>`);
  return linhas.join('<br/>');
}

function declaracaoNo(ctx: Contexto, no: Item, indicadorSubtarefas = false): string {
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

function declaracaoSubtarefa(sub: Item, papeis: Map<string, string>): string {
  const resp = String(or(sub.responsavel, ''));
  let selo = ROTULO_RESPONSAVEL[resp] ?? resp;
  if (truthy(sub.papel)) selo = papeis.get(String(sub.papel)) ?? String(sub.papel);
  const prefixo = truthy(sub.quando) ? '◆ ' : '';
  const linhas = [`<small><b>${escaparRotulo(sub.id)}</b></small>`, prefixo + escaparRotulo(or(sub.rotulo, sub.id))];
  if (selo) linhas.push(`<i>${escaparRotulo(selo)}</i>`);
  return `${sanitizarId(String(sub.id))}("${linhas.join('<br/>')}")`;
}

const idTs = (tarefaId: string) => `z_TS_${sanitizarId(tarefaId)}`;
const indice = (ctx: Contexto, raiaId: string) => ctx.ordemRaias.indexOf(raiaId);
const classeRaia = (ctx: Contexto, r: string) => `z_R_${indice(ctx, r)}`;
const classeSub = (ctx: Contexto, r: string) => `z_S_${indice(ctx, r)}`;
const classeSubCond = (ctx: Contexto, r: string) => `z_SC_${indice(ctx, r)}`;
const classeChamada = (ctx: Contexto, chamadora: string, chamada: string) => `z_C_${indice(ctx, chamadora)}_${indice(ctx, chamada)}`;
const classeDoNo = (ctx: Contexto, no: Item) => (no.tipo === 'chamada' ? classeChamada(ctx, no.raia, no.raia_chamada) : classeRaia(ctx, no.raia));
const defClasse = (nome: string, fundo: string, borda: string, largura: number) =>
  `classDef ${nome} fill:${fundo},stroke:${borda},stroke-width:${largura}px,color:${corTexto(fundo)}`;

// ---------------------------------------------------------------------- legend
const LEG = 'z_LEG';

function legenda(ctx: Contexto, chamadas: string[], comSub = false, comCond = false): string[] {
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

function classesLegenda(ctx: Contexto, chamadas: string[], comSub = false, comCond = false): string[] {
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
type Aresta = { origem: string; destino: string; rotulo: string; tracejada: boolean };
const chaveAresta = (a: Aresta) => JSON.stringify([a.origem, a.destino, a.rotulo, a.tracejada]);
const aresta = (origem: string, destino: string, rotulo: string, tracejada = false): Aresta => ({ origem, destino, rotulo, tracejada });

function arestaTexto(a: Aresta): string {
  const seta = a.tracejada ? '-.->' : '-->';
  const rot = limparTexto(a.rotulo) ? `|"${escaparRotulo(a.rotulo)}"|` : '';
  return `${sanitizarId(a.origem)} ${seta}${rot} ${sanitizarId(a.destino)}`;
}

function arestasProximo(ctx: Contexto, ids: Set<string>): Aresta[] {
  const out: Aresta[] = [];
  for (const i of ordenar(ctx, ids)) {
    for (const p of (ctx.nos.get(i) as Item).proximo ?? []) {
      if (isMap(p) && ids.has(p.para)) out.push(aresta(i, String(p.para), String(or(p.condicao, ''))));
    }
  }
  return out;
}

function inicioDaRaia(ctx: Contexto, raiaId: string): string | null {
  for (const i of ordenarNatural(ctx.nos.keys())) {
    const n = ctx.nos.get(i) as Item;
    if (n.raia === raiaId && n.tipo === 'inicio') return i;
  }
  return null;
}

function arestasChamada(ctx: Contexto, ids: Set<string>): { out: Aresta[]; cobertos: Set<string> } {
  const chamadas = ordenar(ctx, ids).filter((i) => (ctx.nos.get(i) as Item).tipo === 'chamada');
  const porRaia = new Map<string, number>();
  for (const c of chamadas) {
    const alvo = String((ctx.nos.get(c) as Item).raia_chamada);
    porRaia.set(alvo, (porRaia.get(alvo) ?? 0) + 1);
  }
  const out: Aresta[] = [];
  const cobertos = new Set<string>();
  for (const c of chamadas) {
    const cn = ctx.nos.get(c) as Item;
    const alvo = String(cn.raia_chamada);
    const ini = inicioDaRaia(ctx, alvo);
    if (ini !== null && ids.has(ini)) out.push(aresta(c, ini, 'chama', true));
    const fins = ordenar(ctx, ids).filter((i) => {
      const n = ctx.nos.get(i) as Item;
      return n.raia === alvo && n.tipo === 'fim';
    });
    for (const f of fins) {
      const ret = String(or((ctx.nos.get(f) as Item).retorno, ''));
      for (const p of cn.proximo ?? []) {
        if (isMap(p) && ids.has(p.para) && String(or(p.condicao, '')) === ret) {
          const rot = porRaia.get(alvo) === 1 ? `retorno: ${ret}` : `retorno: ${ret} (${c})`;
          out.push(aresta(f, String(p.para), rot, true));
          cobertos.add(JSON.stringify([c, String(p.para)]));
        }
      }
    }
  }
  return { out, cobertos };
}

function pontes(ctx: Contexto, ids: Set<string>): { decl: string[]; arestas: Aresta[]; ids: string[] } {
  const decl: string[] = [];
  const arestas: Aresta[] = [];
  const pontesIds: string[] = [];
  for (const i of ordenar(ctx, ids)) {
    ((ctx.nos.get(i) as Item).ligacoes ?? []).forEach((lig: unknown, n: number) => {
      if (!isMap(lig)) return;
      const pid = `z_LIG_${sanitizarId(i)}_${n}`;
      const dest = ctx.demandas.get(String(lig.demanda_destino));
      const nomeDest = or(dest?.nome, or(lig.demanda_destino, ''));
      const partes = [`<b>${escaparRotulo(or(lig.rotulo, 'ligação'))}</b>`, `demanda: ${escaparRotulo(nomeDest)}`, `nó: ${escaparRotulo(or(lig.para, ''))}`];
      decl.push(`${pid}{{"${partes.join('<br/>')}"}}`);
      pontesIds.push(pid);
      arestas.push(aresta(i, pid, escaparRotulo(or(lig.tipo, '')), true));
    });
  }
  return { decl, arestas, ids: pontesIds };
}

function arestaPonteTexto(a: Aresta): string {
  const rot = limparTexto(a.rotulo) ? `|"${escaparRotulo(a.rotulo)}"|` : '';
  return `${sanitizarId(a.origem)} -.->${rot} ${a.destino}`;
}

// ---------------------------------------------------------------------- assembly
function montar(
  ctx: Contexto,
  raiasVisiveis: string[],
  ids: Set<string>,
  completo: boolean,
  comPontes: boolean,
  comLegenda: boolean,
  subtarefas = false,
): Diagrama {
  const chamadasIds = new Set([...ids].filter((i) => (ctx.nos.get(i) as Item).tipo === 'chamada').map((i) => (ctx.nos.get(i) as Item).raia_chamada));
  const visiveis = new Set(raiasVisiveis);
  const chamadasSemSubgraph = ctx.ordemRaias.filter((r) => chamadasIds.has(r) && !visiveis.has(r));
  const comSub = ordenar(ctx, ids).filter((i) => subtarefasDoNo(ctx.nos.get(i) as Item).length > 0);
  const saidaDe = new Map<string, string>();
  if (subtarefas) {
    for (const i of comSub) {
      const subs = subtarefasDoNo(ctx.nos.get(i) as Item);
      saidaDe.set(i, String(subs[subs.length - 1].id));
    }
  }
  const legendaSub = comLegenda && subtarefas && comSub.length > 0;
  const legendaCond = legendaSub && comSub.some((i) => subtarefasDoNo(ctx.nos.get(i) as Item).some((s) => truthy(s.quando)));
  const linhas: string[] = ['flowchart LR'];
  if (comLegenda) linhas.push(...legenda(ctx, chamadasSemSubgraph, legendaSub, legendaCond).map((x) => '  ' + x));
  const cadeia: Aresta[] = [];
  for (const rid of raiasVisiveis) {
    const raia = ctx.raias.get(rid) as Item;
    const titulo = `<b>${escaparRotulo(or(raia.nome, rid))}</b>`;
    linhas.push(`  subgraph ${idSg(rid)}["${titulo}"]`);
    linhas.push('    direction LR');
    for (const i of ordenar(ctx, ids)) {
      const no = ctx.nos.get(i) as Item;
      if (no.raia !== rid) continue;
      if (subtarefas && saidaDe.has(i)) {
        const subs = subtarefasDoNo(no);
        const rotTarefa = `<b>${escaparRotulo(or(no.rotulo, i))}</b>`;
        linhas.push(`    subgraph ${idTs(i)}["${rotTarefa}"]`);
        linhas.push('      direction LR');
        linhas.push('      ' + declaracaoNo(ctx, no));
        for (const sub of subs) linhas.push('      ' + declaracaoSubtarefa(sub, ctx.papeis));
        linhas.push('    end');
        let anterior = i;
        for (const sub of subs) {
          cadeia.push(aresta(anterior, String(sub.id), ''));
          anterior = String(sub.id);
        }
      } else {
        linhas.push('    ' + declaracaoNo(ctx, no, !subtarefas));
      }
    }
    linhas.push('  end');
  }
  let arestas = arestasProximo(ctx, ids);
  if (completo) {
    const { out, cobertos } = arestasChamada(ctx, ids);
    arestas = arestas.filter((a) => !cobertos.has(JSON.stringify([a.origem, a.destino])) || (ctx.nos.get(a.origem) as Item).tipo !== 'chamada');
    arestas.push(...out);
  }
  arestas = arestas.map((a) => aresta(saidaDe.get(a.origem) ?? a.origem, a.destino, a.rotulo, a.tracejada));
  const vistas = new Set<string>();
  const unicas: Aresta[] = [];
  for (const a of [...cadeia, ...arestas]) {
    const k = chaveAresta(a);
    if (!vistas.has(k)) {
      vistas.add(k);
      unicas.push(a);
    }
  }
  for (const a of unicas) linhas.push('  ' + arestaTexto(a));
  let pontesIds: string[] = [];
  if (comPontes) {
    const p = pontes(ctx, ids);
    pontesIds = p.ids;
    linhas.push(...p.decl.map((d) => '  ' + d));
    linhas.push(...p.arestas.map((a) => '  ' + arestaPonteTexto(aresta(saidaDe.get(a.origem) ?? a.origem, a.destino, a.rotulo, a.tracejada))));
  }
  for (const rid of ctx.ordemRaias) {
    const cor = corRaia(ctx, rid);
    linhas.push('  ' + defClasse(classeRaia(ctx, rid), cor, escurecer(cor, 0.4), 1));
  }
  const porIndice = (a: string, b: string) => indice(ctx, a) - indice(ctx, b);
  if (subtarefas && comSub.length) {
    const raiasSub = [...new Set(comSub.map((i) => String((ctx.nos.get(i) as Item).raia)))].sort(porIndice);
    for (const rid of raiasSub) {
      const cor = corRaia(ctx, rid);
      linhas.push('  ' + defClasse(classeSub(ctx, rid), clarear(cor, 0.55), escurecer(cor, 0.4), 1) + ',font-size:12px');
    }
    const raiasCond = [
      ...new Set(comSub.filter((i) => subtarefasDoNo(ctx.nos.get(i) as Item).some((s) => truthy(s.quando))).map((i) => String((ctx.nos.get(i) as Item).raia))),
    ].sort(porIndice);
    for (const rid of raiasCond) {
      const cor = corRaia(ctx, rid);
      linhas.push('  ' + defClasse(classeSubCond(ctx, rid), clarear(cor, 0.55), escurecer(cor, 0.4), 2) + ',font-size:12px,stroke-dasharray:4 3');
    }
  }
  const paresMap = new Map<string, [string, string]>();
  for (const i of ids) {
    const n = ctx.nos.get(i) as Item;
    if (n.tipo === 'chamada') paresMap.set(JSON.stringify([n.raia, n.raia_chamada]), [String(n.raia), String(n.raia_chamada)]);
  }
  const pares = [...paresMap.values()].sort((a, b) => porIndice(a[0], b[0]) || porIndice(a[1], b[1]));
  for (const [chamadora, chamada] of pares) {
    linhas.push('  ' + defClasse(classeChamada(ctx, chamadora, chamada), corRaia(ctx, chamada), corRaia(ctx, chamadora), 4));
  }
  linhas.push(`  classDef gw font-size:${FONTE_GATEWAY_PX}px`);
  linhas.push('  classDef ponte fill:#FFFFFF,stroke:#555555,stroke-width:2px,stroke-dasharray:5 3,color:#000000');
  if (comLegenda) linhas.push(...classesLegenda(ctx, chamadasSemSubgraph, legendaSub, legendaCond).map((x) => '  ' + x));
  const porClasse = new Map<string, string[]>();
  const push = (k: string, v: string) => {
    if (!porClasse.has(k)) porClasse.set(k, []);
    (porClasse.get(k) as string[]).push(v);
  };
  for (const i of ordenar(ctx, ids)) push(classeDoNo(ctx, ctx.nos.get(i) as Item), sanitizarId(i));
  if (subtarefas) {
    for (const i of comSub) {
      for (const s of subtarefasDoNo(ctx.nos.get(i) as Item)) {
        const raia = String((ctx.nos.get(i) as Item).raia);
        push((truthy(s.quando) ? classeSubCond : classeSub)(ctx, raia), sanitizarId(String(s.id)));
      }
    }
  }
  for (const classe of [...porClasse.keys()].sort((a, b) => cmpKey(chaveNatural(a), chaveNatural(b)))) {
    linhas.push(`  class ${(porClasse.get(classe) as string[]).join(',')} ${classe}`);
  }
  const gateways = ordenar(ctx, ids)
    .filter((i) => (ctx.nos.get(i) as Item).tipo === 'bifurcacao')
    .map(sanitizarId);
  if (gateways.length) linhas.push(`  class ${gateways.join(',')} gw`);
  if (pontesIds.length) linhas.push(`  class ${pontesIds.join(',')} ponte`);
  for (const rid of raiasVisiveis) {
    const cor = corRaia(ctx, rid);
    linhas.push(`  style ${idSg(rid)} fill:${clarear(cor, 0.85)},stroke:${cor},stroke-width:3px,color:#000000`);
  }
  if (subtarefas) {
    for (const i of comSub) {
      const cor = corRaia(ctx, String((ctx.nos.get(i) as Item).raia));
      linhas.push(`  style ${idTs(i)} fill:${clarear(cor, 0.94)},stroke:${escurecer(cor, 0.3)},` + 'stroke-width:1.5px,stroke-dasharray:5 3,color:#000000');
    }
  }
  const mapaIds: Record<string, string> = {};
  for (const i of ordenar(ctx, ids)) mapaIds[sanitizarId(i)] = i;
  if (subtarefas) {
    for (const i of comSub) for (const s of subtarefasDoNo(ctx.nos.get(i) as Item)) mapaIds[sanitizarId(String(s.id))] = String(s.id);
  }
  return { texto: linhas.join('\n') + '\n', mapaIds };
}

/**
 * Generates one view: `visao`, `raia:<id>` or `completo`.
 * `comLegenda=false` omits the legend subgraph. `subtarefas=true` expands the subtasks of each task.
 */
export function gerarDiagrama(doc: Item, demandaId: string, visao: string, comLegenda = true, subtarefas = false): Diagrama {
  const ctx = contexto(doc, demandaId);
  if (visao === VISAO) {
    const orq = orquestradora(ctx);
    const ids = new Set([...ctx.nos].filter(([, n]) => n.raia === orq).map(([i]) => i));
    return montar(ctx, [orq], ids, false, true, comLegenda, subtarefas);
  }
  if (visao === COMPLETO) {
    return montar(ctx, [...ctx.ordemRaias], new Set(ctx.nos.keys()), true, true, comLegenda, subtarefas);
  }
  if (visao.startsWith(PREFIXO_RAIA)) {
    const rid = visao.slice(PREFIXO_RAIA.length);
    if (!ctx.raias.has(rid)) throw new GeracaoError(`raia desconhecida na demanda ${demandaId}: ${rid}`);
    const ids = new Set([...ctx.nos].filter(([, n]) => n.raia === rid).map(([i]) => i));
    return montar(ctx, [rid], ids, false, false, comLegenda, subtarefas);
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
    for (const v of visoesDaDemanda(doc, demandaId)) {
      saida.set(nomeArquivo(demandaId, v), gerarDiagrama(doc, demandaId, v, comLegenda, subtarefas));
    }
  }
  return saida;
}

// ============================================================ kit additions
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

/** Views of a guide in order `visao`, `raia:<id>`..., `completo`, with Mermaid text and the id map. */
export function visoesDoGuia(fm: Item, comLegenda = false): VisaoDoGuia[] {
  const doc = guiaParaDoc(fm);
  const gid = String(fm.id);
  const cores = new Map<string, string>(fm.raias.map((r: Item) => [String(r.id), corValida(r.cor)]));
  return visoesDaDemanda(doc, gid).map((v) => {
    const dg = gerarDiagrama(doc, gid, v, comLegenda);
    const rid = v.startsWith(PREFIXO_RAIA) ? v.slice(PREFIXO_RAIA.length) : null;
    return { visao: v, raia: rid, cor: rid ? (cores.get(rid) ?? null) : null, mmd: dg.texto, mapa: dg.mapaIds };
  });
}

// SPDX-License-Identifier: MIT
// Motor de Filtros do Catalogo (Requirement 11.4, 11.5, 11.6, 11.10, 11.12, 11.13). Módulo puro: sem `fs`, sem `node:*`, sem DOM.
// Roda no build (Node) e no cliente sobre o `IndiceDeFacetas` de `lib/facets/index.ts`.
//
// Semântica (a mesma para o resultado e para as contagens):
//   - Cada Faceta selecionada é um OU entre os valores escolhidos; entre Facetas é E (Requirement 11.4, 11.5).
//   - Faceta sem valor selecionado (lista vazia) não filtra. Uma Entidade sem valor numa Faceta filtrada fica de fora;
//     numa Faceta não filtrada, fica (Requirement 11.13).
//   - O resultado só depende do CONJUNTO de valores de cada Faceta, nunca da ordem das chaves, da ordem dos valores
//     nem de repetições (Requirement 11.12).
//   - Aplicabilidade (Requirement 11.10): se a Faceta de tipo (`campoDeTipo`, padrão `tipo`) tem valores selecionados, uma Faceta
//     só se aplica se algum desses tipos está em `aplicavelA`. Faceta inaplicável fica oculta/desabilitada na interface e o Filtro
//     dela é IGNORADO (um Filtro invisível não pode esconder itens). Ele aparece em `ignorados`.
//     Faceta que o índice descartou (`descartadas`) ou que não existe também é ignorada.
//   - Busca por texto (Decisão B1 do design): substring, sem diferenciar maiúsculas nem acentos, sobre o texto pré-montado por
//     `montarTextos` (id, nome, descricao, exemplo por padrão). É um E com as Facetas.
//
// Contagem (Requirement 11.6, Property 8) por valor `v` da Faceta `F` aplicável: o tamanho do resultado se o Filtro de `F` fosse
// exatamente `{v}`, mantendo busca e as demais Facetas ativas. Para uma Faceta não selecionada é "v selecionado adicionalmente";
// para uma Faceta selecionada é a contagem "disponível" (os outros valores de `F` são trocados por `v`, padrão de facetas).
// Valores com contagem 0 continuam listados. Facetas inaplicáveis ficam sem contagens.

import { type DefinicaoDeFaceta, type EntidadeFacetavel, type IndiceDeFacetas } from './index';

export interface FiltroDeFacetas {
  /** campo da Faceta -> valores selecionados (OU). Lista vazia ou ausente = sem Filtro. */
  facetas: Readonly<Record<string, readonly string[]>>;
  /** Busca por substring. Vazia ou só espaços = sem busca. */
  busca?: string;
}

export interface ContextoDeFiltro {
  facetas: readonly DefinicaoDeFaceta[];
  indice: IndiceDeFacetas;
  /** Todas as Entidades do Catalogo, na ordem em que o resultado deve sair. */
  ids: readonly string[];
  /** id -> texto pesquisável já normalizado (`montarTextos`). Sem ele a busca olha só o id. */
  textos?: ReadonlyMap<string, string>;
  /** Campo da Faceta de tipo de Entidade. Padrão `tipo`. */
  campoDeTipo?: string;
}

export interface EstadoDeFaceta {
  campo: string;
  /** false: ocultar ou desabilitar (Requirement 11.10). */
  aplicavel: boolean;
  /** true se tem valores selecionados e eles estão valendo. */
  ativa: boolean;
}

export interface ResultadoDoFiltro {
  /** Entidades que atendem aos Filtros, na ordem de `ids`. */
  ids: string[];
  /** campo -> valor -> contagem. Só Facetas aplicáveis. */
  contagens: Map<string, Map<string, number>>;
  /** Estado de cada Faceta ativa do índice, na ordem de `facetas`. */
  facetas: EstadoDeFaceta[];
  /** Campos com valores selecionados que não valem (inaplicáveis, descartadas ou desconhecidas). Ordenado. */
  ignorados: string[];
}

/** Minúsculas e sem acentos. */
export function normalizarTexto(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Monta o texto pesquisável de cada Entidade: id e os `campos` de texto presentes em `data`. */
export function montarTextos(entidades: readonly EntidadeFacetavel[], campos: readonly string[] = ['nome', 'descricao', 'exemplo']): Map<string, string> {
  const out = new Map<string, string>();
  for (const e of entidades) {
    const partes = [e.id];
    for (const c of campos) {
      const v = e.data[c];
      if (typeof v === 'string') partes.push(v);
    }
    out.set(e.id, normalizarTexto(partes.join('\n')));
  }
  return out;
}

interface Efetivo {
  /** campo -> valores (sem repetição) das Facetas que valem. */
  validas: Map<string, Set<string>>;
  estados: EstadoDeFaceta[];
  ignorados: string[];
}

function resolver(ctx: ContextoDeFiltro, filtro: FiltroDeFacetas): Efetivo {
  const campoDeTipo = ctx.campoDeTipo ?? 'tipo';
  const selecionado = new Map<string, Set<string>>();
  for (const [campo, vs] of Object.entries(filtro.facetas)) if (vs.length) selecionado.set(campo, new Set(vs));
  const tipos = ctx.indice.valores.has(campoDeTipo) ? (selecionado.get(campoDeTipo) ?? new Set<string>()) : new Set<string>();
  const validas = new Map<string, Set<string>>();
  const estados: EstadoDeFaceta[] = [];
  for (const f of ctx.facetas) {
    if (!ctx.indice.valores.has(f.campo)) continue;
    const aplicavel = f.campo === campoDeTipo || tipos.size === 0 || f.aplicavelA.some((t) => tipos.has(t));
    const sel = selecionado.get(f.campo);
    const ativa = aplicavel && sel !== undefined;
    if (ativa) validas.set(f.campo, sel);
    estados.push({ campo: f.campo, aplicavel, ativa });
  }
  const ignorados = [...selecionado.keys()].filter((c) => !validas.has(c)).sort();
  return { validas, estados, ignorados };
}

function passaNaBusca(ctx: ContextoDeFiltro, busca: string | undefined): ((id: string) => boolean) | undefined {
  const q = normalizarTexto((busca ?? '').trim());
  if (!q) return undefined;
  return (id) => (ctx.textos?.get(id) ?? normalizarTexto(id)).includes(q);
}

function idsDaFaceta(ctx: ContextoDeFiltro, campo: string, valores: ReadonlySet<string>): Set<string> {
  const mapa = ctx.indice.valores.get(campo)!;
  const out = new Set<string>();
  for (const v of valores) for (const id of mapa.get(v) ?? []) out.add(id);
  return out;
}

/** Entidades que passam em busca e em todas as Facetas válidas, menos `exceto`. */
function selecionar(ctx: ContextoDeFiltro, efetivo: Efetivo, busca: ((id: string) => boolean) | undefined, exceto?: string): string[] {
  const conjuntos: Set<string>[] = [];
  for (const [campo, vs] of efetivo.validas) if (campo !== exceto) conjuntos.push(idsDaFaceta(ctx, campo, vs));
  return ctx.ids.filter((id) => (!busca || busca(id)) && conjuntos.every((s) => s.has(id)));
}

function soIds(ctx: ContextoDeFiltro, filtro: FiltroDeFacetas): string[] {
  return selecionar(ctx, resolver(ctx, filtro), passaNaBusca(ctx, filtro.busca));
}

/** Filtra o Catalogo e calcula as contagens de Faceta. Ver o cabeçalho para a semântica. */
export function filtrar(ctx: ContextoDeFiltro, filtro: FiltroDeFacetas): ResultadoDoFiltro {
  const campoDeTipo = ctx.campoDeTipo ?? 'tipo';
  const efetivo = resolver(ctx, filtro);
  const busca = passaNaBusca(ctx, filtro.busca);
  const ids = selecionar(ctx, efetivo, busca);
  const contagens = new Map<string, Map<string, number>>();
  for (const estado of efetivo.estados) {
    if (!estado.aplicavel) continue;
    const mapa = ctx.indice.valores.get(estado.campo)!;
    const out = new Map<string, number>();
    if (estado.campo === campoDeTipo) {
      // trocar o tipo muda a aplicabilidade das outras Facetas: recalcula o resultado inteiro para cada valor
      for (const v of mapa.keys()) out.set(v, soIds(ctx, { ...filtro, facetas: { ...filtro.facetas, [campoDeTipo]: [v] } }).length);
    } else {
      const base = new Set(selecionar(ctx, efetivo, busca, estado.campo));
      for (const [v, comV] of mapa) {
        let n = 0;
        for (const id of comV) if (base.has(id)) n++;
        out.set(v, n);
      }
    }
    contagens.set(estado.campo, out);
  }
  return { ids, contagens, facetas: efetivo.estados, ignorados: efetivo.ignorados };
}

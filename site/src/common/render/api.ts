// SPDX-License-Identifier: MIT
// Static JSON API payloads. A backend can replace these endpoints later; ids stay the keys.
import type { Page } from '@lib/kit';
import { gerarGrafo } from '@lib/flows/graph';
import { gerarDiagramaDoGrafo, mostrarIdNoRotulo } from '@lib/flows/mermaid';
import { gerarDiagramaDaTarefa } from '@lib/flows/mermaid/vistas';
import { construirFatos } from '@lib/experience/ecosystem/fatos';
import { construirJornadas } from '@lib/journeys';
import { construirPayload, construirShards } from '@lib/experience/ecosystem/payload';
import { contexto, isMap } from '@lib/flows/graph/contexto';
import { descreverCondicao, lacunasDeDados, rastrearDados } from '@lib/flows/guide/rastreio';
import { parseWikilinks } from '@lib/common/wikilinks';
import type { Ctx } from './util';
import { faixasDaCategoria } from './preco';

export type LetrasRaci = { R: string[]; A: string[]; C: string[]; I: string[] };
export type RefDado = { id: string; tipo: 'artefato' | 'variavel'; url: string | null };
/** Technique cited by a node or Subtarefa: reference plus the name shown in the Modal_de_Playbook (text stays on the entity page). */
export type RefTecnica = { id: string; nome: string; url: string | null; uso?: string };
/** Subtarefa as the task map shows it (spec fluxo-de-demanda, 3): label, when it applies and why, besides the links. */
export type SubtarefaApi = {
  id: string;
  rotulo?: string;
  porque?: string;
  /** Readable condition (`quando` of the guide), empty when the Subtarefa always applies. */
  quando?: string;
  /** The guide states that no tool helps this step. */
  semFerramenta?: boolean;
  raci: LetrasRaci;
  entradas: RefDado[];
  saidas: RefDado[];
  tecnicas: RefTecnica[];
  categorias?: CategoriaApi[];
  guias?: DestinoApi[];
};
/** Guide tool category with its kit catalog category and up to three of its editorial picks (never invented). */
export type CategoriaApi = DestinoApi & { catalogo?: DestinoApi; ferramentas?: DestinoApi[] };
export type NoApi = {
  id: string;
  tipo: string;
  raia: string;
  raci: LetrasRaci;
  entradas: RefDado[];
  saidas: RefDado[];
  /** Techniques of the node and of its Subtarefas, deduplicated, in guide order. */
  tecnicas: RefTecnica[];
  /** Tool categories and practical guides of the Nó (subtasks carry their own). */
  categorias?: CategoriaApi[];
  guias?: DestinoApi[];
  subtarefas: SubtarefaApi[];
  /** The guide states that no tool helps this Nó (a task without Subtarefas). */
  semFerramenta?: boolean;
  /** Own diagram of the task (spec fluxo-de-demanda, 4): its kind, the Mermaid text and why it is there. */
  diagrama?: { tipo: string; texto: string; porque?: string };
};
export type DadoApi = {
  tipo: 'artefato' | 'variavel';
  nome: string;
  url: string | null;
  tipoArtefato?: string;
  subtipo?: string;
  produzidoPor: string[];
  consumidoPor: string[];
  semProdutor: boolean;
};
export type PapelApi = { id: string; nome: string; url: string | null };
/** Rito cited by the demand: name, page and the Nós (and Subtarefas) of this demand where it happens. Text stays on the rito page. */
export type RitoApi = { nome: string; url: string | null; nos: string[] };
/** Producer or consumer outside this demand (a Nó of another Demanda): never drawn here, so only name, page and kind. */
export type ExternoApi = { nome: string; url: string | null; tipo: string };
/** Link to the page of a technique, an artifact or a skill. */
export type DestinoApi = { id: string; nome: string; url: string | null };
/**
 * Key question of a playbook: the API carries the text once, keyed by id, plus the techniques that answer it and the artifacts
 * where the answer is recorded (present only when the guide declares them).
 */
export type PerguntaApi = { texto: string; respondeCom?: DestinoApi[]; registraEm?: DestinoApi[] };

const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const uniq = (xs: string[]): string[] => [...new Set(xs)];

/** R = papel + apoio, A = aprova, C = consultado, I = informado (same reading as the RACI validator). */
function raciDe(item: Record<string, unknown>): LetrasRaci {
  return {
    R: uniq([...(typeof item.papel === 'string' && item.papel ? [item.papel] : []), ...strs(item.apoio)]),
    A: typeof item.aprova === 'string' && item.aprova ? [item.aprova] : [],
    C: uniq(strs(item.consultado)),
    I: uniq(strs(item.informado)),
  };
}

function uniaoRaci(partes: LetrasRaci[]): LetrasRaci {
  const saida: LetrasRaci = { R: [], A: [], C: [], I: [] };
  for (const l of ['R', 'A', 'C', 'I'] as const) saida[l] = uniq(partes.flatMap((p) => p[l]));
  return saida;
}

/** RACI per node, inputs and outputs, and data tracing for one demand. References only: entity text stays on the entity pages. */
function dadosDoFluxo(
  ctx: Ctx,
  demandaId: string,
): { papeis: PapelApi[]; nos: NoApi[]; dados: Record<string, DadoApi>; ritos: Record<string, RitoApi>; externos: Record<string, ExternoApi> } {
  const doc = ctx.doc() as Record<string, unknown>;
  const c = contexto(doc, demandaId);
  const rastro = rastrearDados(doc);
  const lacunas = lacunasDeDados(doc);
  const artefatos = new Map<string, Record<string, unknown>>();
  for (const a of Array.isArray(doc.artefatos) ? doc.artefatos : []) if (isMap(a) && typeof a.id === 'string') artefatos.set(a.id, a);
  const url = (id: string): string | null => {
    const page = ctx.index.byId.get(id);
    return page ? ctx.href(page.route) : null;
  };
  const nome = (id: string): string => ctx.index.byId.get(id)?.nome ?? id;
  const tecnicasDe = (...fontes: unknown[]): RefTecnica[] => {
    const vistas = new Map<string, RefTecnica>();
    for (const fonte of fontes)
      for (const v of Array.isArray(fonte) ? fonte : []) {
        const id = typeof v === 'string' ? v : isMap(v) && typeof v.tecnica === 'string' ? v.tecnica : '';
        if (!id || vistas.has(id)) continue;
        const uso = isMap(v) && typeof v.uso === 'string' ? v.uso : undefined;
        vistas.set(id, { id, nome: nome(id), url: url(id), ...(uso ? { uso } : {}) });
      }
    return [...vistas.values()];
  };
  const destinos = (v: unknown): DestinoApi[] => strs(v).map((id) => ({ id, nome: nome(id), url: url(id) }));
  /** The condition as people read it: variable ids become their names, enum values lose the underscores. */
  const condicaoLegivel = (texto: string): string =>
    texto.replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g, (t) => (ctx.index.byId.get(t)?.tipo === 'variavel' ? nome(t) : t.replace(/_/g, ' ')));
  const categoriasDoGuia = new Map<string, Record<string, unknown>>();
  for (const cf of Array.isArray(doc.categorias_ferramenta) ? doc.categorias_ferramenta : [])
    if (isMap(cf) && typeof cf.id === 'string') categoriasDoGuia.set(cf.id, cf);
  /** Editorial picks of a catalog category, in this order: essential, best value, cheapest, top quality. Only notes that exist. */
  const escolhasDoCatalogo = (catId: string): DestinoApi[] => {
    const page = ctx.index.byId.get(catId);
    const faixas = page ? faixasDaCategoria(ctx, page) : undefined;
    const vistos = new Set<string>();
    const saida: DestinoApi[] = [];
    for (const campo of ['essenciais', 'custoBeneficio', 'maisBarata', 'qualidadeMaxima'] as const)
      for (const raw of faixas?.[campo] ?? []) {
        const alvo = parseWikilinks(raw)[0]?.id;
        if (!alvo || vistos.has(alvo) || saida.length >= 3 || ctx.index.byId.get(alvo)?.tipo !== 'ferramenta') continue;
        vistos.add(alvo);
        saida.push({ id: alvo, nome: nome(alvo), url: url(alvo) });
      }
    return saida;
  };
  const categorias = (v: unknown): CategoriaApi[] =>
    destinos(v).map((d) => {
      const catId = categoriasDoGuia.get(d.id)?.categoria_catalogo;
      if (typeof catId !== 'string' || !ctx.index.byId.has(catId)) return d;
      return { ...d, catalogo: { id: catId, nome: nome(catId), url: url(catId) }, ferramentas: escolhasDoCatalogo(catId) };
    });
  const ligacoes = (item: Record<string, unknown>): { categorias?: CategoriaApi[]; guias?: DestinoApi[] } => ({
    ...(strs(item.categorias_ferramenta).length ? { categorias: categorias(item.categorias_ferramenta) } : {}),
    ...(strs(item.guias_praticos).length ? { guias: destinos(item.guias_praticos) } : {}),
  });
  const diagramaDe = (no: Record<string, unknown>): { diagrama?: NoApi['diagrama'] } => {
    const d = no.diagrama;
    if (!isMap(d) || typeof d.tipo !== 'string') return {};
    const texto = gerarDiagramaDaTarefa(no, nome);
    return texto ? { diagrama: { tipo: d.tipo, texto, ...(typeof d.porque === 'string' ? { porque: d.porque } : {}) } } : {};
  };
  const usados = new Set<string>();
  const refs = (v: unknown): RefDado[] =>
    strs(v).flatMap((id) => {
      const r = rastro[id];
      if (!r) return [];
      usados.add(id);
      return [{ id, tipo: r.tipo, url: url(id) }];
    });
  const nos: NoApi[] = c.ordemNos.map((id) => {
    const no = c.nos.get(id) as Record<string, unknown>;
    const subs = (Array.isArray(no.subtarefas) ? no.subtarefas : []).filter(isMap).filter((s) => typeof s.id === 'string');
    const subtarefas: SubtarefaApi[] = subs.map((s) => {
      const quando = condicaoLegivel(descreverCondicao(s.quando));
      return {
        id: String(s.id),
        ...(typeof s.rotulo === 'string' ? { rotulo: s.rotulo } : {}),
        ...(typeof s.porque === 'string' ? { porque: s.porque } : {}),
        ...(quando ? { quando } : {}),
        ...(s.sem_ferramenta === true ? { semFerramenta: true } : {}),
        raci: raciDe(s),
        entradas: refs(s.entradas),
        saidas: refs(s.saidas),
        tecnicas: tecnicasDe(s.tecnicas),
        ...ligacoes(s),
      };
    });
    return {
      id,
      tipo: String(no.tipo),
      raia: String(no.raia),
      raci: uniaoRaci([raciDe(no), ...subtarefas.map((s) => s.raci)]),
      entradas: refs(no.entradas),
      saidas: refs(no.saidas),
      tecnicas: tecnicasDe(no.tecnicas, ...subs.map((s) => s.tecnicas)),
      ...ligacoes(no),
      subtarefas,
      ...(no.sem_ferramenta === true ? { semFerramenta: true } : {}),
      ...diagramaDe(no),
    };
  });
  const comPapel = new Set(nos.flatMap((n) => Object.values(n.raci).flat()));
  const papeis: PapelApi[] = (Array.isArray(doc.papeis) ? doc.papeis : [])
    .filter((p) => isMap(p) && typeof p.id === 'string' && comPapel.has(p.id))
    .map((p) => ({
      id: String((p as Record<string, unknown>).id),
      nome: nome(String((p as Record<string, unknown>).id)),
      url: url(String((p as Record<string, unknown>).id)),
    }));
  const dados: Record<string, DadoApi> = {};
  for (const id of Object.keys(rastro)) {
    if (!usados.has(id)) continue;
    const r = rastro[id];
    const dado: DadoApi = {
      tipo: r.tipo,
      nome: nome(id),
      url: url(id),
      produzidoPor: r.produzido_por,
      consumidoPor: r.consumido_por,
      semProdutor: (lacunas[id] ?? []).includes('produtor'),
    };
    const art = artefatos.get(id);
    if (r.tipo === 'artefato' && art) {
      if (typeof art.tipo === 'string') dado.tipoArtefato = art.tipo;
      if (typeof art.subtipo === 'string') dado.subtipo = art.subtipo;
    }
    dados[id] = dado;
  }
  return { papeis, nos, dados, ...ritosEExternos(ctx, doc, c, nos, dados, url, nome) };
}

/** Summary of a lane shown above its diagram (spec fluxo-de-demanda, 2.2). */
export type ResumoDaRaia = {
  responsabilidade: string;
  /** Roles of the lane Nós: who does (R), who approves (A), who is consulted (C). */
  papeis: { R: DestinoApi[]; A: DestinoApi[]; C: DestinoApi[] };
  /** Artifacts the lane needs from outside it, and the artifacts it produces. */
  entradas: DestinoApi[];
  saidas: DestinoApi[];
};

export function resumoDasRaias(ctx: Ctx, demandaId: string): Record<string, ResumoDaRaia> {
  const { nos } = dadosDoFluxo(ctx, demandaId);
  const raias = ((ctx.doc().raias as unknown[] | undefined) ?? []).filter(isMap).filter((r) => r.demanda === demandaId);
  const destino = (id: string): DestinoApi => {
    const page = ctx.index.byId.get(id);
    return { id, nome: page?.nome ?? id, url: page ? ctx.href(page.route) : null };
  };
  const saida: Record<string, ResumoDaRaia> = {};
  for (const r of raias) {
    const daRaia = nos.filter((n) => n.raia === r.id);
    const itens = daRaia.flatMap((n) => [n, ...n.subtarefas]);
    const artefatos = (lista: RefDado[]) => lista.filter((d) => d.tipo === 'artefato').map((d) => d.id);
    const produz = uniq(itens.flatMap((i) => artefatos(i.saidas)));
    const precisa = uniq(itens.flatMap((i) => artefatos(i.entradas))).filter((id) => !produz.includes(id));
    const papel = (letra: 'R' | 'A' | 'C') => uniq(daRaia.flatMap((n) => n.raci[letra])).map(destino);
    saida[String(r.id)] = {
      responsabilidade: typeof r.responsabilidade === 'string' ? r.responsabilidade : '',
      papeis: { R: papel('R'), A: papel('A'), C: papel('C') },
      entradas: precisa.map(destino),
      saidas: produz.map(destino),
    };
  }
  return saida;
}

/**
 * Ritos and out-of-demand producers/consumers that the modal needs to name. Producers and consumers are ids of Nós, Subtarefas,
 * Raias or ritos of the whole guide; the ones that are not in this demand are listed once, with name and page only.
 */
function ritosEExternos(
  ctx: Ctx,
  doc: Record<string, unknown>,
  c: ReturnType<typeof contexto>,
  nos: NoApi[],
  dados: Record<string, DadoApi>,
  url: (id: string) => string | null,
  nome: (id: string) => string,
): { ritos: Record<string, RitoApi>; externos: Record<string, ExternoApi> } {
  const locais = new Set(nos.flatMap((n) => [n.id, ...n.subtarefas.map((s) => s.id)]));
  const ritosDoGuia = new Map<string, Record<string, unknown>>();
  for (const r of Array.isArray(doc.ritos) ? doc.ritos : []) if (isMap(r) && typeof r.id === 'string') ritosDoGuia.set(r.id, r);
  const citados = new Set(Object.values(dados).flatMap((d) => [...d.produzidoPor, ...d.consumidoPor]));
  const ritos: Record<string, RitoApi> = {};
  for (const [id, r] of ritosDoGuia) {
    const aqui = strs(r.acontece_em).filter((x) => locais.has(x));
    if (aqui.length === 0 && !citados.has(id)) continue;
    ritos[id] = { nome: nome(id), url: url(id), nos: aqui };
  }
  const externos: Record<string, ExternoApi> = {};
  // Subtarefas have no page of their own (and some Nós, like the ends of a lane, neither): name them by their label and, for a
  // Subtarefa, link the page of the Nó that owns it.
  const semPagina = new Map<string, { rotulo: string; url: string | null; tipo: string }>();
  for (const d of Array.isArray(doc.decisoes) ? doc.decisoes : [])
    if (isMap(d) && typeof d.id === 'string') {
      semPagina.set(d.id, { rotulo: String(d.rotulo ?? d.id), url: url(d.id), tipo: 'no' });
      for (const s of Array.isArray(d.subtarefas) ? d.subtarefas : [])
        if (isMap(s) && typeof s.id === 'string') semPagina.set(s.id, { rotulo: String(s.rotulo ?? s.id), url: url(d.id), tipo: 'subtarefa' });
    }
  for (const id of citados) {
    if (locais.has(id) || c.raias.has(id) || ritosDoGuia.has(id)) continue;
    const page = ctx.index.byId.get(id);
    const alt = semPagina.get(id);
    if (page) externos[id] = { nome: page.nome, url: url(id), tipo: page.tipo };
    else if (alt) externos[id] = { nome: alt.rotulo, url: alt.url, tipo: alt.tipo };
  }
  return { ritos, externos };
}

/**
 * Texts of the key questions the playbooks of this demand cite. Questions are anchors of the guide (no page of their own), so the text
 * is read from the guide and stored once here, keyed by id; the playbook keeps the ids and their order.
 */
function perguntasDoFluxo(ctx: Ctx, playbooks: unknown): Record<string, PerguntaApi> {
  const doGuia = new Map<string, Record<string, unknown>>();
  for (const q of Array.isArray(ctx.doc().perguntas) ? (ctx.doc().perguntas as unknown[]) : [])
    if (isMap(q) && typeof q.id === 'string' && typeof q.texto === 'string') doGuia.set(q.id, q);
  const destinos = (ids: string[]): DestinoApi[] =>
    ids.map((id) => {
      const page = ctx.index.resolve(id);
      return { id, nome: page?.nome ?? id, url: page ? ctx.href(page.route) : null };
    });
  const saida: Record<string, PerguntaApi> = {};
  for (const pb of Array.isArray(playbooks) ? playbooks : [])
    for (const id of isMap(pb) ? strs(pb.perguntas_chave) : []) {
      const q = doGuia.get(id);
      if (q === undefined) continue;
      const pergunta: PerguntaApi = { texto: String(q.texto) };
      if (strs(q.responde_com).length) pergunta.respondeCom = destinos(strs(q.responde_com));
      if (strs(q.registra_em).length) pergunta.registraEm = destinos(strs(q.registra_em));
      saida[id] = pergunta;
    }
  return saida;
}

export function indexJson(ctx: Ctx) {
  return {
    locale: ctx.locale,
    count: ctx.index.pages.length,
    items: ctx.index.pages.map((p) => ({
      id: p.id,
      tipo: p.tipo,
      layer: p.layer,
      nome: p.nome,
      descricao: p.entity.data.descricao ?? '',
      url: ctx.href(p.route),
      fallback: p.entity.fallback,
    })),
  };
}

export function graphJson(ctx: Ctx) {
  return {
    locale: ctx.locale,
    nodes: ctx.index.pages.map((p) => ({ id: p.id, tipo: p.tipo, layer: p.layer, nome: p.nome })),
    edges: ctx.index.edges(),
  };
}

export function flowJson(ctx: Ctx, page: Page) {
  const d = page.entity.data;
  const library = d.biblioteca === true;
  const raias = Array.isArray(d.raias) ? d.raias : [];
  const diagrams: Record<string, string> = {};
  if (!library && raias.length) {
    const grafo = gerarGrafo(ctx.doc(), page.id);
    // Same labels as the island (no id); the guide notes built in the same run keep the default.
    mostrarIdNoRotulo(false);
    try {
      for (const view of ['visao', 'completo']) diagrams[view] = gerarDiagramaDoGrafo(grafo, view, false).texto;
    } finally {
      mostrarIdNoRotulo(true);
    }
  }
  const extra = !library && raias.length ? dadosDoFluxo(ctx, page.id) : { papeis: [], nos: [], dados: {}, ritos: {}, externos: {} };
  const comuns = !library && raias.length ? playbooksComuns(ctx, extra.nos) : { decisoes: [], playbooks: [] };
  return {
    id: page.id,
    tipo: page.tipo,
    locale: ctx.locale,
    nome: page.nome,
    sigla: d.sigla ?? null,
    biblioteca: library,
    raias,
    decisoes: d.decisoes ?? [],
    playbooks: d.playbooks ?? [],
    /** True when this locale has no translation of the guide content and the pt-BR text is served (Requirements 6.12, 15.5). */
    fallback: page.entity.fallback,
    perguntas: !library && raias.length ? perguntasDoFluxo(ctx, [...(Array.isArray(d.playbooks) ? d.playbooks : []), ...comuns.playbooks]) : {},
    /** Decisions and playbooks of the common lanes this demand calls (kept apart from the demand's own). */
    comuns,
    diagrams,
    papeis: extra.papeis,
    nos: extra.nos,
    dados: extra.dados,
    ritos: extra.ritos,
    externos: extra.externos,
    skills: skillsPorItem(ctx, extra.nos),
  };
}

/** Playbooks of the Nós that belong to the common library, with the decision-to-playbook link the Modal needs. */
function playbooksComuns(ctx: Ctx, nos: NoApi[]): { decisoes: Array<{ id: string; playbook: string }>; playbooks: Array<Record<string, unknown>> } {
  const dados = ctx.index.byId.get('comum')?.entity.data;
  const ids = new Set(nos.map((n) => n.id));
  const lista = (v: unknown): Array<Record<string, unknown>> => (Array.isArray(v) ? v.filter(isMap) : []);
  const decisoes = lista(dados?.decisoes)
    .filter((d) => ids.has(String(d.id)) && typeof d.playbook === 'string')
    .map((d) => ({ id: String(d.id), playbook: String(d.playbook) }));
  const usados = new Set(decisoes.map((d) => d.playbook));
  return { decisoes, playbooks: lista(dados?.playbooks).filter((p) => usados.has(String(p.id))) };
}

/** Skills that point to each Nó and Subtarefa of the demand, derived from the inverse index; items without skills are left out. */
function skillsPorItem(ctx: Ctx, nos: NoApi[]): Record<string, DestinoApi[]> {
  const saida: Record<string, DestinoApi[]> = {};
  for (const id of nos.flatMap((n) => [n.id, ...n.subtarefas.map((s) => s.id)])) {
    const lista = ctx.index
      .inbound(id)
      .filter((i) => i.page.tipo === 'skill')
      .map((i) => ({ id: i.page.id, nome: i.page.nome, url: ctx.href(i.page.route) }));
    if (lista.length) saida[id] = [...new Map(lista.map((s) => [s.id, s])).values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  return saida;
}

/** Ecossistema 3D: columnar payload of the nucleo and fluxo layers (see lib/ecossistema/payload.ts). */
export function ecossistemaJson(ctx: Ctx) {
  return construirPayload(ctx.index);
}
export function ecossistemaShards(ctx: Ctx) {
  return construirShards(ctx.index);
}
export function ecossistemaFatos(ctx: Ctx) {
  return construirFatos(ctx.index, ctx.planos);
}

/** Journeys, competencies and certifications for the immersive Home. */
export function jornadasHomeJson(ctx: Ctx) {
  return construirJornadas(ctx.index, ctx.href);
}

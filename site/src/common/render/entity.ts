// SPDX-License-Identifier: MIT
// Entity pages: the note skeleton (header, body, anchored items, inbound links, side index) and the middle of the note
// chosen by tipo. Each context registers a strategy per tipo it owns; site/src/notas.ts joins them (ADR 0008, task 4.5).
import type { Page } from '@lib/kit';
import { type Ctx, anchor, cardList, cardText, dl, esc, ext, groupBy, inline, label, linkList as listaDeLinks, section, val } from './util';

/** Inside a full note every list of links is a grid of cards. */
export const linkList = (ctx: Ctx, values: unknown): string => listaDeLinks(ctx, values, true);

export type Rendered = { html: string; diagrams: number; flow?: boolean };

/** Fields shown in the fact table and relation lists of a tipo. Every key needs a `f.<key>` UI string. */
export type Campos = { facts: string[]; rels: string[] };

/** The middle of a note, between the header and the body text. */
export type Corpo = { html: string; diagrams?: number; flow?: boolean };

/** How a context shows one of its tipos. Without `corpo`, the note shows the fact table and the relation lists. */
export type EstrategiaDeNota = {
  readonly campos: Campos;
  readonly corpo?: (ctx: Ctx, page: Page, campos: Campos) => string | Corpo;
  /** The page is its own content (a flow): no anchored items and no side index. */
  readonly soCorpo?: boolean;
};

export type NotasPorTipo = Readonly<Record<string, EstrategiaDeNota>>;

/** A section every note ends with, given by a context (the catalog lists the table rows that declare the page). */
export type SecaoFinal = (ctx: Ctx, page: Page) => string;

/** What the skeleton receives from the composition root: the strategies by tipo and the closing sections. */
export type Notas = { readonly tipos: NotasPorTipo; readonly secoesFinais: readonly SecaoFinal[] };

const SEM_CAMPOS: Campos = { facts: [], rels: [] };

/** Extra keys rendered by dedicated blocks. Listed so the UI string test covers them. */
export const EXTRA_FIELD_KEYS = [
  'exemplo',
  'quando_usar',
  'quando_evitar',
  'tradeoffs',
  'consequencias',
  'variacoes',
  'preCondicoes',
  'limitacoes',
  'casosDeUso',
  'exemplosDeUso',
  'tempoMelhor',
  'tempoMedio',
  'tempoPior',
  'observacao',
  'memoria',
  'operacoes',
  'propriedades',
  'casosDeBorda',
  'implementacao',
  'linguagemReferencia',
  'versao',
  'bibliotecaPadrao',
  'papel',
  'categoria',
  'obrigatorio',
  'lacuna',
  'instancias',
  'nome',
  'descricao',
  'ferramentas',
  'linguagens',
  'favorece',
  'contra',
  'preferir',
  'semAlternativa',
  'outrosArquetipos',
  'quando',
  'perguntasDecisao',
  'passos',
  'comoFazerHoje',
  'armadilhas',
  'validacao',
  'preRequisitos',
  'verificacao',
  'depende',
  'comandos',
  'versaoTestada',
  'fonteUrl',
  'como_aplicar',
  'resultado_esperado',
  'etapas',
  'itens',
  'niveis',
  'resultados',
  'valor',
  'origem',
  'fonte',
  'data',
  'modelo',
  'unidade',
  'nota',
  'permissoes',
  'compatibilidade',
  'fontes',
  'tags',
  'aliases',
  'slots',
  'condicoes',
  'checklist',
  'titulo',
  'dominio',
  'nivelItem',
  'maisBarata',
  'custoBeneficio',
  'qualidadeMaxima',
  'evidencias',
  'detalhe',
  'raias',
  'responsabilidade',
  'orquestradora',
  'playbooks',
  'perguntas_chave',
  'resumo',
];

function head(ctx: Ctx, page: Page): string {
  const d = page.entity.data;
  const tags = Array.isArray(d.tags) ? (d.tags as string[]) : [];
  const aliases = Array.isArray(d.aliases) ? (d.aliases as string[]) : [];
  /** Hubs have no layer page of their own: link to the layer they map. */
  const parent = page.layer === 'hubs' ? String(d.camada ?? 'tools') : page.layer;
  return (
    `<header class="entity-head">` +
    `<p class="eyebrow"><a href="${esc(ctx.href(parent))}">${esc(ctx.t(`layer.${parent}`))}</a> / ${esc(ctx.t(`tipo.${page.tipo}`))}</p>` +
    `<h1>${esc(page.nome)}</h1>` +
    (d.descricao ? `<p class="lede">${inline(ctx, String(d.descricao))}</p>` : '') +
    (aliases.length ? `<p class="muted">${esc(ctx.t('aliases'))}: ${esc(aliases.join(', '))}</p>` : '') +
    (tags.length ? `<ul class="chips">${tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>` : '') +
    `</header>`
  );
}

export function facts(ctx: Ctx, d: Record<string, unknown>, keys: string[]): string {
  return dl(keys.map((k) => [label(ctx, k), val(ctx, d[k], k)] as [string, string]));
}

export function relations(ctx: Ctx, d: Record<string, unknown>, keys: string[]): string {
  return keys.map((k) => section(label(ctx, k), linkList(ctx, d[k]), 'rel')).join('');
}

export function conceitual(ctx: Ctx, d: Record<string, unknown>): string {
  const list = (key: string) => section(label(ctx, key), val(ctx, d[key], key));
  return (d.exemplo ? section(label(ctx, 'exemplo'), `<p>${inline(ctx, String(d.exemplo))}</p>`) : '') + list('quando_usar') + list('quando_evitar');
}

const normalizarTitulo = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Notes open their body with `# <nome>`, which repeats the page's <h1> (spec telas-largas, Requirement 4): the first
 * heading leaves the body when it matches the name, ignoring accents and case. Any other heading stays.
 */
export function semTituloRepetido(texto: string, nome: string): string {
  const m = /^# +(.+?) *#* *(?:\r?\n|$)/.exec(texto);
  if (!m || normalizarTitulo(m[1]!) !== normalizarTitulo(nome)) return texto;
  return texto.slice(m[0].length).trim();
}

/** Lists with more than this many items, each only a link, go to columns on wide screens (spec telas-largas, Requirement 3). */
export const ITENS_DA_LISTA_LONGA = 8;

/** Marks the long link-only lists of a body with `lista-longa`; CSS gives them columns on wide screens. */
export function marcarListasLongas(html: string): string {
  return html.replace(/<ul>((?:\s*<li><a [^>]*>[^<]*<\/a><\/li>)+\s*)<\/ul>/g, (todo, itens: string) =>
    (itens.match(/<li>/g)?.length ?? 0) > ITENS_DA_LISTA_LONGA ? `<ul class="lista-longa">${itens}</ul>` : todo,
  );
}

/**
 * Text of a heading already escaped by the Markdown renderer: whatever sits between `<` and `>` leaves, and a stray
 * `>` is escaped. It reads character by character, so nested or broken tags cannot rebuild markup.
 */
function soTexto(html: string): string {
  let saida = '';
  let dentro = false;
  for (const c of html) {
    if (c === '<') dentro = true;
    else if (c === '>') {
      if (dentro) dentro = false;
      else saida += '&gt;';
    } else if (!dentro) saida += c;
  }
  return saida;
}

/** The note's sections for the side index: every <h2> with an id, in order; none below 3 sections. */
export function secoesDaNota(html: string): Array<{ id: string; texto: string }> {
  const secoes = [...html.matchAll(/<h2 id="([^"]+)"[^>]*>(.*?)<\/h2>/gs)].map((m) => ({
    id: m[1]!,
    texto: soTexto(m[2]!).trim(),
  }));
  return secoes.length >= 3 ? secoes : [];
}

function indiceDaNota(ctx: Ctx, html: string): string {
  const secoes = secoesDaNota(html);
  if (secoes.length === 0) return '';
  const itens = secoes.map((s) => `<li><a href="#${esc(s.id)}">${s.texto}</a></li>`).join('');
  return `<nav class="nota-indice" aria-label="${esc(ctx.t('nota.indice'))}"><p>${esc(ctx.t('nota.indice'))}</p><ol>${itens}</ol></nav>`;
}

function body(ctx: Ctx, page: Page): string {
  const text = semTituloRepetido(page.entity.body.trim(), page.nome);
  if (!text) return '';
  return `<div class="prose">${marcarListasLongas(ctx.index.render(text, { href: ctx.href, where: page.entity.relPath }))}</div>`;
}

/** Anchor-only guide items (no, subtarefa, playbook, pergunta, celula) rendered on the page that hosts them. */
function anchored(ctx: Ctx, page: Page, tipos: NotasPorTipo): string {
  const items = ctx.index.anchorsOf(page.id);
  if (items.length === 0) return '';
  const groups = groupBy(items, (e) => e.tipo, ctx.locale);
  const inner = groups
    .map(([tipo, list]) => {
      const lis = list
        .map((e) => {
          const spec = tipos[e.tipo]?.campos ?? SEM_CAMPOS;
          return (
            `<li id="${esc(e.id)}"><strong>${esc(String(e.data.nome ?? e.id))}</strong>` +
            facts(ctx, e.data, spec.facts) +
            (Array.isArray(e.data.relacoes) && e.data.relacoes.length ? linkList(ctx, e.data.relacoes) : '') +
            `</li>`
          );
        })
        .join('');
      return `<h3>${esc(ctx.t(`tipo.${tipo}`))} <span class="count">${list.length}</span></h3><ul class="anchored">${lis}</ul>`;
    })
    .join('');
  return section(ctx.t('s.anchored'), inner, 'anchored');
}
/** Skills that link to the page or to an item anchored on it (a subtask on its task page). Listed apart from the inbound relations. */
function skillsOf(ctx: Ctx, page: Page): Page[] {
  const ids = [page.id, ...ctx.index.anchorsOf(page.id).map((e) => e.id)];
  const byId = new Map<string, Page>();
  for (const id of ids) for (const i of ctx.index.inbound(id)) if (i.page.tipo === 'skill') byId.set(i.page.id, i.page);
  return [...byId.values()];
}

function skills(ctx: Ctx, page: Page): string {
  if (page.tipo === 'skill') return '';
  const list = skillsOf(ctx, page);
  return list.length ? section(ctx.t('s.skills'), `<p class="muted">${esc(ctx.t('s.skills.hint'))}</p>${cardList(ctx, list)}`, 'skills') : '';
}

/** Cards shown per group of "Referenciado por" before the rest folds, so the page does not end in a wall of cards. */
const INBOUND_VISIVEIS = 6;

function inbound(ctx: Ctx, page: Page): string {
  const items = ctx.index.inbound(page.id).filter((i) => i.page.tipo !== 'skill');
  if (items.length === 0) return '';
  const groups = groupBy(items, (i) => ctx.t(`tipo.${i.page.tipo}`), ctx.locale);
  const grid = (list: typeof items) =>
    `<ul class="cards link-cards">${list.map((i) => `<li class="card-link">${anchor(ctx, i.page)}${cardText(i.page)}</li>`).join('')}</ul>`;
  const inner = groups
    .map(([tipo, list]) => {
      const rest = list.slice(INBOUND_VISIVEIS);
      return (
        `<h3>${esc(tipo)} <span class="count">${list.length}</span></h3>${grid(list.slice(0, INBOUND_VISIVEIS))}` +
        (rest.length ? `<details class="mais"><summary>${esc(ctx.t('s.inbound.more', { n: rest.length }))}</summary>${grid(rest)}</details>` : '')
      );
    })
    .join('');
  return section(ctx.t('s.inbound'), `<p class="muted">${esc(ctx.t('s.inbound.hint'))}</p>${inner}`, 'inbound');
}

function fontes(ctx: Ctx, d: Record<string, unknown>): string {
  const list = Array.isArray(d.fontes) ? (d.fontes as Array<Record<string, string>>) : [];
  if (list.length === 0) return '';
  return section(
    ctx.t('s.sources'),
    `<ul class="cards link-cards">${list.map((f) => `<li class="card-link">${ext(f.link, f.titulo)}<span class="muted">${esc(f.tipo)}</span></li>`).join('')}</ul>`,
  );
}

export function licenseNotice(ctx: Ctx): string {
  return `<aside class="notice" role="note"><strong>${esc(ctx.t('license.notice'))}</strong> ${esc(ctx.t('license.notice.text'))}</aside>`;
}

/** Middle of a conceptual note (technique, approach, strategy, requirement): facts, example, when to use and how to apply. */
export function notaConceitual(ctx: Ctx, page: Page, campos: Campos): string {
  const d = page.entity.data;
  return (
    facts(ctx, d, campos.facts) +
    conceitual(ctx, d) +
    section(label(ctx, 'como_aplicar'), val(ctx, d.como_aplicar)) +
    (d.resultado_esperado ? section(label(ctx, 'resultado_esperado'), `<p>${inline(ctx, String(d.resultado_esperado))}</p>`) : '')
  );
}

export function renderEntity(ctx: Ctx, page: Page, notas: Notas): Rendered {
  const estrategia = notas.tipos[page.tipo];
  const campos = estrategia?.campos ?? SEM_CAMPOS;
  const r = estrategia?.corpo
    ? estrategia.corpo(ctx, page, campos)
    : facts(ctx, page.entity.data, campos.facts) + relations(ctx, page.entity.data, campos.rels);
  const meio: Corpo = typeof r === 'string' ? { html: r } : r;
  const soCorpo = estrategia?.soCorpo === true;
  const prose = body(ctx, page);
  const diagrams = (meio.diagrams ?? 0) + prose.split('data-island="mermaid"').length - 1;
  const corpo =
    `<div class="entity-body">` +
    meio.html +
    // A demand page ends with "Referenciado por" only (spec fluxo-de-demanda): its Nós, Subtarefas and questions open in the panel.
    (soCorpo ? '' : anchored(ctx, page, notas.tipos)) +
    prose +
    fontes(ctx, page.entity.data) +
    skills(ctx, page) +
    inbound(ctx, page) +
    notas.secoesFinais.map((secao) => secao(ctx, page)).join('') +
    `</div>`;
  const html = head(ctx, page) + corpo + (soCorpo ? '' : indiceDaNota(ctx, corpo));
  return { html, diagrams, flow: meio.flow ?? false };
}

// SPDX-License-Identifier: MIT
// Career paths of the journeys context (spec cargos-e-carreira, R5): the next steps of a cargo level, the journeys that
// lead to a cargo and the page of a track, from the first job to the top, at `journeys/carreira/<trilha>`.
import type { Page } from '@lib/kit';
import { parseWikilinks } from '@lib/common/wikilinks';
import { NIVEIS_DE_CARGO, TRILHAS_DE_CARGO } from '@lib/kit';
import { type Html, html, juntar } from '../../common/render/html';
import { type Ctx, anchor, inline } from '../../common/render/util';

type Passo = { cargo: string; nivel?: string };
type Nivel = { nivel: string; escopo: string; descricao: string; papeis?: string[]; competenciaEsperada?: string; proximos?: Passo[] };

/** Route of the career page of a track. */
export const rotaDaTrilha = (trilha: string): string => `journeys/carreira/${trilha}`;

/** Tracks that have at least one cargo, in the order of the kit scale of tracks. */
export function trilhasComCargo(cargos: Array<{ entity: { data: Record<string, unknown> } }>): string[] {
  return TRILHAS_DE_CARGO.filter((t) => cargos.some((c) => c.entity.data.trilha === t));
}

/** Position of a level on the kit scale (intern first); unknown levels go last. */
export function ordemDoNivel(nivel: string | undefined): number {
  const i = (NIVEIS_DE_CARGO as readonly string[]).indexOf(nivel ?? '');
  return i < 0 ? 99 : i;
}

/** Id of the cargo a career step points to. */
export function alvoDoPasso(passo: Passo): string {
  return parseWikilinks(passo.cargo)[0]?.id ?? '';
}

export const niveisDe = (p: Page): Nivel[] => (Array.isArray(p.entity.data.niveis) ? (p.entity.data.niveis as Nivel[]) : []);

/** Fragment of a level row on the cargo page; only the first row of a level carries it. */
export const ancoraDoNivel = (nivel: string): string => `nivel-${nivel}`;

function rotulo(ctx: Ctx, grupo: string, valor: unknown): string {
  const chave = `cargo.${grupo}.${String(valor)}`;
  return ctx.t.has(chave) ? ctx.t(chave) : String(valor);
}

/** A career step as a link to the cargo page (at the level row when the step names a level). */
export function linkDoPasso(ctx: Ctx, passo: Passo): Html {
  const page = ctx.index.resolve(alvoDoPasso(passo));
  if (!page) return inline(ctx, passo.cargo);
  if (!passo.nivel) return anchor(ctx, page);
  return html`${anchor(ctx, page, undefined, ancoraDoNivel(passo.nivel))} <span class="muted">(${rotulo(ctx, 'nivel', passo.nivel)})</span>`;
}

export function listaDePassos(ctx: Ctx, passos: Passo[] | undefined): Html {
  return passos?.length ? html`<ul class="links">${passos.map((p) => html`<li>${linkDoPasso(ctx, p)}</li>`)}</ul>` : html``;
}

/** Journeys whose `cargoDestino` is the cargo, optionally at one level (R5.2). */
export function jornadasQueLevam(ctx: Ctx, cargoId: string, nivel?: string): Page[] {
  return ctx.index
    .ofTipo('jornada')
    .filter((j) => {
      const destino = j.entity.data.cargoDestino as Passo | undefined;
      return !!destino && alvoDoPasso(destino) === cargoId && (nivel === undefined || destino.nivel === nivel);
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale));
}

/** Cargo levels, in any track, whose next steps point to the cargo: where people come from. */
export function chegadas(ctx: Ctx, cargoId: string): Array<{ de: Page; nivel: string }> {
  const out: Array<{ de: Page; nivel: string }> = [];
  for (const c of ctx.index.ofTipo('cargo'))
    for (const n of niveisDe(c)) if (n.proximos?.some((p) => alvoDoPasso(p) === cargoId)) out.push({ de: c, nivel: n.nivel });
  return out.sort((a, b) => a.de.nome.localeCompare(b.de.nome, ctx.locale));
}

const primeiro = (p: Page): number => ordemDoNivel(niveisDe(p)[0]?.nivel);

/**
 * Career page of a track (R5.3): where to start, then every cargo of the track by its first level, each level with
 * scope, expected competency, roles, the journeys that lead to it and the next steps; last, the cargos of other tracks
 * that lead into this one. A plain ordered list with links (design, PR4: no new chart).
 */
export function renderTrilha(ctx: Ctx, trilha: string): Html {
  const cargos = ctx.index
    .ofTipo('cargo')
    .filter((c) => c.entity.data.trilha === trilha)
    .sort((a, b) => primeiro(a) - primeiro(b) || a.nome.localeCompare(b.nome, ctx.locale));
  const ids = new Set(cargos.map((c) => c.id));
  const entrada = cargos.filter((c) => primeiro(c) <= ordemDoNivel('junior'));
  const primeirosPassos = ctx.index.byId.get('jornada_primeiros_passos');
  const comeco = html`${primeirosPassos ? html`<p>${ctx.t('carreira.primeirosPassos')} ${anchor(ctx, primeirosPassos)}.</p>` : null}${
    entrada.length
      ? html`<ul class="links">${entrada.map((c) => html`<li>${anchor(ctx, c)} <span class="muted">(${rotulo(ctx, 'nivel', niveisDe(c)[0]?.nivel)})</span></li>`)}</ul>`
      : html`<p class="muted">${ctx.t('carreira.semEntrada')}</p>`
  }`;
  const blocos = cargos.map((c) => {
    const d = c.entity.data;
    const niveis = niveisDe(c).map((n) => {
      const jornadas = jornadasQueLevam(ctx, c.id, n.nivel);
      const papeis = [...((d.papeis as string[] | undefined) ?? []), ...(n.papeis ?? [])];
      const meta = [rotulo(ctx, 'escopo', n.escopo), n.competenciaEsperada ? rotulo(ctx, 'competencia', n.competenciaEsperada) : '']
        .filter(Boolean)
        .join(' · ');
      return html`<li><strong>${rotulo(ctx, 'nivel', n.nivel)}</strong> <span class="muted">${meta}</span><p>${inline(ctx, n.descricao)}</p>${
        papeis.length
          ? html`<p><span class="muted">${ctx.t('carreira.papeis')}:</span> ${juntar(
              papeis.map((w) => inline(ctx, w)),
              ', ',
            )}</p>`
          : null
      }${jornadas.length ? html`<p><span class="muted">${ctx.t('cargo.jornadasQueLevam')}:</span></p><ul class="links">${jornadas.map((j) => html`<li>${anchor(ctx, j)}</li>`)}</ul>` : null}${
        n.proximos?.length ? html`<p><span class="muted">${ctx.t('cargo.proximos')}:</span></p>${listaDePassos(ctx, n.proximos)}` : null
      }</li>`;
    });
    return html`<li id="${c.id}"><h3>${anchor(ctx, c)}${d.verificacao === 'nao_verificado' ? html` <span class="badge">${ctx.t('unverified')}</span>` : null}</h3><ol class="steps">${niveis}</ol></li>`;
  });
  const vindos = cargos.flatMap((c) =>
    chegadas(ctx, c.id)
      .filter((x) => !ids.has(x.de.id))
      .map((x) => ({ ...x, para: c })),
  );
  const deFora = vindos.length
    ? html`<ul class="links">${vindos.map(
        (v) => html`<li>${anchor(ctx, v.de)} <span class="muted">(${rotulo(ctx, 'nivel', v.nivel)})</span> → ${anchor(ctx, v.para)}</li>`,
      )}</ul>`
    : html`<p class="muted">${ctx.t('carreira.semChegadas')}</p>`;
  const outras = trilhasComCargo(ctx.index.ofTipo('cargo'))
    .filter((t) => t !== trilha)
    .map((t) => html`<li><a href="${ctx.href(rotaDaTrilha(t))}">${rotulo(ctx, 'trilha', t)}</a></li>`);
  const secao = (titulo: string, corpo: Html): Html => html`<section class="block"><h2>${titulo}</h2>${corpo}</section>`;
  return html`<header class="entity-head"><p class="eyebrow"><a href="${ctx.href('journeys')}">${ctx.t('nav.area.journeys')}</a></p><h1>${ctx.t('carreira.titulo')}: ${rotulo(
    ctx,
    'trilha',
    trilha,
  )}</h1><p class="lede">${ctx.t('carreira.lede')}</p></header>${secao(ctx.t('carreira.porOndeComecar'), comeco)}${secao(
    ctx.t('carreira.cargosDaTrilha'),
    html`<ol class="carreira-trilha">${blocos}</ol>`,
  )}${secao(ctx.t('carreira.vindoDeOutras'), deFora)}${secao(ctx.t('carreira.outrasTrilhas'), html`<ul class="links">${outras}</ul>`)}`;
}

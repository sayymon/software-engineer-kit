// SPDX-License-Identifier: MIT
// Static JSON API payloads shared by the site: the index, the graph, the Ecossistema and the Home journeys.
// A backend can replace these endpoints later; ids stay the keys. The flow API is in site/src/flows/render/api.ts.
import { construirFatos } from '@lib/experience/ecosystem/fatos';
import { construirJornadas } from '@lib/journeys';
import { construirPayload, construirShards } from '@lib/experience/ecosystem/payload';
import type { GraphApi, IndexApi } from '@lib/common/api';
import type { Ctx } from './util';

export function indexJson(ctx: Ctx): IndexApi {
  return {
    locale: ctx.locale,
    count: ctx.index.pages.length,
    items: ctx.index.pages.map((p) => ({
      id: p.id,
      tipo: p.tipo,
      layer: p.layer,
      nome: p.nome,
      descricao: typeof p.entity.data.descricao === 'string' ? p.entity.data.descricao : '',
      url: ctx.href(p.route),
      fallback: p.entity.fallback,
    })),
  };
}

export function graphJson(ctx: Ctx): GraphApi {
  return {
    locale: ctx.locale,
    nodes: ctx.index.pages.map((p) => ({ id: p.id, tipo: p.tipo, layer: p.layer, nome: p.nome })),
    edges: ctx.index.edges(),
  };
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

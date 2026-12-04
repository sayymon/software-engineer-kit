// SPDX-License-Identifier: MIT
// Static JSON API payloads shared by the site: the index, the graph and the Home journeys. The Ecossistema endpoints are in
// site/src/experience/render/api.ts.
// A backend can replace these endpoints later; ids stay the keys. The flow API is in site/src/flows/render/api.ts.
import { construirJornadas } from '@lib/journeys';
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

/** Journeys, competencies and certifications for the immersive Home. */
export function jornadasHomeJson(ctx: Ctx) {
  return construirJornadas(ctx.index, ctx.href);
}

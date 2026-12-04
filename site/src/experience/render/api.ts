// SPDX-License-Identifier: MIT
// Static JSON of the experience context: the 3D Ecossistema payload, its per-demand detail shards and the facts of the side
// panel. Built at build time from the SiteIndex; the contracts are in lib/experience/ecosystem (spec arrumacao-pos-arquitetura).
import { construirFatos } from '@lib/experience/ecosystem/fatos';
import { construirPayload, construirShards } from '@lib/experience/ecosystem/payload';
import type { Ctx } from '../../common/render/util';

/** Ecossistema 3D: columnar payload of the nucleo and fluxo layers (see lib/experience/ecosystem/payload.ts). */
export function ecossistemaJson(ctx: Ctx) {
  return construirPayload(ctx.index);
}
export function ecossistemaShards(ctx: Ctx) {
  return construirShards(ctx.index);
}
export function ecossistemaFatos(ctx: Ctx) {
  return construirFatos(ctx.index, ctx.planos);
}

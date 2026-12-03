// SPDX-License-Identifier: MIT
import type { APIRoute } from 'astro';
import { buildLocales, ctxFor } from '../../../common/kit';
import { catalogJson } from '../../../render/catalog-api';
export function getStaticPaths() {
  return buildLocales().map((locale) => ({ params: { locale } }));
}
export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(catalogJson(ctxFor(params.locale as 'pt-BR' | 'en'))), { headers: { 'Content-Type': 'application/json' } });

// SPDX-License-Identifier: MIT
// Light list of the categories the Catalogo filters by, for the shortcut of the other pages (spec atalhos-do-catalogo).
import type { APIRoute } from 'astro';
import { categoriasFiltraveis } from '../../../catalog';
import { buildLocales, ctxFor } from '../../../common/kit';
export function getStaticPaths() {
  return buildLocales().map((locale) => ({ params: { locale } }));
}
export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify({ categorias: [...categoriasFiltraveis(ctxFor(params.locale as 'pt-BR' | 'en')).values()] }), {
    headers: { 'Content-Type': 'application/json' },
  });

// SPDX-License-Identifier: MIT
// Words of SEK AI Bot, fetched when it is first opened, so no page carries them.
import type { APIRoute } from 'astro';
import { messages } from '../../common/i18n';
import { buildLocales } from '../../common/kit';

export function getStaticPaths() {
  return buildLocales().map((locale) => ({ params: { locale } }));
}

export const GET: APIRoute = ({ params }) => {
  const textos = Object.fromEntries(Object.entries(messages[params.locale as 'pt-BR' | 'en']).filter(([k]) => k.startsWith('guia.')));
  return new Response(JSON.stringify(textos), { headers: { 'Content-Type': 'application/json' } });
};

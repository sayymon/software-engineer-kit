// SPDX-License-Identifier: MIT
// Vitest globalSetup (spec cache-de-conteudo, decision 2): loads pt-BR and en once, in the main process, before the
// workers start, so they read a warm parse cache instead of all missing it at the same time on the first run.
// With KIT_CACHE=0 the cache is off and there is nothing to warm.
import { fileURLToPath } from 'node:url';
import { loadContent } from '@lib/kit';

export default function aquecerConteudo(): void {
  if (process.env.KIT_CACHE === '0') return;
  const content = fileURLToPath(new URL('../../content', import.meta.url));
  const inicio = performance.now();
  for (const locale of ['pt-BR', 'en'] as const) loadContent(content, locale);
  if (process.env.KIT_CACHE_LOG === '1') console.log(`cache do conteúdo aquecido em ${Math.round(performance.now() - inicio)} ms`);
}

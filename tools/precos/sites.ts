// SPDX-License-Identifier: MIT
// Site of a catalog product: the table row `url`, or the `Website:` line of its note.
import type { LoadedEntity } from '@lib/content/index';

export function siteDoProduto(id: string, linhas: Array<{ id: string; url?: string }>, entidades: LoadedEntity[]): string | undefined {
  const linha = linhas.find((r) => r.id === id);
  if (linha?.url) return linha.url;
  const nota = entidades.find((e) => e.id === id);
  return /\*\*Website:\*\*\s*(https?:\/\/\S+)/.exec(nota?.body ?? '')?.[1];
}

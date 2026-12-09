// SPDX-License-Identifier: MIT
// Which page the bot is on: it changes the greeting and the buttons (spec autoavaliacao-com-ia-local). Pure.
import type { ItemDoGuia } from './busca';
import type { Intencao } from './entender';

export type Pagina = 'inicio' | 'catalogo' | 'fluxos' | 'jornadas' | 'demanda' | 'nota' | 'geral';

/** `caminho` comes after the language: "" is the home page. `tipo` is the `data-tipo` of the page. */
export function paginaDe(caminho: string, tipo: string): Pagina {
  const c = caminho.replace(/^\/+|\/+$/g, '');
  if (!c) return 'inicio';
  if (c === 'catalog') return 'catalogo';
  if (c === 'flows') return 'fluxos';
  if (c === 'journeys') return 'jornadas';
  if (tipo === 'demanda') return 'demanda';
  return c.includes('/') ? 'nota' : 'geral';
}

const TODAS: Intencao[] = ['buscar_ferramenta', 'buscar_tecnica', 'buscar_fundamento', 'buscar_estudo', 'buscar_fluxo', 'catalogo', 'sobre_o_site'];

export const BOTOES: Readonly<Record<Pagina, readonly Intencao[]>> = {
  inicio: ['sobre_o_site', 'buscar_fluxo', 'buscar_ferramenta', 'buscar_estudo'],
  catalogo: ['buscar_ferramenta', 'buscar_tecnica', 'buscar_fundamento', 'catalogo'],
  fluxos: ['buscar_fluxo', 'buscar_tecnica', 'buscar_ferramenta'],
  jornadas: ['buscar_estudo', 'buscar_fundamento', 'buscar_tecnica'],
  demanda: ['buscar_ferramenta', 'buscar_tecnica', 'buscar_estudo', 'buscar_fluxo'],
  nota: ['buscar_estudo', 'buscar_ferramenta', 'buscar_tecnica'],
  geral: TODAS,
};
export const TODOS_OS_BOTOES: readonly Intencao[] = TODAS;

/** Items of the kit that share a category with the page being read, most referenced first. */
export function relacionados(indice: readonly ItemDoGuia[], url: string, limite = 4): ItemDoGuia[] {
  const atual = indice.find((i) => i.url.replace(/\/$/, '') === url.replace(/\/$/, ''));
  if (!atual?.categorias.length) return [];
  const comuns = (i: ItemDoGuia) => i.categorias.filter((c) => atual.categorias.includes(c)).length;
  return indice
    .filter((i) => i.id !== atual.id && comuns(i) > 0)
    .sort((a, b) => comuns(b) - comuns(a) || b.ref - a.ref || a.nome.localeCompare(b.nome))
    .slice(0, limite);
}

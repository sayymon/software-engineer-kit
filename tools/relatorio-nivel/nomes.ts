// SPDX-License-Identifier: MIT
// Names and aliases of notes that appear in prose without a link. Heuristic: whole word, case sensitive, four
// characters or more, and only names that identify a single note.
import type { LoadedEntity } from '../../lib/content';
import { parseWikilinks } from '../../lib/wikilinks';
import { TIPOS_ABSTRATOS } from '../validate/checks/nivel';

const TIPOS_ALVO = new Set(['ferramenta', 'modelo', 'empresa', 'categoria', 'padrao', 'abordagem']);
const TIPOS_ORIGEM = new Set([...TIPOS_ABSTRATOS, 'guia-pratico', 'ferramenta', 'modelo', 'stack']);

export type NomeSemLink = { origem: string; tipo: string; nome: string; alvo: string; tipoAlvo: string; permitido: boolean };

/** Prose only: no code, no links, no URLs, no headings. */
function prosa(corpo: string): string {
  let t = corpo.replace(/^(```|~~~)[\s\S]*?^\1[ \t]*$/gm, ' ').replace(/`[^`\n]+`/g, ' ');
  for (const l of parseWikilinks(t)) t = t.replace(l.raw, ' ');
  return t.replace(/\[[^\]\n]*\]\([^)\n]*\)/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/^#.*$/gm, ' ');
}

const permite = (origem: string, alvo: string): boolean => {
  if (TIPOS_ABSTRATOS.has(origem)) return TIPOS_ABSTRATOS.has(alvo);
  if (origem === 'guia-pratico') return alvo !== 'ferramenta' && alvo !== 'modelo';
  return true;
};

export function nomesSemLink(entidades: LoadedEntity[]): NomeSemLink[] {
  const donos = new Map<string, Set<LoadedEntity>>();
  for (const e of entidades) {
    if (!TIPOS_ALVO.has(e.tipo)) continue;
    const aliases = Array.isArray(e.data.aliases) ? (e.data.aliases as unknown[]) : [];
    for (const n of [e.data.nome, ...aliases]) {
      if (typeof n !== 'string' || n.length < 4) continue;
      (donos.get(n) ?? donos.set(n, new Set()).get(n)!).add(e);
    }
  }
  const nomes = [...donos].filter(([, s]) => s.size === 1).map(([n, s]) => [n, [...s][0]] as const);
  const porNome = new Map(nomes);
  const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Longest first, so "Spring Boot" wins over "Spring".
  const re = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${nomes.map(([n]) => n).sort((a, b) => b.length - a.length).map(escapar).join('|')})(?![\\p{L}\\p{N}_-])`, 'gu');
  const out: NomeSemLink[] = [];
  for (const e of entidades) {
    if (!TIPOS_ORIGEM.has(e.tipo)) continue;
    const vistos = new Set<string>();
    for (const [m] of prosa(e.body ?? '').matchAll(re)) {
      const alvo = porNome.get(m)!;
      if (alvo.id === e.id || vistos.has(alvo.id)) continue;
      vistos.add(alvo.id);
      out.push({ origem: e.id, tipo: e.tipo, nome: m, alvo: alvo.id, tipoAlvo: alvo.tipo, permitido: permite(e.tipo, alvo.tipo) });
    }
  }
  return out;
}

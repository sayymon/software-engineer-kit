// SPDX-License-Identifier: MIT
// Lookups over a manifest: items by id, ranked search and relations by id. Built once per manifest and kept in a WeakMap.
import type { Manifest } from './format.js';

type Item = Manifest['items'][number];
type Relation = Manifest['relations'][number];

export type Lookup = {
  manifest: Manifest;
  byId: Map<string, Item>;
  outgoing: Map<string, Relation[]>;
  incoming: Map<string, Relation[]>;
  normalized: Map<string, { name: string; id: string; description: string }>;
};

const cache = new WeakMap<Manifest, Lookup>();

/** Lower case without accents, so "migracao" finds "Migração". */
export const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function lookup(manifest: Manifest): Lookup {
  const known = cache.get(manifest);
  if (known) return known;
  const byId = new Map(manifest.items.map((i) => [i.id, i]));
  const outgoing = new Map<string, Relation[]>();
  const incoming = new Map<string, Relation[]>();
  for (const r of manifest.relations) {
    if (!outgoing.has(r.source)) outgoing.set(r.source, []);
    outgoing.get(r.source)?.push(r);
    if (!incoming.has(r.target)) incoming.set(r.target, []);
    incoming.get(r.target)?.push(r);
  }
  const normalized = new Map(
    manifest.items.map((i) => [i.id, { name: normalize(i.name), id: normalize(i.id.replace(/_/g, ' ')), description: normalize(i.description) }]),
  );
  const built = { manifest, byId, outgoing, incoming, normalized };
  cache.set(manifest, built);
  return built;
}

/** Absolute site address of an item url (`/en/...`). */
export const siteUrl = (manifest: Manifest, url: string): string => `${manifest.site.replace(/\/$/, '')}${url}`;

/**
 * Ranks items for a query: the whole name, then every word of the query as a whole word of the name, then as a prefix of a
 * word of the name, then in the id, then in the description. Ties keep the name order.
 */
/** `minScore` 80 keeps only whole-word matches by name; 60 also accepts word prefixes. */
export function search(l: Lookup, query: string, type: string | undefined, limit: number, minScore = 1): Item[] {
  const words = normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  if (!words.length) return [];
  const whole = words.join(' ');
  const scored: { item: Item; score: number }[] = [];
  for (const item of l.manifest.items) {
    if (type && item.type !== type) continue;
    const n = l.normalized.get(item.id);
    if (!n) continue;
    const nameWords = n.name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    let score = 0;
    if (n.name === whole) score = 100;
    else if (words.every((w) => nameWords.includes(w))) score = 80;
    else if (words.every((w) => nameWords.some((nw) => nw.startsWith(w)))) score = 60;
    else if (words.every((w) => n.id.includes(w))) score = 40;
    else if (words.every((w) => n.description.includes(w))) score = 20;
    if (score >= minScore) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return scored.slice(0, limit).map((s) => s.item);
}

const WIKILINK = /\[\[([a-z0-9_]+)(?:\|([^\]\n]+))?\]\]/g;

/** Replaces each `[[id]]` or `[[id|label]]` by a Markdown link to the site; an unknown id keeps only its label. */
export function resolveLinks(l: Lookup, text: string): string {
  return text.replace(WIKILINK, (_all, id: string, label?: string) => {
    const item = l.byId.get(id);
    const shown = (label ?? item?.name ?? id).trim();
    return item ? `[${shown}](${siteUrl(l.manifest, item.url)})` : shown;
  });
}

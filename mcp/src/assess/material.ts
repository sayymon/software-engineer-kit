// SPDX-License-Identifier: MIT
// What the kit says about a subject, gathered for an assessment (spec servidor-mcp, design "Aferir proficiência"): a note
// (front matter and body sections), a technique of the guide, or a competency area. Everything comes from the release in the
// cache; the server never makes up content.
import { parse } from 'yaml';
import type { Content } from '../content.js';
import type { Guide, Locale, Manifest } from '../format.js';
import { type Lookup, lookup, siteUrl } from '../index-search.js';

export type Related = { id: string; name: string; type: string; description: string; url: string };
export type Material = {
  kind: 'note' | 'technique' | 'competency';
  id: string;
  name: string;
  type: string;
  url: string;
  description: string;
  example: string;
  whenToUse: string[];
  whenToAvoid: string[];
  howToApply: string[];
  /** Body sections worth a question, heading → plain text. */
  sections: { heading: string; text: string }[];
  alternatives: string[];
  useCases: Related[];
  supports: Related[];
  /** Items of a competency area. */
  items: { name: string; detail: string }[];
};

/** Sections that describe the catalog entry rather than the subject itself. */
const SKIP =
  /^(relacionamentos|relationships|informa[cç][oõ]es b[aá]sicas|basic information|compatibilidade|compatibility|custo|cost|documenta[cç][aã]o|documentation|itens a confirmar|refer[eê]ncias|references|fontes|sources|restri[cç][oõ]es)/i;
const USE = /^(quando utilizar|when to use)/i;
const AVOID = /^(quando n[aã]o utilizar|when not to use)/i;
const ALTERNATIVES = /^(alternativas|alternatives)/i;
const DESCRIPTION = /^(descri[cç][aã]o|description)$/i;
/**
 * Tier phrases the catalog repeats in more than a hundred tool notes (cheapest, best value, top quality). They place the tool
 * in its category but say nothing about using it, so they are not expected answers.
 */
const TIER =
  /^(refer[eê]ncia da faixa|reference of the .*tier|escolha (para o melhor equil[ií]brio|quando (a qualidade, a escala|o custo precisa|a linguagem e o ecossistema))|quando (suporte dedicado|o or[cç]amento)|outra op[cç][aã]o)/i;
const specific = (lines: string[]) => lines.filter((l) => !TIER.test(l));

/** Markdown to plain text: links and wikilinks keep their label, emphasis marks go away. */
export function plain(text: string): string {
  return text
    .replace(/\[\[[a-z0-9_]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([a-z0-9_]+)\]\]/g, (_m, id: string) => id.replace(/_/g, ' '))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]{1,2}/g, '')
    .trim();
}

const bullets = (text: string): string[] =>
  text
    .split('\n')
    .map((l) => l.replace(/^\s*[-*]\s+/, '').trim())
    .filter((l) => l && !l.startsWith('#'));

function splitNote(text: string): { front: Record<string, unknown>; sections: { heading: string; text: string }[] } {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  let front: Record<string, unknown> = {};
  if (match) {
    try {
      const parsed = parse(match[1] ?? '', { maxAliasCount: 0 }) as unknown;
      if (parsed && typeof parsed === 'object') front = parsed as Record<string, unknown>;
    } catch {
      front = {};
    }
  }
  const body = match ? (match[2] ?? '') : text;
  const sections: { heading: string; text: string }[] = [];
  for (const part of body.split(/^#{2,3} /m).slice(1)) {
    const [heading = '', ...rest] = part.split('\n');
    sections.push({ heading: heading.trim(), text: plain(rest.join('\n')) });
  }
  return { front, sections };
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map(plain) : []);
const str = (v: unknown): string => (typeof v === 'string' ? plain(v) : '');

function related(l: Lookup, manifest: Manifest, id: string, kinds: string[], direction: 'out' | 'in'): Related[] {
  const edges = (direction === 'out' ? l.outgoing.get(id) : l.incoming.get(id)) ?? [];
  const out: Related[] = [];
  for (const e of edges) {
    if (!kinds.includes(e.kind)) continue;
    const other = l.byId.get(direction === 'out' ? e.target : e.source);
    if (other && !out.some((o) => o.id === other.id))
      out.push({ id: other.id, name: other.name, type: other.type, description: other.description, url: siteUrl(manifest, other.url) });
  }
  return out;
}

/** Material for `subject`, or undefined when the kit has nothing to assess it with. */
export async function material(content: Content, locale: Locale, subject: string): Promise<Material | undefined> {
  const manifest = await content.manifest(locale);
  const l = lookup(manifest);
  const item = l.byId.get(subject);
  const guide: Guide = await content.guide(locale);
  const base = {
    id: subject,
    example: '',
    whenToUse: [] as string[],
    whenToAvoid: [] as string[],
    howToApply: [] as string[],
    sections: [] as Material['sections'],
    alternatives: [] as string[],
    useCases: [] as Related[],
    supports: [] as Related[],
    items: [] as Material['items'],
  };
  const url = item ? siteUrl(manifest, item.url) : '';

  const technique = guide.techniques.find((t) => t.id === subject);
  if (technique) {
    return {
      ...base,
      kind: 'technique',
      name: technique.name,
      type: 'tecnica',
      url,
      description: technique.description,
      example: technique.example,
      whenToUse: technique.whenToUse,
      whenToAvoid: technique.whenToAvoid,
      howToApply: [...technique.howToApply, ...(technique.expectedResult ? [technique.expectedResult] : [])],
      supports: related(l, manifest, subject, ['tecnicas'], 'in').slice(0, 6),
    };
  }
  const competency = guide.competencies.find((c) => c.id === subject);
  if (competency) {
    return { ...base, kind: 'competency', name: competency.name, type: 'competencia', url, description: competency.study, items: competency.items };
  }
  if (!item) return undefined;
  const note = await content.note(locale, subject);
  if (!note) return undefined;
  const { front, sections } = splitNote(note.text);
  const kept = sections.filter((s) => s.text && !SKIP.test(s.heading));
  const section = (re: RegExp) => kept.find((s) => re.test(s.heading));
  const descriptionSection = section(DESCRIPTION)?.text ?? '';
  return {
    ...base,
    kind: 'note',
    name: item.name,
    type: item.type,
    url,
    description: [item.description, descriptionSection].filter(Boolean).join(' ').trim(),
    example: str(front.exemplo),
    whenToUse: specific([...strings(front.quando_usar), ...bullets(section(USE)?.text ?? '')]),
    whenToAvoid: specific([...strings(front.quando_evitar), ...bullets(section(AVOID)?.text ?? '')]),
    sections: kept.filter((s) => ![DESCRIPTION, USE, AVOID, ALTERNATIVES].some((re) => re.test(s.heading))),
    alternatives: bullets(section(ALTERNATIVES)?.text ?? ''),
    useCases: related(l, manifest, subject, ['casosDeUso'], 'out').slice(0, 6),
    supports: related(l, manifest, subject, ['tecnicas', 'padroes', 'algoritmos', 'estruturasDeDados'], 'out').slice(0, 6),
  };
}

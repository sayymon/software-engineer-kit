// SPDX-License-Identifier: MIT
// Role play from the kit (spec servidor-mcp, task 11): a rite, a conversation with a role or an interview for a position
// and level. The kit gives the persona, the script, the rules for the model and the criteria of the final feedback; the
// model of the client plays the part. Interview companies are fictitious, by segment and size, never a real brand.
import { createHash } from 'node:crypto';
import type { Guide, Manifest } from './format.js';
import { type Lookup, normalize, siteUrl } from './index-search.js';

type Raci = Partial<Record<'R' | 'A', string[]>>;
type FlowLike = { id?: string; nome?: string; nos?: { id: string; raci?: Raci }[]; perguntas?: Record<string, { texto?: string }> };

export const SEGMENTS = {
  'varejo-ecommerce': { pt: 'Comércio', en: 'Commerce', what: 'e-commerce and retail' },
  'financeiro-fintech': { pt: 'Pagamentos', en: 'Payments', what: 'payments and financial services' },
  saude: { pt: 'Saúde', en: 'Health', what: 'health care' },
  educacao: { pt: 'Educação', en: 'Learning', what: 'education' },
  logistica: { pt: 'Logística', en: 'Logistics', what: 'logistics and delivery' },
  industria: { pt: 'Indústria', en: 'Industries', what: 'manufacturing' },
  'midia-criadores': { pt: 'Mídia', en: 'Media', what: 'media and creators' },
  'software-saas': { pt: 'Software', en: 'Software', what: 'B2B software as a service' },
  governo: { pt: 'Serviços Públicos', en: 'Public Services', what: 'government services' },
  'servicos-profissionais': { pt: 'Consultoria', en: 'Consulting', what: 'professional services' },
} as const;
export type Segment = keyof typeof SEGMENTS;

/** Invented roots, not taken from any brand; the name is the root plus the segment word. */
const ROOTS = ['Aurivo', 'Belmara', 'Coravi', 'Dunelo', 'Estravo', 'Fenlio', 'Gravessa', 'Hestari', 'Ivarel', 'Jorvane', 'Kalimer', 'Lunavo'];

const SIZE_TEXT: Record<string, string> = {
  freelance: 'a single professional with clients',
  startup: 'a startup still finding its market, small teams and few processes',
  pequena: 'a small company, one or two product teams',
  media: 'a mid-size company, several teams with shared platforms',
  grande: 'a large company, many teams, formal processes and compliance',
};

/** Same inputs, same company: the person can repeat the interview. */
export function fictitiousCompany(seed: string, segment: Segment, locale: 'pt-BR' | 'en'): string {
  const n = createHash('sha256').update(seed).digest()[0] % ROOTS.length;
  const s = SEGMENTS[segment];
  return `${ROOTS[n]} ${locale === 'pt-BR' ? s.pt : s.en}`;
}

const RULES_COMMON = [
  'Stay in the part until the user says to stop or the script ends; one turn at a time, and wait for the user.',
  'Do not give the answers the user should give; ask, push back and follow up as the persona would.',
  'Use only fictitious people and companies; do not name real companies or people.',
  'At the end, step out of the part and give feedback only against the criteria below, citing the kit links.',
];

const byName = <T extends { id: string; name: string }>(list: T[], text: string): T | undefined => {
  const q = normalize(text).replace(/_/g, ' ');
  return list.find((x) => x.id === text) ?? list.find((x) => normalize(x.name) === q) ?? list.find((x) => normalize(`${x.id} ${x.name}`).includes(q));
};

const linkTo = (l: Lookup, manifest: Manifest, id: string, guide: Guide): string => {
  const item = l.byId.get(id);
  if (item) return `[${item.name}](${siteUrl(manifest, item.url)})`;
  const tech = guide.techniques.find((t) => t.id === id);
  return tech ? tech.name : id;
};

export type Play = { text: string; mode: string; subject: string };

export function playRite(guide: Guide, l: Lookup, riteText: string, userRole?: string): Play | string {
  const rite = byName(guide.rites, riteText);
  if (!rite) return `The kit has no rite "${riteText}". Rites: ${guide.rites.map((r) => `${r.id} (${r.name})`).join(', ')}.`;
  const role = (id?: string) => guide.roles.find((r) => r.id === id)?.name ?? id ?? '';
  const present = [rite.facilitator, ...rite.support, ...rite.consulted].filter((x): x is string => !!x);
  const others = present.filter((p) => p !== userRole);
  const m = l.manifest;
  return {
    mode: 'rite',
    subject: rite.id,
    text: [
      `# Rite: ${rite.name} (${rite.level}, ${rite.cadence}, ${rite.duration})`,
      `Goal: ${rite.goal}`,
      '',
      '## Persona',
      `You play ${others.map(role).join(', ') || 'the other participants'}; the user plays ${userRole ? role(userRole) : 'their own role (ask which one first)'}.`,
      `Facilitator: ${role(rite.facilitator)}. Informed afterwards: ${rite.informed.map(role).join(', ') || 'nobody'}.`,
      ...(rite.example ? [`Scenario to start from (adapt it to the user's work): ${rite.example}`] : []),
      '',
      '## Script',
      `1. Check the premises: ${rite.premises.join('; ')}.`,
      ...rite.questions.map((q, i) => `${i + 2}. Bring this question into the meeting through the persona: ${q}`),
      `${rite.questions.length + 2}. Close with the outputs: ${rite.outputs.map((o) => linkTo(l, m, o, guide)).join(', ') || 'the decisions taken'}.`,
      '',
      '## Rules for you',
      ...RULES_COMMON.map((r) => `- ${r}`),
      `- Slip in, once, one of the traps of this rite and see if the user notices: ${rite.avoid.join(' | ')}.`,
      '',
      '## Feedback criteria',
      ...rite.expected.map((e) => `- ${e}`),
      ...(rite.techniques.length ? [`- Techniques: ${rite.techniques.map((t) => linkTo(l, m, t, guide)).join(', ')}`] : []),
    ].join('\n'),
  };
}

/** Words that say nothing about a topic, in pt-BR and en. */
const STOP = new Set([
  'para',
  'pela',
  'pelo',
  'como',
  'mais',
  'quem',
  'qual',
  'quais',
  'cada',
  'sobre',
  'entre',
  'isso',
  'esse',
  'essa',
  'quero',
  'with',
  'that',
  'from',
  'this',
  'what',
  'about',
  'when',
  'have',
]);

export type Career = { position?: string; level?: string };

/** The ladder of the kit for the user's position and level, for a manager or mentor conversation. */
function ladder(guide: Guide, career: Career): string[] {
  const p = guide.positions.find((x) => x.id === career.position);
  const lv = p?.levels.find((x) => x.level === career.level);
  if (!p || !lv) return [];
  // Without `next` in the kit, the following level of the same ladder.
  const following = p.levels[p.levels.indexOf(lv) + 1];
  const steps = lv.next.length ? lv.next : following ? [{ position: p.id, level: following.level }] : [];
  const next = steps.map((n) => {
    const np = guide.positions.find((x) => x.id === n.position);
    const nl = np?.levels.find((x) => x.level === n.level);
    return nl ? `${np?.name}, ${nl.level}: ${nl.description.replace(/\.$/, '')}` : `${n.position}, ${n.level}`;
  });
  return [
    `The user is ${p.name}, ${lv.level} in the kit: ${lv.description}`,
    ...(next.length ? [`Next step in the kit: ${next.join(' | ')}. Ask for evidence of that scope, not of effort.`] : []),
  ];
}

export function playConversation(
  guide: Guide,
  l: Lookup,
  flows: Record<string, Record<string, unknown>>,
  roleId: string,
  topic: string,
  demand?: string,
  career: Career = {},
): Play | string {
  const role = guide.roles.find((r) => r.id === roleId);
  if (!role) return `The kit has no role "${roleId}". Roles: ${guide.roles.map((r) => r.id).join(', ')}.`;
  // What this role asks: the key questions of the steps it is responsible or accountable for, in the chosen demand or in all.
  const asks: string[] = [];
  for (const f of Object.values(flows) as FlowLike[]) {
    if (demand && f.id !== demand) continue;
    for (const n of f.nos ?? [])
      if ((['R', 'A'] as const).some((k) => n.raci?.[k]?.includes(roleId)))
        for (const [qid, q] of Object.entries(f.perguntas ?? {})) if (qid.startsWith(`pq_${n.id}_`) && q.texto && !asks.includes(q.texto)) asks.push(q.texto);
  }
  // Questions on the topic first; without a demand, only questions that share a word with the topic (a manager asked about a
  // promotion got the questions of creating a business unit, found testing with the real content).
  const stem = (w: string) => w.slice(0, 5);
  const topicWords = new Set(
    normalize(topic)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 4 && !STOP.has(w))
      .map(stem),
  );
  const overlap = (q: string) =>
    normalize(q)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 4 && !STOP.has(w) && topicWords.has(stem(w))).length;
  const ranked = asks.map((q) => ({ q, n: overlap(q) })).sort((a, b) => b.n - a.n);
  const picked = (demand ? ranked : ranked.filter((x) => x.n > 0)).slice(0, 8).map((x) => x.q);
  return {
    mode: 'conversation',
    subject: role.id,
    text: [
      `# Conversation with ${role.name} about: ${topic}`,
      '',
      '## Persona',
      `You are the ${role.name}. ${role.description}`,
      'What you answer for and push on:',
      ...role.responsibilities.map((r) => `- ${r}`),
      ...(['gerente_de_engenharia', 'mentor'].includes(role.id) ? ladder(guide, career) : []),
      '',
      '## Script',
      '1. Open the conversation from your side, about the topic, as this role would.',
      ...(picked.length
        ? ['2. Over the conversation, ask what this role asks in the kit (pick the ones that fit the topic):', ...picked.map((q) => `   - ${q}`)]
        : ['2. Ask what this role needs to decide or to do its part, from the responsibilities above.']),
      '3. Push back once on a weak answer, as the role would under pressure of time or scope.',
      '4. Close with what was agreed, who owns it and by when.',
      '',
      '## Rules for you',
      ...RULES_COMMON.map((r) => `- ${r}`),
      '',
      '## Feedback criteria',
      '- Did the user answer what this role needs to decide, with evidence and not opinion?',
      '- Did the user make the trade-offs explicit (scope, time, risk) and agree on owner and date?',
      ...(picked.length ? ['- Did the user anticipate the questions above?'] : []),
      `- Role in the kit: ${linkTo(l, l.manifest, role.id, guide)}`,
    ].join('\n'),
  };
}

export function playInterview(
  guide: Guide,
  l: Lookup,
  locale: 'pt-BR' | 'en',
  position: string,
  level: string | undefined,
  stage: string | undefined,
  segment: Segment,
  size: string,
): Play | string {
  const p = guide.positions.find((x) => x.id === position) ?? byName(guide.positions, position);
  if (!p) return `The kit has no position "${position}". Use search with type cargo to find one.`;
  const lv = p.levels.find((x) => x.level === level) ?? (level ? undefined : p.levels[Math.floor(p.levels.length / 2)]);
  if (!lv) return `${p.name} has no level "${level}"; levels: ${p.levels.map((x) => x.level).join(', ')}.`;
  const stages = p.selection.map((id) => guide.selectionStages.find((s) => s.id === id)).filter((s): s is Guide['selectionStages'][number] => !!s);
  if (!stages.length) return `The kit has no selection stages for ${p.name}.`;
  const st = stage ? stages.find((s) => s.id === stage) : stages[0];
  if (!st) return `${p.name} is not selected with "${stage}" in the kit; stages: ${stages.map((s) => s.id).join(', ')}.`;
  // Without examples in the kit, what the stage assesses becomes the themes of the questions.
  const prompts = st.examples.length ? st.examples.map((e) => `Use or adapt to the company: ${e}`) : st.assesses.map((a) => `Ask a question about: ${a}`);
  const company = fictitiousCompany(`${p.id}/${segment}/${size}`, segment, locale);
  return {
    mode: 'interview',
    subject: `${p.id}/${lv.level}/${st.id}`,
    text: [
      `# Interview: ${p.name}, ${lv.level}, stage ${st.name} (${st.duration})`,
      '',
      '## Persona',
      `You interview for ${company}, a fictitious company in ${SEGMENTS[segment].what}: ${SIZE_TEXT[size] ?? size}. If the name matches a real company, it is a coincidence; rename it.`,
      `The level expects: ${lv.description} (scope: ${lv.scope}; competence: ${lv.expected}).`,
      `Stage format: ${st.format}`,
      '',
      '## Script',
      '1. Introduce yourself and the company in two lines, and the format of this stage.',
      ...prompts.map((e, i) => `${i + 2}. ${e}`),
      `${prompts.length + 2}. Follow up on every answer until the level shows, or does not; leave time for the candidate's questions.`,
      '',
      '## Rules for you',
      ...RULES_COMMON.map((r) => `- ${r}`),
      `- Watch for the usual pitfalls: ${st.pitfalls.join(' | ')}.`,
      `- Other stages for this position: ${stages
        .filter((s) => s.id !== st.id)
        .map((s) => s.id)
        .join(', ')}; offer one at the end.`,
      '',
      '## Feedback criteria (what this stage assesses)',
      ...st.assesses.map((a) => `- ${a}`),
      '',
      'How to prepare next time:',
      ...st.prepare.map((a) => `- ${a}`),
      `Position in the kit: ${linkTo(l, l.manifest, p.id, guide)}`,
    ].join('\n'),
  };
}

// SPDX-License-Identifier: MIT
// Questions of an assessment, by level, built from the material of the kit. Each question carries what the kit expects in
// the answer, so the model of the client judges against the kit and not against its own opinion.
import type { Locale } from '../format.js';
import type { Material } from './material.js';

export const LEVELS = ['fundamental', 'intermediario', 'avancado'] as const;
export type Level = (typeof LEVELS)[number];
/** `anyOf`: the expected points are a list to pick from (use cases, alternatives); one of them is a correct answer. */
export type Question = { id: string; level: Level; prompt: string; expected: string[]; source: string; anyOf?: boolean };

/** At most this many questions per level, so a full assessment stays near six questions. */
export const PER_LEVEL = 2;
const MAX_EXPECTED = 700;

export const T = {
  'pt-BR': {
    what: (n: string) => `O que é ${n} e que problema resolve?`,
    example: (n: string) => `Dê um exemplo concreto de uso de ${n} num projeto.`,
    cases: (n: string) => `Em que tipo de projeto ou cenário ${n} costuma ser usado? Cite ao menos um e diga o papel de ${n} nele.`,
    use: (n: string) => `Em que situações você escolheria ${n}?`,
    avoid: (n: string) => `Em que situações você evitaria ${n}?`,
    alternatives: (n: string) => `Que alternativas a ${n} você conhece? Cite ao menos uma.`,
    apply: (n: string) => `Como você aplica ${n} no dia a dia, passo a passo?`,
    useCase: (n: string, c: string) => `Num cenário de "${c}", que papel ${n} cumpre?`,
    section: (n: string, h: string) => `Explique "${h}" em ${n}.`,
    supports: (n: string) => `Que técnicas, padrões ou algoritmos ${n} apoia ou exige, e por quê?`,
    item: (n: string, d: string) => `Sobre ${n}${d ? ` (${d})` : ''}: explique e dê um exemplo de como você aplica.`,
    header: (i: number, total: number, level: string, id: string) => `Pergunta ${i} de até ${total} (nível ${level}, id ${id}):`,
  },
  en: {
    what: (n: string) => `What is ${n} and what problem does it solve?`,
    example: (n: string) => `Give a concrete example of using ${n} in a project.`,
    cases: (n: string) => `In which kind of project or scenario is ${n} usually used? Name at least one and the role ${n} plays in it.`,
    use: (n: string) => `In which situations would you choose ${n}?`,
    avoid: (n: string) => `In which situations would you avoid ${n}?`,
    alternatives: (n: string) => `Which alternatives to ${n} do you know? Name at least one.`,
    apply: (n: string) => `How do you apply ${n} day to day, step by step?`,
    useCase: (n: string, c: string) => `In a "${c}" scenario, what role does ${n} play?`,
    section: (n: string, h: string) => `Explain "${h}" in ${n}.`,
    supports: (n: string) => `Which techniques, patterns or algorithms does ${n} support or require, and why?`,
    item: (n: string, d: string) => `About ${n}${d ? ` (${d})` : ''}: explain it and give an example of how you apply it.`,
    header: (i: number, total: number, level: string, id: string) => `Question ${i} of up to ${total} (level ${level}, id ${id}):`,
  },
} as const;

const cut = (s: string) => (s.length > MAX_EXPECTED ? `${s.slice(0, MAX_EXPECTED)}…` : s);
const points = (list: string[]) => list.filter(Boolean).map(cut).slice(0, 8);

/** Sections that go deeper than a definition: trade-offs, pseudocode, how to apply, countermeasures, warning signs. */
const DEEP =
  /trade-off|pseudoc|como aplicar|how to apply|contramedida|countermeasure|sinais de alerta|warning|defesa|defense|ataque|attack|ciclo|cycle|opera[cç]/i;

/** Question bank of a subject, by level, in the order they are asked. Levels without material stay empty. */
export function questionBank(m: Material, locale: Locale): Record<Level, Question[]> {
  const t = T[locale];
  const bank: Record<Level, Question[]> = { fundamental: [], intermediario: [], avancado: [] };
  const add = (level: Level, key: string, prompt: string, expected: string[], anyOf = false) => {
    const e = points(expected);
    const id = `${level}.${key}`;
    if (LEVELS.some((l) => bank[l].some((q) => q.id === id))) return;
    if (e.length && bank[level].length < PER_LEVEL) bank[level].push({ id, level, prompt, expected: e, source: m.url, ...(anyOf ? { anyOf } : {}) });
  };

  if (m.kind === 'competency') {
    // A competency area is a list of skills: each item is a question, spread over the levels in the order of the area.
    m.items.forEach((item, i) => {
      const level = LEVELS[Math.min(LEVELS.length - 1, Math.floor((i * LEVELS.length) / Math.max(1, m.items.length)))] as Level;
      add(level, `item${i}`, t.item(item.name, item.detail), [item.detail || item.name, m.description]);
    });
    return bank;
  }

  add('fundamental', 'what', t.what(m.name), [m.description]);
  // Each question asks only what the material answers (found testing in Claude Code, 2026-12-08: a tool asked "give an
  // example" and "when would you avoid it, and what instead" against a use-case title and a bare list of alternatives).
  const cases = m.useCases.map((c) => `${c.name}: ${c.description}`);
  if (m.example) add('fundamental', 'example', t.example(m.name), [m.example]);
  else add('fundamental', 'cases', t.cases(m.name), cases, true);
  add('intermediario', 'use', t.use(m.name), m.whenToUse);
  add('intermediario', 'avoid', t.avoid(m.name), m.whenToAvoid);
  add('intermediario', 'alternatives', t.alternatives(m.name), m.alternatives, true);
  add('avancado', 'apply', t.apply(m.name), m.howToApply);
  for (const s of m.sections.filter((x) => DEEP.test(x.heading)))
    add('avancado', `section.${s.heading.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`, t.section(m.name, s.heading), [s.text]);
  for (const c of m.useCases) add('avancado', `case.${c.id}`, t.useCase(m.name, c.name), [c.description, `${c.name}: ${c.url}`]);
  add(
    'avancado',
    'supports',
    t.supports(m.name),
    m.supports.map((s) => `${s.name} (${s.type}): ${s.description}`),
  );
  // Any remaining section of the note is better than an empty advanced level.
  for (const s of m.sections) add('avancado', `section.${s.heading.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`, t.section(m.name, s.heading), [s.text]);
  return bank;
}

export const SCORE = { correct: 1, partial: 0.5, wrong: 0 } as const;
export type Verdict = keyof typeof SCORE;
/** A level is reached with three quarters of its points. */
export const PASS = 0.75;

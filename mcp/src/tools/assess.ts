// SPDX-License-Identifier: MIT
// Tool `assess` (spec servidor-mcp, task 12): competency checklist by profile and an interactive assessment of a tool,
// concept, technique or competency, one question at a time. The model of the client asks, listens and judges against what
// the kit expects; the server only keeps the flow and the verdicts, on this machine.
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { progress, rank } from '../assess/engine.js';
import { material } from '../assess/material.js';
import { LEVELS, type Level, PASS, type Question, T, questionBank } from '../assess/questions.js';
import type { AssessmentStore, Session } from '../assess/store.js';
import type { Content } from '../content.js';
import { LOCALES, type Locale } from '../format.js';
import { lookup, search } from '../index-search.js';
import type { ProfileStore } from '../profile.js';
import type { StarHint } from '../star-hint.js';
import { failure, success } from './result.js';

export const ASSESS_DESCRIPTION =
  "Measure the user's proficiency with the Software Engineer Kit as reference. action checklist lists the competencies " +
  'expected for the profile (position and level) with a subject to assess each one. action start opens an assessment of a ' +
  'subject (tool, pattern, technique, algorithm or competency id from search) and returns the first question with what the ' +
  'kit expects. Ask the user that question, wait for the answer, judge it only against the expected points, then call ' +
  'action answer with the verdict to get the next question. action result shows the level reached and the gaps; if the ' +
  'user wants to stop before the end, call result: it closes the assessment with what was answered. Nothing ' +
  "leaves the machine and the user's answers are not stored.";

const RULES =
  'How to run it: ask the user the question in their language and wait for the answer. Do not show the expected points ' +
  'before the user answers. Judge the answer only against them: correct (covers the main points), partial (some) or wrong ' +
  '(none, or contradicts the kit). Then call assess with action answer, the session, the question id and the verdict.';

function questionText(q: Question, number: number, total: number, locale: Locale): string {
  return [
    T[locale].header(number, total, q.level, q.id),
    q.prompt,
    '',
    'Expected by the kit (for you to judge; do not show before the answer):',
    ...q.expected.map((e) => `- ${e}`),
    `Source: ${q.source}`,
  ].join('\n');
}

export function registerAssess(server: McpServer, content: Content, profiles: ProfileStore, store: AssessmentStore, star: StarHint, now: () => Date): void {
  server.registerTool(
    'assess',
    {
      title: 'Assess proficiency',
      description: ASSESS_DESCRIPTION,
      inputSchema: {
        action: z.enum(['checklist', 'start', 'answer', 'result']).describe('checklist, start, answer or result.'),
        subject: z
          .string()
          .regex(/^[a-z0-9_]{1,80}$/)
          .optional()
          .describe('Id of what to assess (start), e.g. kubernetes, cqrs, tec_runbook, competencia_fundamentos.'),
        session: z.string().uuid().optional().describe('Session id returned by start (answer, result).'),
        question: z.string().max(120).optional().describe('Id of the question being answered (answer).'),
        verdict: z.enum(['correct', 'partial', 'wrong']).optional().describe("Your judgement of the user's answer against the expected points (answer)."),
        locale: z.enum(LOCALES).default('en').describe('Language of the questions: pt-BR or en.'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        if (args.action === 'checklist') return star.after(await checklist(content, profiles, store, args.locale), false);
        if (args.action === 'start') {
          if (!args.subject)
            return success('start needs a subject: an id from search (tool, pattern, technique, algorithm or competency).', { started: false });
          const m = await material(content, args.locale, args.subject);
          if (!m)
            return success(`The kit has no material to assess ${args.subject}. Use search to find a tool, pattern, technique or competency id.`, {
              started: false,
            });
          const bank = questionBank(m, args.locale);
          if (!LEVELS.some((l) => bank[l].length)) return success(`The kit has too little about ${m.name} to build questions.`, { started: false });
          const session: Omit<Session, 'startedAt'> = { subject: m.id, name: m.name, url: m.url, locale: args.locale, bank, asked: [] };
          const id = store.open(session, now());
          const p = progress({ ...session, startedAt: '' });
          if (p.done) return success('Nothing to ask.', { started: false });
          const skipped = LEVELS.filter((l) => !bank[l].length);
          const text = [
            `Assessment of ${m.name} (session ${id}). It measures what the kit documents about the subject; it is not a certification.`,
            ...(skipped.length ? [`The kit has no material for level ${skipped.join(' and ')}; it is skipped.`] : []),
            RULES,
            '',
            questionText(p.question, p.number, p.total, args.locale),
          ].join('\n');
          return success(text, { session: id, question: p.question });
        }
        if (!args.session) return success(`${args.action} needs the session id returned by start.`, {});
        const session = store.get(args.session);
        if (!session) return success('This session does not exist or is already finished. Use result without session to see the history, or start again.', {});
        if (args.action === 'answer') {
          const p = progress(session);
          if (p.done) return await finish(args.session, session);
          if (args.question !== p.question.id || !args.verdict)
            return success(`Answer the current question first: give question ${p.question.id} and a verdict (correct, partial or wrong).`, {
              question: p.question,
            });
          session.asked.push({ id: p.question.id, level: p.question.level, verdict: args.verdict });
          store.save(args.session, session);
          const review =
            args.verdict === 'correct'
              ? []
              : [
                  'Review with the user before moving on, from what the kit says:',
                  ...p.question.expected.map((e) => `- ${e}`),
                  `Read more: ${p.question.source}`,
                  '',
                ];
          const next = progress(session);
          if (next.done) return await finish(args.session, session, review);
          return success([...review, questionText(next.question, next.number, next.total, session.locale)].join('\n'), {
            session: args.session,
            question: next.question,
          });
        }
        return await finish(args.session, session, [], true);
      } catch (error) {
        return failure(error);
      }
    },
  );

  /** `stop` ends an open assessment with what was answered (action result before the last question). */
  async function finish(id: string, session: Session, before: string[] = [], stop = false) {
    const p = progress(session, stop);
    if (!p.done) return success(`The assessment of ${session.name} is still open: answer question ${p.question.id} first.`, { question: p.question });
    const profile = profiles.read();
    const lines = [...before];
    if (p.stopped) {
      lines.push(`Stopped before the end: ${p.stopped.answered} of up to ${p.stopped.total} questions answered. Only complete levels count as reached.`);
      if (p.stopped.level !== undefined && p.stopped.score !== undefined)
        lines.push(`Level ${p.stopped.level} was left incomplete, at ${Math.round(p.stopped.score * 100)}% of the answered questions.`);
    }
    lines.push(`Result for ${session.name}: level reached ${p.reached}.`);
    for (const [level, score] of Object.entries(p.scores)) lines.push(`- ${level}: ${Math.round((score ?? 0) * 100)}%`);
    if (p.skipped.length) lines.push(`(No material in the kit for level ${p.skipped.join(' and ')}.)`);
    if (p.gaps.length) {
      lines.push('', 'Gaps to study:');
      for (const g of p.gaps) lines.push(`- ${g.prompt} → ${g.source}`);
    }
    const expected = expectedLevel(profile.position, profile.level, await content.guide(session.locale));
    if (expected) lines.push('', `The profile (${profile.position}, ${profile.level}) expects ${expected}: ${comparison(session, p, expected)}.`);
    lines.push('', 'Only the verdicts were kept, on this machine (assessments.json).');
    store.finish(id, {
      subject: session.subject,
      name: session.name,
      date: now().toISOString().slice(0, 10),
      reached: p.reached,
      gaps: p.gaps.map((g) => g.id),
      ...(p.stopped ? { partial: true } : {}),
    });
    return star.after(
      success(lines.join('\n'), {
        reached: p.reached,
        scores: p.scores,
        ...(p.stopped ? { stopped: p.stopped } : {}),
        gaps: p.gaps.map((g) => ({ id: g.id, prompt: g.prompt, source: g.source })),
        expected,
      }),
      true,
    );
  }

  async function checklist(c: Content, p: ProfileStore, s: AssessmentStore, locale: Locale) {
    const guide = await c.guide(locale);
    const l = lookup(await c.manifest(locale));
    const profile = p.read();
    const position = guide.positions.find((x) => x.id === profile.position);
    const level = position?.levels.find((x) => x.level === profile.level);
    const assessed = new Map(s.history().map((h) => [h.subject, h.reached]));
    const assessable = (id: string) => guide.techniques.some((t) => t.id === id) || l.manifest.files.some((f) => f.id === id);
    // Only a note whose whole name is the item name or one skill of the detail ("Circuit breaker"). Looser matches suggested
    // unrelated notes ("REST" found a restaurant use case, "HTTP e APIs" found semantic caching); no suggestion is better.
    const subjectFor = (name: string, detail: string): string | undefined => {
      for (const words of [name, ...detail.split(/[,/;]| e | and /)].map((w) => w.trim()).filter((w) => w.length > 2)) {
        const found = search(l, words, undefined, 3, 100).find((i) => assessable(i.id));
        if (found) return found.id;
      }
      return undefined;
    };
    const lines: string[] = [];
    if (position && level)
      lines.push(`Profile: ${position.name}, ${level.level} (${level.scope}). Expected competence: ${level.expected}. ${level.description}`);
    else lines.push('No position and level in the profile: the checklist is general. Set them with the profile tool to compare.');
    lines.push(
      '',
      'Competencies of the kit. Assess an item with action start and its suggested subject; for an item without one, use search to find a note with the user, or assess the whole area.',
    );
    for (const area of guide.competencies) {
      lines.push(`## ${area.name} (assess the whole area: subject ${area.id})`);
      for (const item of area.items) {
        const subject = subjectFor(item.name, item.detail);
        const last = subject ? assessed.get(subject) : undefined;
        lines.push(`- ${item.name}: ${item.detail}${subject ? ` (suggested subject: ${subject}${last ? `, last result: ${last}` : ''})` : ''}`);
      }
    }
    if (guide.selfAssessment.length) {
      lines.push('', 'Self-assessment (ask the user to mark each statement as true or not yet):');
      for (const a of guide.selfAssessment) lines.push(`## ${a.area}`, ...a.items.map((i) => `- [ ] ${i}`));
    }
    const essentials = guide.checklist.filter((x) => x.level === 'essencial');
    if (essentials.length) lines.push('', 'Essential practices of the project checklist:', ...essentials.map((x) => `- [ ] ${x.title}: ${x.check}`));
    if (assessed.size)
      lines.push(
        '',
        'Assessed before:',
        ...s
          .history()
          .slice(-10)
          .map((h) => `- ${h.name} (${h.date}): ${h.reached}`),
      );
    return success(lines.join('\n'), { expected: level?.expected, history: s.history().slice(-10) });
  }
}

/**
 * Reading of the result against the expected level. A level never asked is not a failure: stopping before it says
 * "not assessed yet", and a level without material in the kit says so (reported in a test in Claude Code, 2026-12-08).
 */
function comparison(session: Session, p: Extract<ReturnType<typeof progress>, { done: true }>, expected: string): string {
  if (rank(p.reached) >= rank(expected)) return 'reached';
  if (p.skipped.includes(expected as Level)) return 'not assessed, the kit has no material for that level';
  const askedAt = new Set(session.asked.map((a) => a.level));
  if (askedAt.has(expected as Level)) return 'not reached yet';
  if (p.stopped) return 'not assessed yet, the assessment stopped before that level';
  // Ended on its own at a lower level not reached: the expected level was never asked.
  const below = LEVELS.find((l) => (p.scores[l] ?? 1) < PASS);
  return `not reached yet; the assessment stopped at ${below ?? 'a lower level'}, so ${expected} was not asked`;
}

function expectedLevel(position: string | undefined, level: string | undefined, guide: Awaited<ReturnType<Content['guide']>> | undefined): string | undefined {
  if (!position || !level || !guide) return undefined;
  return guide.positions.find((p) => p.id === position)?.levels.find((l) => l.level === level)?.expected;
}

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
  "Measure the user's proficiency with the Software Engineering Kit as reference. action checklist lists the competencies " +
  'expected for the profile (position and level) with a subject to assess each one. action start opens an assessment of a ' +
  'subject (tool, pattern, technique, algorithm or competency id from search) and returns the first question with what the ' +
  'kit expects. Ask the user that question, wait for the answer, judge it only against the expected points, then call ' +
  'action answer with the verdict to get the next question. action result shows the level reached and the gaps; if the ' +
  'user wants to stop before the end, call result: it closes the assessment with what was answered. If start says the ' +
  'subject can be resumed, ask the user and call start again with mode resume or restart. When the user brings a correct ' +
  'point the expected ones do not have, pass it in beyond_kit: the kit can learn from it through suggest. Nothing ' +
  "leaves the machine and the user's answers are not stored.";

/** A result or an unfinished session can be resumed for this long, on the same kit version. */
const MAX_AGE_DAYS = 90;
const DAY = 24 * 60 * 60 * 1000;

/** Date on the clock of the machine, as the person sees it (toISOString gives the UTC day). */
function localDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const RULES =
  'How to run it: ask the user the question in their language and wait for the answer. Do not show the expected points ' +
  'before the user answers. Judge the answer only against them: correct (covers the main points), partial (some) or wrong ' +
  '(none, or contradicts the kit). Then call assess with action answer, the session, the question id and the verdict.';

function questionText(q: Question, number: number, total: number, locale: Locale): string {
  return [
    T[locale].header(number, total, q.level, q.id),
    q.prompt,
    '',
    q.anyOf
      ? 'Expected by the kit (any one of these, explained, is a correct answer; do not show before the answer):'
      : 'Expected by the kit (for you to judge; do not show before the answer):',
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
        beyond_kit: z
          .string()
          .min(10)
          .max(600)
          .optional()
          .describe(
            'answer: a correct point the user brought that the expected points do not have, summarized by you in one or two sentences. It does not change the verdict; it is not stored.',
          ),
        mode: z
          .enum(['auto', 'resume', 'restart'])
          .default('auto')
          .describe('start: auto offers to resume an unfinished or failed assessment of the subject; resume or restart once the user chose.'),
        locale: z.enum(LOCALES).default('en').describe('Language of the questions: pt-BR or en.'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    async (args) => {
      try {
        if (args.action === 'checklist') return star.after(await checklist(content, profiles, store, args.locale), false);
        if (args.action === 'start') return await start(args.subject, args.locale, args.mode);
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
          const beyond = args.beyond_kit ? contribute(session, args.beyond_kit, 'point', p.question.prompt) : [];
          const next = progress(session);
          if (next.done) return await finish(args.session, session, [...review, ...beyond]);
          return success([...review, ...beyond, questionText(next.question, next.number, next.total, session.locale)].join('\n'), {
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

  /**
   * Invitation to grow the kit from an assessment: a correct point beyond the expected ones, or a level the kit does not
   * cover. The person decides and sends the issue; nothing is stored here (decided by the owner on 2026-12-08).
   */
  function contribute(session: Session, what: string, kind: 'point' | 'level', question = ''): string[] {
    const subject = `target "${session.subject}"`;
    return kind === 'point'
      ? [
          `The user brought a correct point the kit does not have (question: ${question}): ${what}`,
          `Ask the user whether to propose it to the kit. If yes, call suggest with kind improvement, ${subject}, a short title, the point as description (show it to the user first) and a source if there is one. The user sends the issue; the verdict is unchanged.`,
          '',
        ]
      : [
          `The kit does not cover ${session.name} at level ${what} yet. If the user knows the subject at that level, offer to propose content with suggest (kind improvement, ${subject}, with sources); the user sends the issue.`,
        ];
  }

  /** Why an earlier attempt cannot be resumed, or undefined when it can. */
  const staleReason = (date: string, version: string | undefined, current: string) =>
    version !== current
      ? `it is from kit ${version ?? 'unknown'} and the kit is now ${current}`
      : now().getTime() - Date.parse(date) > MAX_AGE_DAYS * DAY
        ? `it is older than ${MAX_AGE_DAYS} days`
        : undefined;

  /**
   * Opens an assessment. In mode auto, an unfinished session or a result below the top of the same subject, from the same
   * kit version and at most 90 days old, is offered for resume instead: the person chooses, the model calls again.
   */
  async function start(subject: string | undefined, locale: Locale, mode: 'auto' | 'resume' | 'restart') {
    if (!subject) return success('start needs a subject: an id from search (tool, pattern, technique, algorithm or competency).', { started: false });
    const m = await material(content, locale, subject);
    if (!m) return success(`The kit has no material to assess ${subject}. Use search to find a tool, pattern, technique or competency id.`, { started: false });
    const bank = questionBank(m, locale);
    if (!LEVELS.some((l) => bank[l].length)) return success(`The kit has too little about ${m.name} to build questions.`, { started: false });
    const version = await content.version();
    const base: Omit<Session, 'startedAt'> = { subject: m.id, name: m.name, url: m.url, locale, bank, asked: [], version };

    let found: { date: string; intro: string; asked: Session['asked']; session?: string; silent?: boolean } | undefined;
    let stale: string | undefined;
    if (mode !== 'restart') {
      const open = store.openFor(m.id);
      const last = store.lastFor(m.id);
      // An open session with no answer yet is simply continued, the same session, without asking the person.
      if (open && !open[1].asked.length && !staleReason(open[1].startedAt, open[1].version, version))
        found = { date: localDate(new Date(open[1].startedAt)), asked: [], session: open[0], intro: '', silent: true };
      else if (open?.[1].asked.length) {
        const [id, s] = open;
        const date = localDate(new Date(s.startedAt));
        const why = staleReason(s.startedAt, s.version, version);
        if (!why)
          found = {
            date,
            asked: s.asked,
            session: id,
            intro: `There is an assessment of ${m.name} in progress since ${date}, with ${s.asked.length} question(s) answered.`,
          };
        else stale = `The assessment of ${m.name} in progress since ${date} cannot be resumed: ${why}`;
      } else if (last?.verdicts?.length) {
        const kept = (last.partial ? last.verdicts : last.verdicts.filter((v) => rank(v.level) <= rank(last.reached))).filter((v) =>
          LEVELS.some((l) => bank[l].some((q) => q.id === v.id)),
        );
        if (!progress({ ...base, asked: kept, startedAt: '' }).done) {
          const why = staleReason(last.date, last.version, version);
          if (!why)
            found = {
              date: last.date,
              asked: kept,
              intro: `${m.name} was already assessed on ${last.date}: ${
                last.partial
                  ? `stopped before the end with ${last.verdicts.length} question(s) answered, level reached ${last.reached}`
                  : `level reached ${last.reached}; resuming redoes the assessment from the next level`
              }.`,
            };
          else stale = `The last result of ${m.name}, of ${last.date}, cannot be resumed: ${why}`;
        }
      }
    }

    if (found && !found.silent && mode === 'auto')
      return success([found.intro, 'Ask the user whether to resume from there or restart, then call start again with mode resume or restart.'].join('\n'), {
        started: false,
        resumable: { date: found.date, answered: found.asked.length },
      });

    let id: string;
    let session: Session;
    const notes: string[] = [];
    if (found?.session && (mode === 'resume' || found.silent)) {
      id = found.session;
      session = store.get(id) as Session;
      notes.push(
        found.silent
          ? `Assessment of ${m.name} (session ${id}), the one already open. It measures what the kit documents about the subject; it is not a certification.`
          : `Resuming the assessment of ${m.name} from ${found.date} (session ${id}).`,
      );
    } else {
      store.dropOpen(m.id);
      const asked = found && mode === 'resume' ? found.asked : [];
      id = store.open({ ...base, asked }, now());
      session = { ...base, asked, startedAt: '' };
      if (asked.length) notes.push(`Resuming the assessment of ${m.name} from ${found?.date} (session ${id}), keeping ${asked.length} verdict(s).`);
      else {
        if (stale) notes.push(`${stale}; starting over.`);
        else if (mode === 'resume') notes.push('Nothing to resume; starting over.');
        notes.push(`Assessment of ${m.name} (session ${id}). It measures what the kit documents about the subject; it is not a certification.`);
      }
    }
    const p = progress(session);
    if (p.done) return success('Nothing to ask.', { started: false });
    const skipped = LEVELS.filter((l) => !session.bank[l]?.length);
    const text = [
      ...notes,
      ...(skipped.length
        ? [`The kit has no material for level ${skipped.join(' and ')}; it is skipped.`, ...contribute(session, skipped.join(' and '), 'level')]
        : []),
      RULES,
      '',
      questionText(p.question, p.number, p.total, locale),
    ].join('\n');
    return success(text, { session: id, question: p.question });
  }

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
    if (p.skipped.length)
      lines.push(`(No material in the kit for level ${p.skipped.join(' and ')}.)`, ...contribute(session, p.skipped.join(' and '), 'level'));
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
      date: localDate(now()),
      reached: p.reached,
      gaps: p.gaps.map((g) => g.id),
      ...(p.stopped ? { partial: true } : {}),
      ...(session.version ? { version: session.version } : {}),
      verdicts: session.asked,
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

// SPDX-License-Identifier: MIT
// Adaptive flow of an assessment: levels in order, up to two questions each; a level is reached with 75% of its points and
// the assessment stops at the first level not reached. Levels the kit has no material for are skipped and reported. Stopped
// before the end (the person gives up), it reports what was answered: only complete levels count as reached.
import { LEVELS, type Level, PASS, type Question, SCORE } from './questions.js';
import type { Session } from './store.js';

export type Progress =
  | { done: false; question: Question; number: number; total: number }
  | {
      done: true;
      reached: Level | 'none';
      gaps: Question[];
      skipped: Level[];
      scores: Partial<Record<Level, number>>;
      /** Set when the assessment was stopped before the end: answered questions and the level left incomplete. */
      stopped?: { answered: number; total: number; level?: Level; score?: number };
    };

export function progress(s: Session, stop = false): Progress {
  const verdicts = new Map(s.asked.map((a) => [a.id, a.verdict]));
  const scores: Partial<Record<Level, number>> = {};
  // Every level without material, also those after the level where the assessment stops.
  const skipped = LEVELS.filter((l) => !s.bank[l]?.length);
  const gaps: Question[] = [];
  let reached: Level | 'none' = 'none';
  const total = LEVELS.reduce((n, l) => n + (s.bank[l]?.length ?? 0), 0);
  let number = 0;
  for (const level of LEVELS) {
    const questions = s.bank[level] ?? [];
    if (!questions.length) continue;
    for (const q of questions) {
      number++;
      const verdict = verdicts.get(q.id);
      if (!verdict) {
        if (!stop) return { done: false, question: q, number, total };
        const answered = questions.filter((x) => verdicts.get(x.id));
        const stopped = {
          answered: s.asked.length,
          total,
          ...(answered.length ? { level, score: answered.reduce((sum, x) => sum + SCORE[verdicts.get(x.id) ?? 'wrong'], 0) / answered.length } : {}),
        };
        return { done: true, reached, gaps, skipped, scores, stopped };
      }
      if (verdict !== 'correct') gaps.push(q);
    }
    const score = questions.reduce((sum, q) => sum + SCORE[verdicts.get(q.id) ?? 'wrong'], 0) / questions.length;
    scores[level] = score;
    if (score < PASS) return { done: true, reached, gaps, skipped, scores };
    reached = level;
  }
  return { done: true, reached, gaps, skipped, scores };
}

/** Position of a level for comparisons; `none` is below fundamental. */
export const rank = (level: Level | 'none' | string): number => LEVELS.indexOf(level as Level);

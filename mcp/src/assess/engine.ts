// SPDX-License-Identifier: MIT
// Adaptive flow of an assessment: levels in order, up to two questions each; a level is reached with 75% of its points and
// the assessment stops at the first level not reached. Levels the kit has no material for are skipped and reported.
import { LEVELS, type Level, PASS, type Question, SCORE } from './questions.js';
import type { Session } from './store.js';

export type Progress =
  | { done: false; question: Question; number: number; total: number }
  | { done: true; reached: Level | 'none'; gaps: Question[]; skipped: Level[]; scores: Partial<Record<Level, number>> };

export function progress(s: Session): Progress {
  const verdicts = new Map(s.asked.map((a) => [a.id, a.verdict]));
  const scores: Partial<Record<Level, number>> = {};
  const skipped: Level[] = [];
  const gaps: Question[] = [];
  let reached: Level | 'none' = 'none';
  const total = LEVELS.reduce((n, l) => n + (s.bank[l]?.length ?? 0), 0);
  let number = 0;
  for (const level of LEVELS) {
    const questions = s.bank[level] ?? [];
    if (!questions.length) {
      skipped.push(level);
      continue;
    }
    for (const q of questions) {
      number++;
      const verdict = verdicts.get(q.id);
      if (!verdict) return { done: false, question: q, number, total };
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

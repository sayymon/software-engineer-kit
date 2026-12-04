// SPDX-License-Identifier: MIT
import { ID_RE } from '../schema/common';

export type IdRecord = { id: string; file: string; tipo?: string };

/** Frozen ids (content/ids.lock.json): entity ids plus the step ids of each practical guide. */
export type IdLock = {
  entities: string[];
  guides: Record<string, string[]>;
  /** Renamed entities: old id to new id. The old id stays frozen, its page redirects to the new one (spec fluxos-e-casos-de-uso, D6). */
  redirecionamentos?: Record<string, string>;
};

export type IdProblem = {
  kind:
    | 'invalid'
    | 'duplicate'
    | 'redirect-target-missing'
    | 'redirect-chain'
    | 'locked-missing'
    | 'locked-step-missing'
    | 'locked-guide-missing'
    | 'unlocked'
    | 'unlocked-step';
  id: string;
  detail: string;
};

/** Ids must match the contract regex and be globally unique (the file name equals the id). */
export function checkIds(records: IdRecord[]): IdProblem[] {
  const problems: IdProblem[] = [];
  const seen = new Map<string, string>();
  for (const r of records) {
    if (!ID_RE.test(r.id)) problems.push({ kind: 'invalid', id: r.id, detail: `${r.file}: id does not match ${ID_RE}` });
    const first = seen.get(r.id);
    if (first !== undefined) problems.push({ kind: 'duplicate', id: r.id, detail: `${r.file} repeats the id of ${first}` });
    else seen.set(r.id, r.file);
  }
  return problems;
}

/**
 * A locked id must not disappear or change. Appending new ids is allowed.
 * `current.guides` maps each guide id to the ids of its steps (`passos[].id`).
 */
export function checkLock(lock: IdLock, current: { ids: Iterable<string>; guides: Record<string, string[]> }): IdProblem[] {
  const problems: IdProblem[] = [];
  const ids = new Set(current.ids);
  const redir = lock.redirecionamentos ?? {};
  for (const id of lock.entities) {
    if (ids.has(id)) continue;
    if (Object.hasOwn(redir, id)) continue;
    problems.push({ kind: 'locked-missing', id, detail: 'locked id is not present in content' });
  }
  for (const [de, para] of Object.entries(redir)) {
    if (!ids.has(para)) problems.push({ kind: 'redirect-target-missing', id: de, detail: `redirects to ${para}, which is not present in content` });
    if (Object.hasOwn(redir, para)) problems.push({ kind: 'redirect-chain', id: de, detail: `${para} is itself redirected: point to the final id` });
  }
  for (const [guide, steps] of Object.entries(lock.guides)) {
    const now = current.guides[guide];
    if (!now) {
      problems.push({ kind: 'locked-guide-missing', id: guide, detail: 'locked guide is not present in content' });
      continue;
    }
    const present = new Set(now);
    for (const step of steps) {
      if (!present.has(step)) problems.push({ kind: 'locked-step-missing', id: `${guide}/${step}`, detail: 'locked step id is not present' });
    }
  }
  return problems;
}

/**
 * Ids present in content but not frozen yet (spec arquitetura-e-organizacao, task 1.6): entity ids missing from
 * `lock.entities` and guide step ids missing from `lock.guides`. A new note must be locked in the same change that adds
 * it, so its id (and URL) is protected from the first release.
 */
export function unlockedIds(lock: IdLock, current: { ids: Iterable<string>; guides: Record<string, string[]> }): IdProblem[] {
  const problems: IdProblem[] = [];
  const locked = new Set(lock.entities);
  for (const id of current.ids) {
    if (!locked.has(id)) problems.push({ kind: 'unlocked', id, detail: 'id is not in content/ids.lock.json: run npm run ids:lock' });
  }
  for (const [guide, steps] of Object.entries(current.guides)) {
    const lockedSteps = new Set(lock.guides[guide] ?? []);
    for (const step of steps) {
      if (!lockedSteps.has(step))
        problems.push({ kind: 'unlocked-step', id: `${guide}/${step}`, detail: 'step id is not in content/ids.lock.json: run npm run ids:lock' });
    }
  }
  return problems;
}

/** Lock that adds the ids found in `current` to `lock` (never removes). */
export function appendToLock(lock: IdLock, current: { ids: Iterable<string>; guides: Record<string, string[]> }): IdLock {
  const entities = [...new Set([...lock.entities, ...current.ids])].sort();
  const guides: Record<string, string[]> = { ...lock.guides };
  for (const [guide, steps] of Object.entries(current.guides)) {
    guides[guide] = [...new Set([...(guides[guide] ?? []), ...steps])];
  }
  return lock.redirecionamentos ? { entities, guides, redirecionamentos: lock.redirecionamentos } : { entities, guides };
}

/** Seed from `schema/ids-frozen.json` (guide id to list of step ids). */
export function lockFromFrozen(frozen: Record<string, string[]>): IdLock {
  return { entities: Object.keys(frozen).sort(), guides: { ...frozen } };
}

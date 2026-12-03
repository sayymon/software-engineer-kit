// SPDX-License-Identifier: MIT
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LoadedEntity } from '@lib/content';
import { checkLock, type IdLock, unlockedIds } from '@lib/common/ids';
import { fail, na, ok, type Check } from '../types';

/** Ids the lock must cover: every loaded entity (kit notes and the entities derived from the guide) and the step ids of each practical guide. */
export function idsAtuais(entities: LoadedEntity[]): { ids: string[]; guides: Record<string, string[]> } {
  const guides: Record<string, string[]> = {};
  for (const e of entities) {
    if (e.tipo === 'guia-pratico') guides[e.id] = ((e.data.passos as Array<{ id: string }> | undefined) ?? []).map((p) => p.id);
  }
  return { ids: entities.map((e) => e.id), guides };
}

export const idsLock: Check = {
  name: 'ids-lock',
  description: 'every id is frozen in content/ids.lock.json and no frozen id disappears (npm run ids:lock appends new ids)',
  run(ctx) {
    const lockFile = join(ctx.contentRoot, 'ids.lock.json');
    if (!existsSync(lockFile)) return na('content/ids.lock.json does not exist yet');
    const lock = JSON.parse(readFileSync(lockFile, 'utf8')) as IdLock;
    const atuais = idsAtuais(ctx.source().entities);
    const frozenFile = join(ctx.root, 'schema/ids-frozen.json');
    const extra: string[] = [];
    if (existsSync(frozenFile)) {
      const frozen = JSON.parse(readFileSync(frozenFile, 'utf8')) as Record<string, string[]>;
      for (const [guide, steps] of Object.entries(frozen)) {
        const now = atuais.guides[guide];
        if (!now) {
          extra.push(`frozen guide ${guide} is not present`);
          continue;
        }
        for (const step of steps) if (!now.includes(step)) extra.push(`frozen step ${guide}/${step} is missing`);
      }
    }
    const problems = [...extra, ...[...checkLock(lock, atuais), ...unlockedIds(lock, atuais)].map((p) => `${p.kind} ${p.id}: ${p.detail}`)];
    return problems.length ? fail(problems) : ok(`${lock.entities.length} entity ids and ${Object.keys(lock.guides).length} guides locked`);
  },
};

// SPDX-License-Identifier: MIT
// Profile of who uses the server (spec servidor-mcp, design "Perfil"): optional, kept only in profile.json of the local cache,
// and checked against the guide of the release so every value is one the kit knows.
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { type Cache, writeAtomic } from './cache.js';
import type { Guide } from './format.js';
import { SekError } from './network.js';

const Value = z.string().regex(/^[a-z0-9_-]{1,60}$/);

/** Profile fields and the context variable of the kit each one maps to. */
export const CONTEXT_FIELDS = {
  size: 'porte',
  start: 'ponto_de_partida',
  jurisdiction: 'jurisdicao',
  team: 'estrutura_do_time',
  client: 'relacao_com_cliente',
} as const;
type ContextField = keyof typeof CONTEXT_FIELDS;

export const ProfileSchema = z
  .object({
    size: Value.optional(),
    start: Value.optional(),
    jurisdiction: Value.optional(),
    team: Value.optional(),
    client: Value.optional(),
    role: Value.optional(),
    position: Value.optional(),
    level: Value.optional(),
    actor: z.enum(['person', 'agent']).optional(),
  })
  .strict();
export type Profile = z.infer<typeof ProfileSchema>;

const FILE = 'profile.json';

export class ProfileStore {
  constructor(private readonly cache: Cache) {}

  read(): Profile {
    const file = join(this.cache.root, FILE);
    if (!existsSync(file)) return {};
    try {
      return ProfileSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      return {};
    }
  }

  save(profile: Profile): void {
    writeAtomic(join(this.cache.root, FILE), `${JSON.stringify(ProfileSchema.parse(profile), null, 1)}\n`);
  }

  /** Removes the profile and the local assessment history. */
  clear(): void {
    for (const name of [FILE, 'assessments.json']) rmSync(join(this.cache.root, name), { force: true });
  }
}

/** Accepted values of each field, from the guide of the release. */
export function acceptedValues(guide: Guide): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [field, variable] of Object.entries(CONTEXT_FIELDS)) out[field] = guide.context.find((c) => c.id === variable)?.values ?? [];
  out.role = guide.roles.map((r) => r.id);
  out.position = guide.positions.map((p) => p.id);
  out.actor = ['person', 'agent'];
  return out;
}

/** Throws a short message naming the accepted values when a field is not one the kit knows. */
export function checkProfile(profile: Profile, guide: Guide): void {
  const accepted = acceptedValues(guide);
  for (const field of [...(Object.keys(CONTEXT_FIELDS) as ContextField[]), 'role', 'position'] as const) {
    const value = profile[field];
    const list = accepted[field] ?? [];
    // A context variable without a closed list (jurisdiction is free text in the kit) accepts any well formed value.
    if (value !== undefined && list.length > 0 && !list.includes(value))
      throw new SekError(`${field} "${value}" is not known to the kit; accepted: ${list.join(', ')}`);
  }
  if (profile.level !== undefined) {
    if (!profile.position) throw new SekError('level needs a position');
    const levels = guide.positions.find((p) => p.id === profile.position)?.levels.map((l) => l.level) ?? [];
    if (!levels.includes(profile.level)) throw new SekError(`level "${profile.level}" is not a level of ${profile.position}; accepted: ${levels.join(', ')}`);
  }
}

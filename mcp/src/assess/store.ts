// SPDX-License-Identifier: MIT
// Assessment sessions and history, only in assessments.json of the local cache. The answers of the person are never kept:
// only the verdict the model gave to each question.
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { type Cache, writeAtomic } from '../cache.js';
import { LEVELS } from './questions.js';

const Level = z.enum(LEVELS);
const QuestionSchema = z
  .object({ id: z.string(), level: Level, prompt: z.string(), expected: z.array(z.string()), source: z.string(), anyOf: z.boolean().optional() })
  .strict();
const AskedSchema = z.object({ id: z.string(), level: Level, verdict: z.enum(['correct', 'partial', 'wrong']).optional() }).strict();
const SessionSchema = z
  .object({
    subject: z.string(),
    name: z.string(),
    url: z.string(),
    locale: z.enum(['pt-BR', 'en']),
    startedAt: z.string(),
    bank: z.record(Level, z.array(QuestionSchema)),
    asked: z.array(AskedSchema),
    /** Version of the kit the questions came from; a resume needs the same one. */
    version: z.string().optional(),
  })
  .strict();
const HistorySchema = z
  .object({
    subject: z.string(),
    name: z.string(),
    date: z.string(),
    reached: z.union([Level, z.literal('none')]),
    gaps: z.array(z.string()),
    /** Stopped by the person before the last question. */
    partial: z.boolean().optional(),
    /** For a resume: kit version and the verdict of each question asked (never the answer). */
    version: z.string().optional(),
    verdicts: z.array(AskedSchema).optional(),
  })
  .strict();
const FileSchema = z.object({ sessions: z.record(z.string(), SessionSchema), history: z.array(HistorySchema) }).strict();

export type Session = z.infer<typeof SessionSchema>;
export type HistoryEntry = z.infer<typeof HistorySchema>;
type StoreFile = z.infer<typeof FileSchema>;

const FILE = 'assessments.json';
const MAX_OPEN = 20;
const MAX_HISTORY = 100;

export class AssessmentStore {
  constructor(private readonly cache: Cache) {}

  private read(): StoreFile {
    const file = join(this.cache.root, FILE);
    if (!existsSync(file)) return { sessions: {}, history: [] };
    try {
      return FileSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      return { sessions: {}, history: [] };
    }
  }

  private write(data: StoreFile): void {
    writeAtomic(join(this.cache.root, FILE), `${JSON.stringify(FileSchema.parse(data))}\n`);
  }

  open(session: Omit<Session, 'startedAt'>, now: Date): string {
    const data = this.read();
    const ids = Object.keys(data.sessions);
    // Oldest open sessions go first when there are too many.
    for (const old of ids.slice(0, Math.max(0, ids.length - MAX_OPEN + 1))) delete data.sessions[old];
    const id = randomUUID();
    data.sessions[id] = { ...session, startedAt: now.toISOString() };
    this.write(data);
    return id;
  }

  get(id: string): Session | undefined {
    return this.read().sessions[id];
  }

  save(id: string, session: Session): void {
    const data = this.read();
    data.sessions[id] = session;
    this.write(data);
  }

  finish(id: string, entry: HistoryEntry): void {
    const data = this.read();
    delete data.sessions[id];
    data.history = [...data.history, entry].slice(-MAX_HISTORY);
    this.write(data);
  }

  history(): HistoryEntry[] {
    return this.read().history;
  }

  /** Most recent open session of a subject, if any. */
  openFor(subject: string): [string, Session] | undefined {
    return Object.entries(this.read().sessions)
      .filter(([, s]) => s.subject === subject)
      .sort(([, a], [, b]) => a.startedAt.localeCompare(b.startedAt))
      .at(-1);
  }

  /** Last result of a subject, if any. */
  lastFor(subject: string): HistoryEntry | undefined {
    return this.read()
      .history.filter((h) => h.subject === subject)
      .at(-1);
  }

  /** Drops the open sessions of a subject, when a new assessment of it starts. */
  dropOpen(subject: string): void {
    const data = this.read();
    for (const [id, s] of Object.entries(data.sessions)) if (s.subject === subject) delete data.sessions[id];
    this.write(data);
  }
}

// SPDX-License-Identifier: MIT
// Shared schema building blocks and the contract between the content loader and the contexts.
// A context exports a `Registro` with its entity types; only lib/kit joins them (ADR 0008).
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { id, isoDate } from './common';

export * from './common';

/** What a context gives so the loader can read one of its entity types. */
export type TipoRegistrado = { readonly schema: z.ZodType; readonly translatable: readonly string[] };

/** Entity types by `tipo`. Each context exports one; lib/kit merges them. */
export type Registro = Readonly<Record<string, TipoRegistrado>>;

export type ValidationIssue = { path: string; message: string };
export type ValidationResult<T> = { ok: true; data: T } | { ok: false; issues: ValidationIssue[] };

export function toIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
}

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Canonical hash of the translatable part of a pt-BR source entity. Stored in the overlay as `source_hash`. */
export function sourceHashOf(tipo: TipoRegistrado, source: Record<string, unknown>, body = ''): string {
  const subset: Record<string, unknown> = {};
  for (const key of [...tipo.translatable].sort()) {
    if (key === 'body') subset.body = body.trim();
    else if (key in source) subset[key] = source[key];
  }
  return createHash('sha256').update(canonicalJson(subset)).digest('hex');
}

/**
 * Overlay schema for a type: the id, the pt-BR source hash and only the translatable fields,
 * each optional. Structural fields (ids, relations, numbers) cannot appear in a locale overlay.
 */
export function overlaySchemaOf(nome: string, tipo: TipoRegistrado) {
  const shape = (tipo.schema as unknown as z.ZodObject).shape as Record<string, z.ZodType>;
  const picked: Record<string, z.ZodType> = {};
  for (const key of tipo.translatable) {
    if (key === 'body' || !(key in shape) || key === 'id') continue;
    picked[key] = unwrapOptional(shape[key]).optional();
  }
  return z.strictObject({
    id,
    tipo: z.literal(nome),
    source_hash: z.string().regex(/^[a-f0-9]{64}$/, 'source_hash must be a sha256 hex digest'),
    translated_at: isoDate.optional(),
    ...picked,
  });
}

function unwrapOptional(schema: z.ZodType): z.ZodType {
  let current: z.ZodType = schema;
  // Only optional and default wrappers are removed; arrays and objects keep their shape.
  for (;;) {
    const def = (current as unknown as { _zod: { def: { type: string; innerType?: z.ZodType } } })._zod.def;
    if ((def.type === 'optional' || def.type === 'default') && def.innerType) current = def.innerType;
    else return current;
  }
}

/** JSON Schema (draft 2020-12) for a type, for editors and non-TS consumers. */
export function jsonSchemaOf(nome: string, tipo: TipoRegistrado): Record<string, unknown> {
  const schema = z.toJSONSchema(tipo.schema, { io: 'input', unrepresentable: 'any' }) as Record<string, unknown>;
  return { title: nome, 'x-translatable': [...tipo.translatable], ...schema };
}

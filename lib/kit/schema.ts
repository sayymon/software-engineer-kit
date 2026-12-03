// SPDX-License-Identifier: MIT
// Registry of every entity type, joined from the contexts (ADR 0008). Only lib/kit knows all of them.
import { z } from 'zod';
import { TIPOS_CATALOG } from '../catalog';
import { jsonSchemaOf, overlaySchemaOf, sourceHashOf, toIssues, type ValidationIssue, type ValidationResult as Resultado } from '../common/schema';
import { TIPOS_FLOWS } from '../flows';
import { TIPOS_JOURNEYS } from '../journeys';

export * from '../catalog/schema';
export * from '../common/schema/common';
export * from '../flows/schema';
export * from '../journeys/schema';
export { canonicalJson, type Registro, type TipoRegistrado, type ValidationIssue } from '../common/schema';

/** Every entity type with its Zod schema and the front matter fields a locale overlay may translate. */
export const TYPES = { ...TIPOS_CATALOG, ...TIPOS_FLOWS, ...TIPOS_JOURNEYS } as const;

export type Tipo = keyof typeof TYPES;
export const TIPOS = Object.keys(TYPES) as Tipo[];

/** Source `tipo` values (CamelCase) to kit `tipo` values. Used by the migration. */
export const SOURCE_TIPO_MAP: Record<string, Tipo> = {
  Ferramenta: 'ferramenta',
  Categoria: 'categoria',
  CasoDeUso: 'caso-de-uso',
  Empresa: 'empresa',
  Modelo: 'modelo',
  Benchmark: 'benchmark',
  Funcionalidade: 'funcionalidade',
  Padrao: 'padrao',
  Algoritmo: 'algoritmo',
  EstruturaDeDados: 'estrutura-de-dados',
  Stack: 'stack',
  GuiaPratico: 'guia-pratico',
  Certificacao: 'certificacao',
};

/** Any entity of the kit: the union of the schemas of every context. */
export type Entity = { [K in Tipo]: z.infer<(typeof TYPES)[K]['schema']> }[Tipo];
type EsquemaDeEntidade = (typeof TYPES)[Tipo]['schema'];
/** Discriminated union on `tipo` (single source of truth for entity validation). */
export const Entity = z.discriminatedUnion('tipo', Object.values(TYPES).map((t) => t.schema) as unknown as [EsquemaDeEntidade, ...EsquemaDeEntidade[]]);

export type ValidationResult<T = Entity> = Resultado<T>;

export function validateEntity(input: unknown): ValidationResult {
  const parsed = Entity.safeParse(input);
  return parsed.success ? { ok: true, data: parsed.data as Entity } : { ok: false, issues: toIssues(parsed.error) };
}

/** Front matter fields of the type that a locale overlay may carry (`body` is the Markdown body). */
export function translatableFields(tipo: Tipo): readonly string[] {
  return TYPES[tipo].translatable;
}

/** Canonical hash of the translatable part of a pt-BR source entity. Stored in the overlay as `source_hash`. */
export function sourceHash(tipo: Tipo, source: Record<string, unknown>, body = ''): string {
  return sourceHashOf(TYPES[tipo], source, body);
}

/**
 * Overlay schema for a type: the id, the pt-BR source hash and only the translatable fields,
 * each optional. Structural fields (ids, relations, numbers) cannot appear in a locale overlay.
 */
export function overlaySchema(tipo: Tipo) {
  return overlaySchemaOf(tipo, TYPES[tipo]);
}

export function validateOverlay(tipo: Tipo, input: unknown): ValidationResult<Record<string, unknown>> {
  const parsed = overlaySchema(tipo).safeParse(input);
  return parsed.success ? { ok: true, data: parsed.data as Record<string, unknown> } : { ok: false, issues: toIssues(parsed.error) };
}

/** JSON Schema (draft 2020-12) for a type, for editors and non-TS consumers. */
export function jsonSchemaFor(tipo: Tipo): Record<string, unknown> {
  return jsonSchemaOf(tipo, TYPES[tipo]);
}

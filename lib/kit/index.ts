// SPDX-License-Identifier: MIT
// Composition root of lib (ADR 0008): joins the entity types of every context, gives the guide derivador
// to the content loader and exposes the API that pages, tools and tests use. No context imports this module.
import { derivadorDoGuia } from '../flows';
import { FsContentRepository as RepositorioGenerico, loadContent as carregar, SOURCE_LOCALE, type LoadResult, type Locale } from '../common/content';
import { TYPES } from './schema';

export * from '../catalog/precos/dados';
export * from '../common/content';
export * from '../common/content/site';
export * from './schema';

const DERIVADORES = [derivadorDoGuia] as const;

/** Loads every entity of a locale with all the entity types of the kit and the guide YAML. */
export function loadContent(contentRoot: string, locale: Locale = SOURCE_LOCALE): LoadResult {
  return carregar(contentRoot, locale, TYPES, DERIVADORES);
}

/** Filesystem content repository with all the entity types of the kit. */
export class FsContentRepository extends RepositorioGenerico {
  constructor(contentRoot: string) {
    super(contentRoot, TYPES, DERIVADORES);
  }
}

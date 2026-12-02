// SPDX-License-Identifier: MIT
// Leitura dos schemas JSON no build (Node). Fica fora de `index.ts` para o motor rodar também no cliente.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { JSONSchema } from './index';

/** Lê `schema/json/*.json` (nome do arquivo sem extensão -> schema). */
export function lerSchemasJson(dir: string): Record<string, JSONSchema> {
  const out: Record<string, JSONSchema> = {};
  for (const f of readdirSync(dir)
    .filter((n) => n.endsWith('.json'))
    .sort()) {
    out[f.slice(0, -'.json'.length)] = JSON.parse(readFileSync(join(dir, f), 'utf8')) as JSONSchema;
  }
  return out;
}

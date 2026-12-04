// SPDX-License-Identifier: MIT
// The generated JSON Schemas, in memory: schema/json/<tipo>.json from the entity types joined in lib/kit, the
// Modelo_de_Grafo, and schema/api/<endpoint>.v<n>.json from the contracts of the static API (ADR 0005).
// generate.ts writes them; tests/arquitetura/schemas-gerados.test.ts fails when the files on disk differ.
import { TIPOS, jsonSchemaFor } from '@lib/kit';
import { ENDPOINTS_DA_API, arquivoDoSchema, jsonSchemaDoEndpoint } from './api';
import { jsonSchemaGrafo } from '@lib/flows/schema/grafo';

const texto = (schema: Record<string, unknown>): string => JSON.stringify(schema, null, 2) + '\n';

/** Path relative to the repository root -> file content. */
export function schemasGerados(): Map<string, string> {
  const saida = new Map<string, string>();
  for (const tipo of TIPOS) saida.set(`schema/json/${tipo}.json`, texto(jsonSchemaFor(tipo)));
  // Modelo_de_Grafo (contrato dos Renderizadores), não é uma entidade do kit.
  saida.set('schema/json/grafo-fluxo.json', texto(jsonSchemaGrafo()));
  // Endpoints still without a Zod schema are skipped (tasks 5.1b and 5.1c).
  for (const endpoint of ENDPOINTS_DA_API) {
    const schema = jsonSchemaDoEndpoint(endpoint);
    if (schema) saida.set(`schema/api/${arquivoDoSchema(endpoint)}`, texto(schema));
  }
  return saida;
}

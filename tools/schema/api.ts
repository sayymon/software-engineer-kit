// SPDX-License-Identifier: MIT
// Endpoints of the static API (ADR 0005): name, version, path under `/{locale}/api/` and the Zod schema that is the
// contract, owned by each context. The list lives in tools, above lib/experience, because the Ecossistema uses lib/kit:
// a registry in lib/kit would close a cycle (kit -> experience -> kit). `npm run schema:gen` writes schema/api/<nome>.v<versao>.json,
// and the smoke validates every JSON of the build against the schema of its endpoint.
import { z } from 'zod';
import { CatalogoApiSchema, FacetasApiSchema } from '@lib/catalog/api';
import { GraphApiSchema, IndexApiSchema } from '@lib/common/api';
import { FatosSchema } from '@lib/experience/ecosystem/fatos';
import { PayloadSchema, ShardSchema } from '@lib/experience/ecosystem/payload';
import { ModeloDeGrafo } from '@lib/flows';
import { JornadasHomeSchema } from '@lib/journeys';

export interface EndpointDaApi {
  nome: string;
  versao: number;
  /** Path under `/{locale}/api/`; `*` stands for one path segment (an id). */
  caminho: string;
  /** The contract. `undefined` while the endpoint has no schema yet (task 5.1c). */
  schema?: z.ZodType;
}

/** In matching order: the first endpoint whose path matches a file owns it (`flows/*.graph.json` before `flows/*.json`). */
export const ENDPOINTS_DA_API: readonly EndpointDaApi[] = [
  { nome: 'index', versao: 1, caminho: 'index.json', schema: IndexApiSchema },
  { nome: 'graph', versao: 1, caminho: 'graph.json', schema: GraphApiSchema },
  { nome: 'catalog', versao: 1, caminho: 'catalog.json', schema: CatalogoApiSchema },
  { nome: 'facets', versao: 1, caminho: 'facets.json', schema: FacetasApiSchema },
  { nome: 'flow-graph', versao: 1, caminho: 'flows/*.graph.json', schema: ModeloDeGrafo },
  { nome: 'flow', versao: 1, caminho: 'flows/*.json' },
  { nome: 'home-jornadas', versao: 1, caminho: 'home/jornadas.json', schema: JornadasHomeSchema },
  { nome: 'ecossistema', versao: 1, caminho: 'ecossistema/index.json', schema: PayloadSchema },
  { nome: 'ecossistema-detalhe', versao: 1, caminho: 'ecossistema/detalhe/*.json', schema: ShardSchema },
  { nome: 'ecossistema-fatos', versao: 1, caminho: 'ecossistema/fatos/*.json', schema: FatosSchema },
];

/** `flows/*.json` -> /^flows\/[^/]+\.json$/: every regex metacharacter of the path is escaped, and `*` is one segment. */
const padrao = (caminho: string): RegExp =>
  new RegExp(
    `^${caminho
      .split('*')
      .map((parte) => parte.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&'))
      .join('[^/]+')}$`,
  );

/** The endpoint that owns a path under `/{locale}/api/`, or undefined when no endpoint declares it. */
export function endpointDoCaminho(caminho: string): EndpointDaApi | undefined {
  return ENDPOINTS_DA_API.find((e) => padrao(e.caminho).test(caminho));
}

/** File name of the JSON Schema of an endpoint, in schema/api/. */
export const arquivoDoSchema = (e: EndpointDaApi): string => `${e.nome}.v${e.versao}.json`;

/**
 * JSON Schema (draft 2020-12) of an endpoint. Generated for the output of the build (`io: 'output'`), so every object is
 * closed (`additionalProperties: false`): a field the schema does not declare fails the smoke.
 */
export function jsonSchemaDoEndpoint(e: EndpointDaApi): Record<string, unknown> | undefined {
  if (!e.schema) return undefined;
  const schema = z.toJSONSchema(e.schema, { io: 'output', unrepresentable: 'any' }) as Record<string, unknown>;
  return { title: `api/${e.caminho} v${e.versao}`, ...schema };
}

// SPDX-License-Identifier: MIT
// The JSON Schemas in schema/json and schema/api are generated from Zod (npm run schema:gen) and must match the files on
// disk; every endpoint route of the static API must belong to an endpoint of tools/schema/api.ts (ADR 0005, Requirement 6).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENDPOINTS_DA_API, endpointDoCaminho, jsonSchemaDoEndpoint } from '../../tools/schema/api';
import { schemasGerados } from '../../tools/schema/gerar';

const raiz = join(__dirname, '..', '..');
const gerados = schemasGerados();
const rotasDaApi = join(raiz, 'site/src/pages/[locale]/api');

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? arquivos(join(dir, e.name)) : [join(dir, e.name)]));
}

describe('schemas gerados do Zod', () => {
  it('cada arquivo de schema/json e schema/api é igual ao que o Zod gera (rode npm run schema:gen)', () => {
    const diferentes = [...gerados].filter(([caminho, conteudo]) => !existsSync(join(raiz, caminho)) || readFileSync(join(raiz, caminho), 'utf8') !== conteudo);
    expect(diferentes.map(([caminho]) => caminho)).toEqual([]);
  });

  it('nenhum arquivo em schema/json ou schema/api fica sem fonte no Zod', () => {
    const noDisco = ['schema/json', 'schema/api'].flatMap((d) => arquivos(join(raiz, d)).map((f) => relative(raiz, f).split(sep).join('/')));
    expect(noDisco.filter((c) => !gerados.has(c))).toEqual([]);
  });
});

describe('endpoints da API estática', () => {
  it('toda rota de site/src/pages/[locale]/api pertence a um endpoint', () => {
    // `flows/[id].graph.json.ts` -> `flows/x.graph.json`
    const caminhos = arquivos(rotasDaApi).map((f) =>
      relative(rotasDaApi, f)
        .split(sep)
        .join('/')
        .replace(/\.ts$/, '')
        .replace(/\[[^\]]+\]/g, 'x'),
    );
    expect(caminhos.filter((c) => !endpointDoCaminho(c))).toEqual([]);
  });

  it('o schema de cada endpoint é fechado: objeto com campo não declarado falha', () => {
    for (const e of ENDPOINTS_DA_API) {
      const schema = jsonSchemaDoEndpoint(e);
      if (schema) expect(schema.additionalProperties, e.nome).toBe(false);
    }
  });

  it('um caminho é do primeiro endpoint que casa: o grafo do fluxo não cai no fluxo', () => {
    expect(endpointDoCaminho('flows/feature.graph.json')?.nome).toBe('flow-graph');
    expect(endpointDoCaminho('flows/feature.json')?.nome).toBe('flow');
    expect(endpointDoCaminho('ecossistema/detalhe/bug.json')?.nome).toBe('ecossistema-detalhe');
    expect(endpointDoCaminho('outro.json')).toBeUndefined();
  });
});

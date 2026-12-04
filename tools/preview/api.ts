// SPDX-License-Identifier: MIT
// Contract check of the static API (ADR 0005, Requirement 6): every JSON under site/dist/<locale>/api/ belongs to an
// endpoint of tools/schema/api.ts and is valid against the JSON Schema of that endpoint in schema/api/ (closed schemas, so a
// field the contract does not declare fails). Used by the smoke; tests/arquitetura/contrato-da-api.test.ts plants failures.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import Ajv2020, { type ValidateFunction } from 'ajv/dist/2020.js';
import { SCHEMA_DO_GUIA, arquivoDoSchema, endpointDoCaminho, type EndpointDaApi } from '../schema/api';

export interface ResultadoDaApi {
  /** Files checked against a schema, per endpoint name. */
  validados: Map<string, number>;
  erros: string[];
}

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? arquivos(join(dir, e.name)) : [join(dir, e.name)]));
}

/** Checks `<outDir>/<locale>/api/**` for each locale against `<schemaDir>/<endpoint>.v<n>.json`. */
export function validarApi(outDir: string, locales: readonly string[], schemaDir: string): ResultadoDaApi {
  // The guide schema is loaded too: raw guide items of the flow API point at its `$defs`. Its `date` formats are checked by the
  // `flows` check of npm run validate, not here.
  const ajv = new Ajv2020({ strict: false, allErrors: false, validateFormats: false });
  ajv.addSchema(JSON.parse(readFileSync(SCHEMA_DO_GUIA, 'utf8')));
  const compilados = new Map<string, ValidateFunction | undefined>();
  const validador = (e: EndpointDaApi): ValidateFunction | undefined => {
    if (!compilados.has(e.nome)) {
      const arquivo = join(schemaDir, arquivoDoSchema(e));
      compilados.set(e.nome, existsSync(arquivo) ? ajv.compile(JSON.parse(readFileSync(arquivo, 'utf8'))) : undefined);
    }
    return compilados.get(e.nome);
  };
  const resultado: ResultadoDaApi = { validados: new Map(), erros: [] };
  const somar = (mapa: Map<string, number>, nome: string): void => void mapa.set(nome, (mapa.get(nome) ?? 0) + 1);
  for (const locale of locales) {
    const base = join(outDir, locale, 'api');
    if (!existsSync(base)) {
      resultado.erros.push(`${locale}: api/ ausente no build`);
      continue;
    }
    for (const arquivo of arquivos(base)) {
      const caminho = relative(base, arquivo).split('\\').join('/');
      const endpoint = endpointDoCaminho(caminho);
      if (!endpoint) {
        resultado.erros.push(`${locale} api/${caminho}: nenhum endpoint declara este caminho (tools/schema/api.ts)`);
        continue;
      }
      const validar = validador(endpoint);
      if (!validar) {
        resultado.erros.push(`${locale} api/${caminho}: schema/api/${arquivoDoSchema(endpoint)} ausente (rode npm run schema:gen)`);
        continue;
      }
      let json: unknown;
      try {
        json = JSON.parse(readFileSync(arquivo, 'utf8'));
      } catch {
        resultado.erros.push(`${locale} api/${caminho}: não é JSON`);
        continue;
      }
      if (validar(json)) somar(resultado.validados, endpoint.nome);
      else {
        const e = validar.errors?.[0];
        const extra = e?.keyword === 'additionalProperties' ? ` (${String((e.params as { additionalProperty?: string }).additionalProperty)})` : '';
        resultado.erros.push(
          `${locale} api/${caminho}: fora do schema ${endpoint.nome} v${endpoint.versao}: ${e?.instancePath || '/'} ${e?.message ?? ''}${extra}`,
        );
      }
    }
  }
  return resultado;
}

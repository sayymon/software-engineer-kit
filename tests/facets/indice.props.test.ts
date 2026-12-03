// SPDX-License-Identifier: MIT
// Motor de Facetas (Requirements 11.3, 11.10, 11.13). Property 6 e exemplos com os schemas e o conteúdo reais.
import { join } from 'node:path';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import { construirIndice, derivarFacetas, normalizarValor, type EntidadeFacetavel, type JSONSchema } from '@lib/catalog/facets';
import { lerSchemasJson } from '@lib/catalog/facets/load';

const ROOT = join(__dirname, '../..');
const ID = '^[a-z][a-z0-9]*(_[a-z0-9]+)*$';
const WIKI = '^\\[\\[[^\\[\\]\\n]+\\]\\]$';
const NUM_RUNS = 120;

// Moldes de propriedade. `facetavel` diz se o motor deve tratá-la como Faceta, `valor` gera um dado válido para ela.
const MOLDES: Array<{ schema: JSONSchema; facetavel: boolean; valor: fc.Arbitrary<unknown> }> = [
  { schema: { type: 'string', enum: ['a', 'b', 'c'] }, facetavel: true, valor: fc.constantFrom('a', 'b', 'c') },
  { schema: { type: 'boolean' }, facetavel: true, valor: fc.boolean() },
  { schema: { type: 'array', items: { type: 'string', enum: ['x', 'y'] } }, facetavel: true, valor: fc.subarray(['x', 'y']) },
  {
    schema: { type: 'array', items: { type: 'string', pattern: WIKI } },
    facetavel: true,
    valor: fc.array(fc.constantFrom('[[k1]]', '[[k2]]', '[[k3|rotulo]]'), { maxLength: 3 }),
  },
  { schema: { type: 'array', items: { type: 'string', pattern: ID } }, facetavel: true, valor: fc.array(fc.constantFrom('r1', 'r2', 'r3'), { maxLength: 3 }) },
  { schema: { type: 'string' }, facetavel: true, valor: fc.constantFrom('go', 'ts', 'py') },
  { schema: { type: 'number' }, facetavel: false, valor: fc.integer() },
  { schema: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }, facetavel: false, valor: fc.constant('2026-01-01') },
  { schema: { type: 'array', items: { type: 'object' } }, facetavel: false, valor: fc.constant([]) },
];

const nomeCampo = fc.stringMatching(/^[a-z][a-zA-Z]{2,8}$/).filter((n) => n !== 'id' && n !== 'tipo');

const cenario = fc
  .record({
    tipos: fc.uniqueArray(fc.stringMatching(/^[a-z]{3,7}$/), { minLength: 2, maxLength: 5 }),
    campos: fc.uniqueArray(nomeCampo, { minLength: 1, maxLength: 6 }),
  })
  .chain(({ tipos, campos }) =>
    fc.record({
      tipos: fc.constant(tipos),
      // para cada tipo, para cada campo: índice do molde ou -1 (o tipo não tem o campo)
      mapa: fc.array(fc.array(fc.integer({ min: -1, max: MOLDES.length - 1 }), { minLength: campos.length, maxLength: campos.length }), {
        minLength: tipos.length,
        maxLength: tipos.length,
      }),
      campos: fc.constant(campos),
      ents: fc.array(fc.record({ t: fc.nat({ max: tipos.length - 1 }), semente: fc.nat() }), { maxLength: 25 }),
    }),
  )
  .chain((c) =>
    fc
      .tuple(...c.ents.map((e) => fc.tuple(...c.campos.map((_, i) => fc.option(MOLDES[Math.abs(c.mapa[e.t][i]) % MOLDES.length].valor, { nil: undefined })))))
      .map((valores) => ({ ...c, valores })),
  );

function montar(c: { tipos: string[]; campos: string[]; mapa: number[][]; ents: Array<{ t: number }>; valores: unknown[][] }) {
  const schemas: Record<string, JSONSchema> = {};
  c.tipos.forEach((tipo, ti) => {
    const properties: Record<string, JSONSchema> = { id: { type: 'string', pattern: ID }, tipo: { type: 'string', const: tipo } };
    c.campos.forEach((campo, ci) => {
      if (c.mapa[ti][ci] >= 0) properties[campo] = MOLDES[c.mapa[ti][ci]].schema;
    });
    schemas[`arquivo_${tipo}`] = { type: 'object', properties };
  });
  const entidades: EntidadeFacetavel[] = c.ents.map((e, k) => {
    const data: Record<string, unknown> = { id: `e${k}`, tipo: c.tipos[e.t] };
    // o dado pode trazer o campo mesmo quando o schema do tipo não o declara: o índice deve ignorá-lo
    c.campos.forEach((campo, ci) => {
      const v = c.valores[k][ci];
      if (v !== undefined) data[campo] = v;
    });
    return { id: `e${k}`, tipo: c.tipos[e.t], data };
  });
  return { schemas, entidades };
}

describe('Feature: experiencia-fluxos-catalogo, Property 6: Facetas aplicam-se só aos tipos que têm o atributo', () => {
  it('aplicavelA é exatamente o conjunto de tipos cujo schema declara o campo (Requirement 11.3, 11.10)', () => {
    fc.assert(
      fc.property(cenario, (c) => {
        const { schemas } = montar(c);
        const facetas = derivarFacetas(schemas);
        expect(facetas.find((f) => f.campo === 'tipo')?.aplicavelA).toEqual([...c.tipos].sort());
        for (const f of facetas.filter((x) => x.campo !== 'tipo')) {
          const esperado = c.tipos
            .filter((_, ti) => c.mapa[ti][c.campos.indexOf(f.campo)] >= 0 && MOLDES[c.mapa[ti][c.campos.indexOf(f.campo)]].facetavel)
            .sort();
          expect(f.aplicavelA).toEqual(esperado);
        }
        // campo com molde facetável em algum tipo vira Faceta; molde não facetável nunca vira
        c.campos.forEach((campo, ci) => {
          const alguma = c.tipos.some((_, ti) => c.mapa[ti][ci] >= 0 && MOLDES[c.mapa[ti][ci]].facetavel);
          expect(facetas.some((f) => f.campo === campo)).toBe(alguma);
        });
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('Entidade de tipo fora de aplicavelA nunca aparece em valor da Faceta; sem valor, fica fora dos valores e dentro do universo (Requirement 11.13)', () => {
    fc.assert(
      fc.property(cenario, (c) => {
        const { schemas, entidades } = montar(c);
        const facetas = derivarFacetas(schemas);
        const indice = construirIndice(facetas, entidades, { maxDistintos: 10_000, maxDistintosDeIds: 10_000 });
        const tipoDe = new Map(entidades.map((e) => [e.id, e.tipo]));
        for (const f of facetas) {
          const aplicaveis = new Set(f.aplicavelA);
          const universo = indice.universo.get(f.campo)!;
          expect([...universo].sort()).toEqual(
            entidades
              .filter((e) => aplicaveis.has(e.tipo))
              .map((e) => e.id)
              .sort(),
          );
          const mapa = indice.valores.get(f.campo);
          if (!mapa) continue;
          const comValor = new Set<string>();
          for (const ids of mapa.values())
            for (const id of ids) {
              expect(aplicaveis.has(tipoDe.get(id)!)).toBe(true);
              comValor.add(id);
            }
          for (const e of entidades) {
            if (!aplicaveis.has(e.tipo)) continue;
            const v = e.data[f.campo];
            const temValor = Array.isArray(v) ? v.length > 0 : v !== undefined;
            expect(comValor.has(e.id)).toBe(temValor);
          }
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('um valor lista exatamente as Entidades aplicáveis que o declaram, com wikilinks normalizados', () => {
    fc.assert(
      fc.property(cenario, (c) => {
        const { schemas, entidades } = montar(c);
        const facetas = derivarFacetas(schemas);
        const indice = construirIndice(facetas, entidades, { maxDistintos: 10_000, maxDistintosDeIds: 10_000 });
        for (const f of facetas) {
          const mapa = indice.valores.get(f.campo);
          if (!mapa) continue;
          for (const [valor, ids] of mapa) {
            const esperado = entidades
              .filter((e) => f.aplicavelA.includes(e.tipo))
              .filter((e) => [e.data[f.campo]].flat().some((x) => normalizarValor(x) === valor))
              .map((e) => e.id);
            expect([...ids].sort()).toEqual(esperado.sort());
          }
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('derivarFacetas: regras', () => {
  const entidade = (props: Record<string, JSONSchema>, extra: Partial<JSONSchema> = {}): JSONSchema => ({
    type: 'object',
    properties: { id: { type: 'string', pattern: ID }, tipo: { type: 'string', const: 'coisa' }, ...props },
    ...extra,
  });
  const campos = (s: JSONSchema) => derivarFacetas({ coisa: s }).map((f) => `${f.campo}:${f.tipoValor}`);

  it('classifica enum, booleano, listas e referências; ignora número, data, URL, objeto, texto traduzível e identidade', () => {
    const s = entidade(
      {
        nivel: { type: 'string', enum: ['a', 'b'] },
        ativo: { type: 'boolean' },
        alvos: { type: 'array', items: { type: 'string', enum: ['x'] } },
        dono: { type: 'string', pattern: WIKI },
        donos: { type: 'array', items: { type: 'string', pattern: WIKI } },
        linguagens: { type: 'array', items: { type: 'string' } },
        preco: { type: 'number' },
        quando: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
        site: { type: 'string', pattern: '^https:\\/\\/\\S+$' },
        meta: { type: 'object' },
        resumo: { type: 'string' },
        itens: { type: 'array', items: { type: 'object' } },
      },
      { 'x-translatable': ['resumo'] },
    );
    expect(campos(s)).toEqual([
      'alvos:lista-de-enum',
      'ativo:booleano',
      'dono:id',
      'donos:lista-de-ids',
      'linguagens:lista-de-strings',
      'nivel:enum',
      'tipo:enum',
    ]);
  });

  it('anyOf de referência com texto vira referência; anyOf de número com constante vira enum da constante', () => {
    const s = entidade({
      empresa: {
        anyOf: [
          { type: 'string', pattern: WIKI },
          { type: 'string', minLength: 1 },
        ],
      },
      preco: { anyOf: [{ type: 'number' }, { type: 'string', const: 'não verificado' }] },
      soNumero: { anyOf: [{ type: 'number' }, { type: 'integer' }] },
    });
    const f = derivarFacetas({ coisa: s });
    expect(f.find((x) => x.campo === 'empresa')?.tipoValor).toBe('id');
    expect(f.find((x) => x.campo === 'preco')).toMatchObject({ tipoValor: 'enum', valoresDeclarados: ['não verificado'] });
    expect(f.find((x) => x.campo === 'soNumero')).toBeUndefined();
  });

  it('ignora schema sem const em `tipo` (não é Entidade) e une os tipos que declaram o mesmo campo', () => {
    const outro: JSONSchema = { type: 'object', properties: { tipo: { type: 'string', const: 'outra' }, nivel: { type: 'string', enum: ['c'] } } };
    const f = derivarFacetas({
      coisa: entidade({ nivel: { type: 'string', enum: ['a'] } }),
      outra: outro,
      grafo: { type: 'object', properties: { nivel: { type: 'string', enum: ['z'] } } },
    });
    expect(f.find((x) => x.campo === 'nivel')).toMatchObject({ aplicavelA: ['coisa', 'outra'], valoresDeclarados: ['a', 'c'], rotuloChaveI18n: 'facet.nivel' });
    expect(f.find((x) => x.campo === 'tipo')?.constantes).toEqual({ coisa: 'coisa', outra: 'outra' });
  });
});

describe('construirIndice: poda por dados', () => {
  const s = (props: Record<string, JSONSchema>): JSONSchema => ({
    type: 'object',
    properties: { id: { type: 'string' }, tipo: { type: 'string', const: 'coisa' }, ...props },
  });
  it('descarta vocabulário aberto de valores únicos, frases longas e campos sem valor, e registra o motivo', () => {
    const facetas = derivarFacetas({ coisa: s({ unico: { type: 'string' }, frase: { type: 'string' }, vazio: { type: 'string' }, ok: { type: 'string' } }) });
    const ents: EntidadeFacetavel[] = ['1', '2', '3'].map((n) => ({
      id: n,
      tipo: 'coisa',
      data: { unico: `u${n}`, frase: 'x'.repeat(80), ok: n === '3' ? 'b' : 'a' },
    }));
    const ind = construirIndice(facetas, ents);
    expect([...ind.valores.keys()].sort()).toEqual(['ok', 'tipo']);
    expect(ind.descartadas.get('unico')).toMatch(/uma só Entidade/);
    expect(ind.descartadas.get('frase')).toMatch(/sem valores/);
    expect(ind.descartadas.get('vazio')).toMatch(/sem valores/);
    expect([...ind.valores.get('ok')!.get('a')!].sort()).toEqual(['1', '2']);
  });
});

describe('schemas e conteúdo reais do repositório', () => {
  const schemas = lerSchemasJson(join(ROOT, 'schema/json'));
  const facetas = derivarFacetas(schemas);
  const { entities } = loadContent(join(ROOT, 'content'), 'pt-BR');
  const indice = construirIndice(facetas, entities);

  it('deriva as Facetas mínimas do Requirement 11.2 sem nome fixo no código', () => {
    const nomes = facetas.map((f) => f.campo);
    for (const campo of ['tipo', 'categorias', 'linguagens', 'casosDeUso', 'empresa', 'dominio', 'licenca', 'subtipo']) expect(nomes, campo).toContain(campo);
    // `grafo-fluxo` não é Entidade: não contribui
    expect(facetas.flatMap((f) => f.aplicavelA)).not.toContain('grafo-fluxo');
    // `id` é a chave da Entidade e nunca é Faceta; campos traduzíveis (nome, descricao) também não
    for (const campo of ['id', 'nome', 'descricao', 'dataVerificacao', 'precoMedio']) expect(nomes, campo).not.toContain(campo);
  });

  it('as Facetas mínimas têm valores nos dados e só nos tipos que declaram o atributo', () => {
    for (const campo of ['tipo', 'categorias', 'linguagens', 'casosDeUso', 'empresa', 'dominio', 'licenca', 'subtipo']) {
      expect(indice.valores.get(campo)?.size ?? 0, `${campo}: ${indice.descartadas.get(campo)}`).toBeGreaterThan(0);
    }
    const tipoDe = new Map(entities.map((e) => [e.id, e.tipo]));
    for (const f of facetas) {
      for (const ids of indice.valores.get(f.campo)?.values() ?? []) for (const id of ids) expect(f.aplicavelA, `${f.campo}/${id}`).toContain(tipoDe.get(id));
    }
  });

  it('a Faceta `tipo` cobre toda Entidade carregada, uma vez', () => {
    const porTipo = indice.valores.get('tipo')!;
    const ids = [...porTipo.values()].flatMap((s) => [...s]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(new Set(entities.map((e) => e.id)).size);
  });

  it('`linguagens` só existe para tipos que o schema declara (ferramenta, stack)', () => {
    const f = facetas.find((x) => x.campo === 'linguagens')!;
    expect(f.aplicavelA).toEqual(['ferramenta', 'stack']);
  });
});

// SPDX-License-Identifier: MIT
// Motor de Filtros (Requirements 11.4, 11.5, 11.6, 11.10, 11.12, 11.13). Properties 7 e 8, mais exemplos e as Entidades reais.
import { join } from 'node:path';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { loadContent } from '@lib/kit';
import {
  construirIndice,
  derivarFacetas,
  normalizarValor,
  type DefinicaoDeFaceta,
  type EntidadeFacetavel,
  type IndiceDeFacetas,
  type JSONSchema,
} from '@lib/catalog/facets';
import { filtrar, montarTextos, normalizarTexto, type ContextoDeFiltro, type FiltroDeFacetas } from '@lib/catalog/facets/filtrar';
import { lerSchemasJson } from '@lib/catalog/facets/load';

const ROOT = join(__dirname, '../..');
const NUM_RUNS = 150;
const ID = '^[a-z][a-z0-9]*(_[a-z0-9]+)*$';
const WIKI = '^\\[\\[[^\\[\\]\\n]+\\]\\]$';
const BIG = { maxDistintos: 10_000, maxDistintosDeIds: 10_000 };

// Três tipos com atributos parcialmente sobrepostos: cada Faceta vale só para alguns tipos.
const entidadeSchema = (tipo: string, props: Record<string, JSONSchema>): JSONSchema => ({
  type: 'object',
  properties: { id: { type: 'string', pattern: ID }, tipo: { type: 'string', const: tipo }, ...props },
});
const NIVEL: JSONSchema = { type: 'string', enum: ['a', 'b', 'c'] };
const ALVOS: JSONSchema = { type: 'array', items: { type: 'string', enum: ['x', 'y', 'z'] } };
const ATIVO: JSONSchema = { type: 'boolean' };
const LANG: JSONSchema = { type: 'string' };
const REFS: JSONSchema = { type: 'array', items: { type: 'string', pattern: WIKI } };
const SCHEMAS: Record<string, JSONSchema> = {
  t1: entidadeSchema('t1', { nivel: NIVEL, alvos: ALVOS, linguagem: LANG, refs: REFS }),
  t2: entidadeSchema('t2', { nivel: NIVEL, ativo: ATIVO, refs: REFS }),
  t3: entidadeSchema('t3', { alvos: ALVOS, ativo: ATIVO }),
};
const TIPOS = ['t1', 't2', 't3'];
const VALORES_POR_CAMPO: Record<string, string[]> = {
  tipo: [...TIPOS, 't9'], // t9 não existe: seleção sem efeito possível
  nivel: ['a', 'b', 'c'],
  alvos: ['x', 'y', 'z'],
  ativo: ['true', 'false'],
  linguagem: ['go', 'ts', 'py'],
  refs: ['k1', 'k2', 'k3', 'k4'],
};
const CAMPOS = Object.keys(VALORES_POR_CAMPO);
const NOMES = ['Alfa Ção', 'beta', 'Gama delta', 'épsilon'];

const entidadeArb = fc.record({
  t: fc.constantFrom(...TIPOS),
  nivel: fc.option(fc.constantFrom('a', 'b', 'c'), { nil: undefined }),
  alvos: fc.option(fc.subarray(['x', 'y', 'z']), { nil: undefined }),
  ativo: fc.option(fc.boolean(), { nil: undefined }),
  linguagem: fc.option(fc.constantFrom('go', 'ts', 'py'), { nil: undefined }),
  refs: fc.option(fc.subarray(['[[k1]]', '[[k2|rótulo]]', '[[k3#ancora]]', '[[k4]]']), { nil: undefined }),
  nome: fc.constantFrom(...NOMES),
});

function montarEntidades(brutas: Array<fc.GeneratorValue extends never ? never : Record<string, unknown> & { t: string }>): EntidadeFacetavel[] {
  return brutas.map((b, k) => {
    const data: Record<string, unknown> = { id: `e${k}`, tipo: b.t, nome: b.nome };
    for (const campo of Object.keys(SCHEMAS[b.t].properties!)) if (campo !== 'id' && campo !== 'tipo' && b[campo] !== undefined) data[campo] = b[campo];
    return { id: `e${k}`, tipo: b.t, data };
  });
}

function contexto(entidades: EntidadeFacetavel[]): ContextoDeFiltro {
  const facetas = derivarFacetas(SCHEMAS);
  const indice = construirIndice(facetas, entidades, BIG);
  return { facetas, indice, ids: entidades.map((e) => e.id), textos: montarTextos(entidades) };
}

const selecaoArb = fc.record({
  facetas: fc.record(Object.fromEntries(CAMPOS.map((c) => [c, fc.subarray(VALORES_POR_CAMPO[c])]))),
  busca: fc.option(fc.constantFrom('', '  ', 'alfa', 'ACAO', 'a', 'e1', 'gama', 'EPSILON', 'zz'), { nil: undefined }),
});

/** Oráculo: filtragem direta sobre os dados, sem usar o índice para casar valores. */
const TEXTO_PADRAO = (e: EntidadeFacetavel) =>
  [e.id, ...['nome', 'descricao', 'exemplo'].map((c) => e.data[c]).filter((v): v is string => typeof v === 'string')].join('\n');
function oraculo(ctx: ContextoDeFiltro, entidades: EntidadeFacetavel[], filtro: FiltroDeFacetas): string[] {
  const ativas = new Map(ctx.facetas.filter((f) => ctx.indice.valores.has(f.campo)).map((f) => [f.campo, f]));
  const tipos = new Set(ctx.indice.valores.has('tipo') ? (filtro.facetas.tipo ?? []) : []);
  const validas: Array<[DefinicaoDeFaceta, Set<string>]> = [];
  for (const [campo, f] of ativas) {
    const sel = filtro.facetas[campo] ?? [];
    if (!sel.length) continue;
    if (campo !== 'tipo' && tipos.size && !f.aplicavelA.some((t) => tipos.has(t))) continue;
    validas.push([f, new Set(sel)]);
  }
  const q = normalizarTexto((filtro.busca ?? '').trim());
  return entidades
    .filter((e) => !q || normalizarTexto(TEXTO_PADRAO(e)).includes(q))
    .filter((e) =>
      validas.every(([f, sel]) => {
        if (!f.aplicavelA.includes(e.tipo)) return false;
        const vs = f.campo === 'tipo' ? [e.tipo] : [e.data[f.campo]].flat().map(normalizarValor);
        return vs.some((v) => v !== undefined && sel.has(v));
      }),
    )
    .map((e) => e.id);
}

const cenario = fc.record({ brutas: fc.array(entidadeArb, { maxLength: 30 }), selecao: selecaoArb });

describe('Feature: experiencia-fluxos-catalogo, Property 7: Filtro combinado é E entre Facetas, OU dentro da Faceta, e independente de ordem', () => {
  it('o resultado é igual à filtragem direta sobre os dados (Requirement 11.4, 11.5, 11.12, 11.13)', () => {
    fc.assert(
      fc.property(cenario, ({ brutas, selecao }) => {
        const entidades = montarEntidades(brutas as never);
        const ctx = contexto(entidades);
        expect(filtrar(ctx, selecao).ids).toEqual(oraculo(ctx, entidades, selecao));
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('não depende da ordem das Facetas, da ordem dos valores nem de valores repetidos (Requirement 11.12)', () => {
    fc.assert(
      fc.property(cenario, fc.infiniteStream(fc.boolean()), ({ brutas, selecao }, ruido) => {
        const entidades = montarEntidades(brutas as never);
        const ctx = contexto(entidades);
        const esperado = filtrar(ctx, selecao);
        const bits = ruido[Symbol.iterator]();
        const baralhar = <T>(xs: T[]): T[] =>
          xs
            .map((x) => [bits.next().value as boolean, x] as const)
            .sort((a, b) => Number(a[0]) - Number(b[0]))
            .map(([, x]) => x);
        const outra: Record<string, string[]> = {};
        for (const campo of baralhar(Object.keys(selecao.facetas))) {
          const vs = selecao.facetas[campo as keyof typeof selecao.facetas] as string[];
          outra[campo] = baralhar([...vs, ...vs]).reverse();
        }
        const obtido = filtrar(ctx, { facetas: outra, busca: selecao.busca });
        expect(obtido.ids).toEqual(esperado.ids);
        expect([...obtido.contagens].map(([c, m]) => [c, [...m]])).toEqual([...esperado.contagens].map(([c, m]) => [c, [...m]]));
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('aplicar uma Faceta e depois outra é a interseção dos resultados quando os tipos não mudam a aplicabilidade (Requirement 11.4)', () => {
    fc.assert(
      fc.property(
        fc.array(entidadeArb, { maxLength: 30 }),
        fc.subarray(VALORES_POR_CAMPO.nivel),
        fc.subarray(VALORES_POR_CAMPO.alvos),
        (brutas, nivel, alvos) => {
          const entidades = montarEntidades(brutas as never);
          const ctx = contexto(entidades);
          const ab = filtrar(ctx, { facetas: { nivel, alvos } }).ids;
          const ba = filtrar(ctx, { facetas: { alvos, nivel } }).ids;
          const soA = new Set(filtrar(ctx, { facetas: { nivel } }).ids);
          const soB = filtrar(ctx, { facetas: { alvos } }).ids;
          expect(ab).toEqual(ba);
          expect(ab).toEqual(soB.filter((id) => soA.has(id)));
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('Feature: experiencia-fluxos-catalogo, Property 8: Contagem de Faceta é consistente com o resultado filtrado', () => {
  it('a contagem de cada valor é o tamanho do resultado com o valor selecionado e os demais Filtros ativos (Requirement 11.6)', () => {
    fc.assert(
      fc.property(cenario, ({ brutas, selecao }) => {
        const entidades = montarEntidades(brutas as never);
        const ctx = contexto(entidades);
        const r = filtrar(ctx, selecao);
        for (const estado of r.facetas) {
          const contagem = r.contagens.get(estado.campo);
          if (!estado.aplicavel) {
            expect(contagem).toBeUndefined();
            continue;
          }
          expect([...contagem!.keys()].sort()).toEqual([...ctx.indice.valores.get(estado.campo)!.keys()].sort());
          for (const [valor, n] of contagem!) {
            const com: FiltroDeFacetas = { ...selecao, facetas: { ...selecao.facetas, [estado.campo]: [valor] } };
            expect(n, `${estado.campo}=${valor}`).toBe(oraculo(ctx, entidades, com).length);
            // Faceta não selecionada: é "adicionar o valor" ao resultado atual
            if (!(selecao.facetas[estado.campo as keyof typeof selecao.facetas] ?? []).length) expect(n).toBe(filtrar(ctx, com).ids.length);
          }
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('sem Filtros, a contagem de um valor é o número de Entidades que o têm; com tudo selecionado nela, não passa do resultado (Requirement 11.6)', () => {
    fc.assert(
      fc.property(fc.array(entidadeArb, { maxLength: 30 }), (brutas) => {
        const entidades = montarEntidades(brutas as never);
        const ctx = contexto(entidades);
        const r = filtrar(ctx, { facetas: {} });
        expect(r.ids).toEqual(entidades.map((e) => e.id));
        for (const [campo, m] of r.contagens) for (const [v, n] of m) expect(n).toBe(ctx.indice.valores.get(campo)!.get(v)!.size);
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('filtrar: exemplos', () => {
  const ents: EntidadeFacetavel[] = [
    { id: 'p1', tipo: 't1', data: { id: 'p1', tipo: 't1', nome: 'Primeiro', nivel: 'a', alvos: ['x'], linguagem: 'go' } },
    { id: 'p2', tipo: 't1', data: { id: 'p2', tipo: 't1', nome: 'Segundo', nivel: 'b', alvos: ['x', 'y'], linguagem: 'go' } },
    { id: 'p3', tipo: 't2', data: { id: 'p3', tipo: 't2', nome: 'Terceiro', nivel: 'a', ativo: true } },
    { id: 'p4', tipo: 't2', data: { id: 'p4', tipo: 't2', nome: 'Quarto' } },
    { id: 'p5', tipo: 't3', data: { id: 'p5', tipo: 't3', nome: 'Quinto', alvos: ['y'], ativo: false } },
  ];
  const ctx = contexto(ents);

  it('OU dentro da Faceta, E entre Facetas', () => {
    expect(filtrar(ctx, { facetas: { nivel: ['a', 'b'] } }).ids).toEqual(['p1', 'p2', 'p3']);
    expect(filtrar(ctx, { facetas: { nivel: ['a', 'b'], alvos: ['y'] } }).ids).toEqual(['p2']);
  });

  it('Entidade sem valor sai quando a Faceta está filtrada e fica quando não está (Requirement 11.13)', () => {
    expect(filtrar(ctx, { facetas: {} }).ids).toContain('p4');
    expect(filtrar(ctx, { facetas: { nivel: ['a', 'b', 'c'] } }).ids).not.toContain('p4');
  });

  it('a contagem troca os valores da própria Faceta e respeita as demais', () => {
    const r = filtrar(ctx, { facetas: { nivel: ['a'], alvos: ['x'] } });
    expect(r.ids).toEqual(['p1']);
    // nivel=b com alvos=x: p2. nivel=a com alvos=x: p1. nivel=c: nenhum
    expect(Object.fromEntries(r.contagens.get('nivel')!)).toEqual({ a: 1, b: 1 });
    // alvos=y com nivel=a: ninguém. alvos=x com nivel=a: p1
    expect(Object.fromEntries(r.contagens.get('alvos')!)).toEqual({ x: 1, y: 0 });
  });

  it('Facetas inaplicáveis ao tipo selecionado ficam desabilitadas, sem contagem, e o Filtro delas é ignorado (Requirement 11.10)', () => {
    const r = filtrar(ctx, { facetas: { tipo: ['t3'], linguagem: ['go'], alvos: ['y'] } });
    expect(r.ids).toEqual(['p5']);
    expect(r.ignorados).toEqual(['linguagem']);
    const por = Object.fromEntries(r.facetas.map((f) => [f.campo, f.aplicavel]));
    expect(por).toMatchObject({ tipo: true, alvos: true, ativo: true, linguagem: false, nivel: false });
    expect(r.contagens.has('linguagem')).toBe(false);
    expect(filtrar(ctx, { facetas: { linguagem: ['go'] } }).ids).toEqual(['p1', 'p2']);
  });

  it('a contagem de tipo considera a aplicabilidade do tipo trocado', () => {
    const r = filtrar(ctx, { facetas: { linguagem: ['go'] } });
    // tipo=t1 + linguagem=go: p1, p2. tipo=t2: linguagem inaplicável, ignorada: p3, p4
    expect(Object.fromEntries(r.contagens.get('tipo')!)).toEqual({ t1: 2, t2: 2, t3: 1 });
  });

  it('busca por substring sem diferenciar maiúsculas e acentos, combinada com Facetas, e sem resultado devolve vazio', () => {
    const c = contexto([{ id: 'x1', tipo: 't1', data: { id: 'x1', tipo: 't1', nome: 'Ação Rápida', descricao: 'Texto', nivel: 'a' } }, ...ents]);
    expect(filtrar(c, { facetas: {}, busca: 'acao rap' }).ids).toEqual(['x1']);
    expect(filtrar(c, { facetas: {}, busca: 'P1' }).ids).toEqual(['p1']);
    expect(filtrar(c, { facetas: { nivel: ['b'] }, busca: 'acao' }).ids).toEqual([]);
    expect(filtrar(c, { facetas: {}, busca: '   ' }).ids).toHaveLength(6);
    expect(
      filtrar(c, { facetas: { nivel: ['a'] }, busca: 'ter' })
        .contagens.get('nivel')!
        .get('a'),
    ).toBe(1);
  });

  it('Faceta desconhecida ou descartada é ignorada e valor desconhecido não casa ninguém', () => {
    expect(filtrar(ctx, { facetas: { inexistente: ['v'] } })).toMatchObject({ ids: ents.map((e) => e.id), ignorados: ['inexistente'] });
    expect(filtrar(ctx, { facetas: { nivel: ['zzz'] } }).ids).toEqual([]);
  });
});

describe('Entidades reais do repositório', () => {
  const facetas = derivarFacetas(lerSchemasJson(join(ROOT, 'schema/json')));
  const { entities } = loadContent(join(ROOT, 'content'), 'pt-BR');
  const indice: IndiceDeFacetas = construirIndice(facetas, entities);
  const ctx: ContextoDeFiltro = { facetas, indice, ids: entities.map((e) => e.id), textos: montarTextos(entities) };

  it('bate com a filtragem direta e as contagens batem com o resultado, em combinações reais', () => {
    const tipoAlvo = [...indice.valores.get('tipo')!.entries()].sort((a, b) => b[1].size - a[1].size)[0][0];
    const casos: FiltroDeFacetas[] = [
      { facetas: {} },
      { facetas: { tipo: [tipoAlvo] } },
      { facetas: { tipo: ['ferramenta'], linguagens: [...(indice.valores.get('linguagens')?.keys() ?? [])].slice(0, 2) } },
      { facetas: { categorias: [...(indice.valores.get('categorias')?.keys() ?? [])].slice(0, 3) }, busca: 'a' },
    ];
    for (const filtro of casos) {
      const r = filtrar(ctx, filtro);
      expect(r.ids).toEqual(oraculo(ctx, entities, filtro));
      for (const [campo, m] of r.contagens) {
        // amostra de até 6 valores por Faceta: o oráculo percorre todas as Entidades a cada valor
        for (const [v, n] of [...m].filter((_, i) => i % Math.ceil(m.size / 6) === 0))
          expect(n, `${campo}=${v}`).toBe(oraculo(ctx, entities, { ...filtro, facetas: { ...filtro.facetas, [campo]: [v] } }).length);
      }
    }
  });

  it('a Faceta `linguagens` fica desabilitada para um tipo que não a declara (Requirement 11.10)', () => {
    const f = facetas.find((x) => x.campo === 'linguagens')!;
    const fora = [...indice.valores.get('tipo')!.keys()].find((t) => !f.aplicavelA.includes(t));
    expect(fora).toBeDefined();
    const r = filtrar(ctx, { facetas: { tipo: [fora!] } });
    expect(r.facetas.find((e) => e.campo === 'linguagens')?.aplicavel).toBe(false);
    expect(r.contagens.has('linguagens')).toBe(false);
  });

  it('a busca pelo id de uma Entidade a encontra', () => {
    const id = entities[0].id;
    expect(filtrar(ctx, { facetas: {}, busca: id.toUpperCase() }).ids).toContain(id);
  });
});

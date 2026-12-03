// SPDX-License-Identifier: MIT
// Engine context rebuilt from the published files (Requirements 11.1, 11.12, 11.13; Decisão B1: substring busca over
// id, nome, descricao and exemplo). The engine semantics (E between Facetas, OU inside, counts) come from
// lib/facets/filtrar; these tests pin what the island feeds it from api/catalog.json + api/facets.json.
import { describe, expect, it } from 'vitest';
import { filtrar } from '@lib/catalog/facets/filtrar';
import { montarEngine, type ItemParaBusca } from '../../site/src/catalog/client/contexto';
import type { CatalogoApi, FacetasApi } from '../../site/src/catalog/render/catalog-api';

const item = (id: string, tipo: string, nome: string, descricao: string, facetas: Record<string, string[]>): ItemParaBusca => ({
  id,
  tipo,
  nome,
  descricao,
  url: `/pt-BR/x/${id}/`,
  facetas,
});

const catalogo: CatalogoApi = {
  locale: 'pt-BR',
  count: 5,
  items: [
    item('git', 'ferramenta', 'Git', 'Controle de versão distribuído', { tipo: ['ferramenta'], linguagens: ['ts'] }),
    item('docker', 'ferramenta', 'Docker', 'Contêineres', { tipo: ['ferramenta'], linguagens: ['py'] }),
    item('mit', 'licenca', 'MIT', 'Licença permissiva', { tipo: ['licenca'] }),
    item('padrao_ci', 'padrao', 'CI', 'Pipeline de integração contínua', { tipo: ['padrao'] }),
    { ...item('generica', 'ferramenta', 'Genérica', 'Sem linguagem declarada', { tipo: ['ferramenta'] }), exemplo: 'Ferramenta genérica de linha de comando' },
  ],
};

const facetas: FacetasApi = {
  locale: 'pt-BR',
  total: 5,
  campoDeTipo: 'tipo',
  descartadas: { aliases: 'mais de 200 valores distintos' },
  facetas: [
    {
      campo: 'tipo',
      tipoValor: 'enum',
      aplicavelA: ['ferramenta', 'licenca', 'padrao'],
      rotuloChaveI18n: 'facet.tipo',
      universo: 5,
      valores: [
        { valor: 'ferramenta', contagem: 3 },
        { valor: 'licenca', contagem: 1 },
        { valor: 'padrao', contagem: 1 },
      ],
    },
    {
      campo: 'linguagens',
      tipoValor: 'lista-de-strings',
      aplicavelA: ['ferramenta'],
      rotuloChaveI18n: 'facet.linguagens',
      universo: 3,
      valores: [
        { valor: 'ts', contagem: 1 },
        { valor: 'py', contagem: 1 },
      ],
    },
  ],
};

const engine = montarEngine(catalogo, facetas);
const ids = (filtro: Parameters<typeof filtrar>[1]): string[] => filtrar(engine.contexto, filtro).ids;

describe('montarEngine sobre os arquivos publicados', () => {
  it('reconstrói o índice invertido e as contagens base iguais às publicadas', () => {
    const r = filtrar(engine.contexto, { facetas: {} });
    expect(r.ids).toEqual(['git', 'docker', 'mit', 'padrao_ci', 'generica']);
    expect(r.contagens.get('tipo')!.get('ferramenta')).toBe(3);
    expect(engine.modelo.facetas.map((f) => f.campo)).toEqual(['tipo', 'linguagens']);
    expect(engine.modelo.campoDeTipo).toBe('tipo');
    expect(engine.itens.get('git')!.url).toBe('/pt-BR/x/git/');
  });

  it('mantém a ordem publicada dos itens e valores', () => {
    expect(engine.modelo.facetas[0].valores).toEqual(['ferramenta', 'licenca', 'padrao']);
    expect([...engine.itens.keys()]).toEqual(catalogo.items.map((i) => i.id));
  });

  it('E entre Facetas, OU dentro da Faceta', () => {
    expect(ids({ facetas: { linguagens: ['ts', 'py'] } })).toEqual(['git', 'docker']);
    expect(ids({ facetas: { tipo: ['ferramenta'], linguagens: ['ts'] } })).toEqual(['git']);
    expect(ids({ facetas: { tipo: ['ferramenta', 'padrao'] } })).toEqual(['git', 'docker', 'padrao_ci', 'generica']);
  });

  it('é independente da ordem dos valores e das chaves', () => {
    expect(ids({ facetas: { linguagens: ['py', 'ts'], tipo: ['ferramenta'] } })).toEqual(['git', 'docker']);
    expect(ids({ facetas: { linguagens: ['ts', 'py'], tipo: ['ferramenta'] } })).toEqual(['git', 'docker']);
  });

  it('Entidade sem valor: fora quando a Faceta está filtrada, dentro quando não está (11.13)', () => {
    expect(ids({ facetas: { tipo: ['ferramenta'] } })).toContain('generica');
    expect(ids({ facetas: { tipo: ['ferramenta'], linguagens: ['ts'] } })).not.toContain('generica');
  });

  it('busca por substring ignora caixa e acentos, sobre id, nome e descricao', () => {
    expect(ids({ facetas: {}, busca: 'DOCKER' })).toEqual(['docker']);
    expect(ids({ facetas: {}, busca: 'versão' })).toEqual(['git']); // descricao 'Controle de versão distribuído'
    expect(ids({ facetas: {}, busca: 'padrao_ci' })).toEqual(['padrao_ci']); // o id
  });

  it('busca cobre o exemplo quando o item o publica', () => {
    expect(ids({ facetas: {}, busca: 'linha de comando' })).toEqual(['generica']);
  });

  it('busca compõe com Facetas (E)', () => {
    expect(ids({ facetas: { tipo: ['ferramenta'] }, busca: 'controle' })).toEqual(['git']);
    expect(ids({ facetas: { tipo: ['licenca'] }, busca: 'controle' })).toEqual([]);
  });

  it('contagem por valor: o resultado se este Filtro fosse exatamente {valor}', () => {
    const r = filtrar(engine.contexto, { facetas: { tipo: ['ferramenta'] } });
    expect(r.contagens.get('linguagens')!.get('ts')).toBe(1);
    expect(r.contagens.get('linguagens')!.get('py')).toBe(1);
    expect(r.contagens.get('tipo')!.get('licenca')).toBe(1);
    expect(r.contagens.get('tipo')!.get('ferramenta')).toBe(3);
  });

  it('Faceta inaplicável ao tipo selecionado é desabilitada e o Filtro dela é ignorado (11.10)', () => {
    const r = filtrar(engine.contexto, { facetas: { tipo: ['licenca'], linguagens: ['ts'] } });
    const linguagens = r.facetas.find((f) => f.campo === 'linguagens')!;
    expect(linguagens.aplicavel).toBe(false);
    expect(r.ignorados).toEqual(['linguagens']);
    expect(r.ids).toEqual(['mit']); // o Filtro invisível não esconde itens
    expect(r.contagens.has('linguagens')).toBe(false);
  });
});

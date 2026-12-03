// SPDX-License-Identifier: MIT
// Loader of the Catalogo island (Requirements 11.1, 15.10): the two published files are fetched once per URL, a
// failed load is forgotten so a later call retries, and a malformed payload is rejected before it reaches the engine.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  carregarCatalogo,
  carregarFacetas,
  esquecerCatalogo,
  esquecerFacetas,
  urlDasFacetas,
  urlDoCatalogo,
  type Buscador,
} from '../../site/src/catalog/client/loader';
import type { CatalogoApi, FacetasApi } from '../../site/src/catalog/render/catalog-api';

const item: CatalogoApi['items'][number] = {
  id: 'git',
  tipo: 'ferramenta',
  nome: 'Git',
  descricao: 'Controle de versão',
  url: '/pt-BR/tools/git/',
  facetas: { tipo: ['ferramenta'] },
};
const catalogo: CatalogoApi = { locale: 'pt-BR', count: 1, items: [item] };
const facetas: FacetasApi = {
  locale: 'pt-BR',
  total: 1,
  campoDeTipo: 'tipo',
  descartadas: {},
  facetas: [
    {
      campo: 'tipo',
      tipoValor: 'enum',
      aplicavelA: ['ferramenta'],
      rotuloChaveI18n: 'facet.tipo',
      universo: 1,
      valores: [{ valor: 'ferramenta', contagem: 1 }],
    },
  ],
};

const resposta = (corpo: unknown, ok = true, status = 200): Pick<Response, 'ok' | 'status' | 'json'> => ({ ok, status, json: async () => corpo });

beforeEach(() => {
  esquecerCatalogo();
  esquecerFacetas();
});

describe('urls', () => {
  it('monta as urls sob a base e o locale, sem barra duplicada', () => {
    expect(urlDoCatalogo('/base', 'pt-BR')).toBe('/base/pt-BR/api/catalog.json');
    expect(urlDasFacetas('/base/', 'pt-BR')).toBe('/base/pt-BR/api/facets.json');
    expect(urlDoCatalogo('', 'en')).toBe('/en/api/catalog.json');
  });
});

describe('carregarCatalogo', () => {
  it('busca uma única vez por url e devolve o corpo validado', async () => {
    const buscar = vi.fn(async () => resposta(catalogo));
    await expect(carregarCatalogo('/b', 'pt-BR', buscar)).resolves.toEqual(catalogo);
    await expect(carregarCatalogo('/b', 'pt-BR', buscar)).resolves.toEqual(catalogo);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it('rejeita HTTP de erro e payload fora do shape', async () => {
    const falha: Buscador = async () => resposta('nope', false, 500);
    await expect(carregarCatalogo('/b', 'pt-BR', falha)).rejects.toThrow(/HTTP 500/);
    const quebrado: Buscador = async () => resposta({ locale: 'pt-BR', items: [{ id: 1 }] });
    await expect(carregarCatalogo('/b', 'pt-BR', quebrado)).rejects.toThrow(/inválido/);
  });

  it('uma carga que falhou é esquecida: a chamada seguinte busca de novo', async () => {
    let ok = false;
    const buscar: Buscador = async () => (ok ? resposta(catalogo) : resposta(catalogo, false, 503));
    await expect(carregarCatalogo('/b', 'pt-BR', buscar)).rejects.toThrow(/HTTP 503/);
    ok = true;
    await expect(carregarCatalogo('/b', 'pt-BR', buscar)).resolves.toEqual(catalogo);
  });
});

describe('carregarFacetas', () => {
  it('busca uma única vez por url e devolve o corpo validado', async () => {
    const buscar = vi.fn(async () => resposta(facetas));
    await expect(carregarFacetas('/b', 'pt-BR', buscar)).resolves.toEqual(facetas);
    await expect(carregarFacetas('/b', 'pt-BR', buscar)).resolves.toEqual(facetas);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it('rejeita payload sem campoDeTipo ou com valor sem contagem', async () => {
    const semTipo: Buscador = async () => resposta({ locale: 'pt-BR', total: 1, facetas: [] });
    await expect(carregarFacetas('/b', 'pt-BR', semTipo)).rejects.toThrow(/inválido/);
    const valorSemContagem: Buscador = async () =>
      resposta({
        locale: 'pt-BR',
        total: 1,
        campoDeTipo: 'tipo',
        facetas: [{ campo: 'tipo', tipoValor: 'enum', aplicavelA: ['x'], rotuloChaveI18n: 'facet.tipo', universo: 1, valores: [{ valor: 'x' }] }],
      });
    await expect(carregarFacetas('/b', 'pt-BR', valorSemContagem)).rejects.toThrow(/inválido/);
  });
});

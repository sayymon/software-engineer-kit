// SPDX-License-Identifier: MIT
// Shortcut from a page to the Catalogo already filtered (spec atalhos-do-catalogo). Only categories the Catalogo can filter by are
// offered, so a link never lands on an unfiltered list.
import { parseWikilinks } from '@lib/common/wikilinks';
import type { Page } from '@lib/kit';
import type { Ctx } from '../../common/render/util';
import { baseDoCatalogo, facetsJson } from './catalog-api';

export type Categoria = { id: string; nome: string; grupo: string };

const cache = new WeakMap<object, Map<string, Categoria>>();

/** Categories published as values of the `categorias` facet, by id, sorted by name. */
export function categoriasFiltraveis(ctx: Ctx): Map<string, Categoria> {
  let mapa = cache.get(ctx.index);
  if (!mapa) {
    const valores = facetsJson(ctx).facetas.find((f) => f.campo === 'categorias')?.valores ?? [];
    const lista = valores.flatMap((v) => {
      const page = ctx.index.byId.get(typeof v === 'string' ? v : String((v as { valor: unknown }).valor));
      return page?.tipo === 'categoria' ? [{ id: page.id, nome: page.nome, grupo: String(page.entity.data.grupo ?? '') }] : [];
    });
    mapa = new Map(lista.sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale)).map((c) => [c.id, c]));
    cache.set(ctx.index, mapa);
  }
  return mapa;
}

const refs = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => (typeof x === 'string' ? [parseWikilinks(x)[0]?.id ?? x] : []));

/** Tipos whose page is about something the Catalogo has, even when no category is known. */
const SEMPRE = new Set(['ferramenta', 'categoria', 'caso-de-uso', 'empresa', 'stack']);
/** Tipos that only get the shortcut when a category can be derived. */
const SO_COM_CATEGORIA = new Set(['tecnica', 'padrao', 'tarefa']);
const CAMADAS_COM_LISTAGEM = new Set(['tools', 'ai', 'stacks']);

function categoriasDaNota(ctx: Ctx, page: Page): string[] {
  const d = page.entity.data;
  const deFerramentas = () =>
    ctx.index
      .inbound(page.id)
      .filter((i) => i.page.tipo === 'ferramenta')
      .flatMap((i) => refs(i.page.entity.data.categorias));
  if (page.tipo === 'categoria') return [page.id];
  if (page.tipo === 'ferramenta' || page.tipo === 'stack') return refs(d.categorias);
  // A task asks for tool categories of the guide; each may point to a Catalogo category.
  if (page.tipo === 'tarefa') return refs(d.categorias_ferramenta).flatMap((id) => refs(ctx.index.resolve(id)?.entity.data.categoria_catalogo));
  return deFerramentas();
}

export type Recorte = { rotulo: string; total: number; hash: string };
export type Atalho = { nestaPagina: Categoria[]; recortes: Recorte[] };

/** A cut of the Catalogo: how many items it has (same index and AND/OR rules of the filter) and the address that applies it. */
function recorte(ctx: Ctx, rotulo: string, filtro: Record<string, string[]>): Recorte | undefined {
  const { indice } = baseDoCatalogo(ctx);
  let ids: Set<string> | undefined;
  for (const [campo, valores] of Object.entries(filtro)) {
    const doCampo = new Set(valores.flatMap((v) => [...(indice.valores.get(campo)?.get(v) ?? [])]));
    ids = ids ? new Set([...ids].filter((id) => doCampo.has(id))) : doCampo;
  }
  if (!ids?.size) return undefined;
  const hash = Object.entries(filtro)
    .map(([campo, valores]) => `${campo}=${valores.map(encodeURIComponent).join(',')}`)
    .join('&');
  return { rotulo, total: ids.size, hash };
}

const comNome = (ctx: Ctx, chave: string, nome: string): string => ctx.t(chave).replace('{nome}', nome);

function recortesDaNota(ctx: Ctx, page: Page, categorias: string[]): Array<Recorte | undefined> {
  const d = page.entity.data;
  const ferramentas = { tipo: ['ferramenta'] };
  const comAberto = (rotulo: string, filtro: Record<string, string[]>) => [
    recorte(ctx, rotulo, filtro),
    recorte(ctx, ctx.t('atalho.codigoAberto'), { ...filtro, modeloContratacao: ['open-source'] }),
  ];
  switch (page.tipo) {
    case 'ferramenta': {
      const empresa = refs(d.empresa)[0];
      return [
        ...refs(d.casosDeUso)
          .slice(0, 3)
          .map((id) => recorte(ctx, comNome(ctx, 'atalho.paraCaso', ctx.index.resolve(id)?.nome ?? id), { ...ferramentas, casosDeUso: [id] })),
        empresa
          ? recorte(ctx, comNome(ctx, 'atalho.daEmpresa', ctx.index.resolve(empresa)?.nome ?? empresa), { ...ferramentas, empresa: [empresa] })
          : undefined,
      ];
    }
    case 'categoria':
      return comAberto(ctx.t('atalho.destaCategoria'), { ...ferramentas, categorias: [page.id] });
    case 'caso-de-uso':
      return comAberto(ctx.t('atalho.desteCaso'), { ...ferramentas, casosDeUso: [page.id] });
    case 'empresa':
      return [
        recorte(ctx, comNome(ctx, 'atalho.daEmpresa', page.nome), { ...ferramentas, empresa: [page.id] }),
        recorte(ctx, comNome(ctx, 'atalho.modelosDe', page.nome), { tipo: ['modelo'], empresa: [page.id] }),
      ];
    case 'tecnica':
      return [recorte(ctx, ctx.t('atalho.destaTecnica'), { ...ferramentas, tecnicas: [page.id] })];
    case 'tarefa':
    case 'stack':
      return categorias.length ? comAberto(ctx.t(page.tipo === 'tarefa' ? 'atalho.destaTarefa' : 'atalho.destaStack'), { ...ferramentas, categorias }) : [];
    default:
      return [];
  }
}

const semVazios = (l: Array<Recorte | undefined>): Recorte[] => l.filter((r): r is Recorte => !!r);

/** What the shortcut of a page shows; `undefined` when the page has no Catalogo context. */
export function contextoDoCatalogo(ctx: Ctx, alvo: { page?: Page; camada?: string; tipos?: string[] }): Atalho | undefined {
  const { page, camada, tipos } = alvo;
  if (!page) {
    if (!camada || !CAMADAS_COM_LISTAGEM.has(camada)) return undefined;
    // A listing of a single tipo offers that tipo.
    const [tipo, ...outros] = new Set(tipos ?? []);
    const doTipo = tipo && outros.length === 0 ? recorte(ctx, ctx.t('atalho.desteTipo'), { tipo: [tipo] }) : undefined;
    const aberto =
      tipo === 'ferramenta' && doTipo ? recorte(ctx, ctx.t('atalho.codigoAberto'), { tipo: [tipo], modeloContratacao: ['open-source'] }) : undefined;
    return { nestaPagina: [], recortes: semVazios([doTipo, aberto]) };
  }
  if (!SEMPRE.has(page.tipo) && !SO_COM_CATEGORIA.has(page.tipo)) return undefined;
  const todas = categoriasFiltraveis(ctx);
  const nestaPagina = [...new Set(categoriasDaNota(ctx, page))]
    .flatMap((id) => todas.get(ctx.index.resolve(id)?.id ?? id) ?? [])
    .sort((a, b) => a.nome.localeCompare(b.nome, ctx.locale));
  const recortes = semVazios(
    recortesDaNota(
      ctx,
      page,
      nestaPagina.map((c) => c.id),
    ),
  );
  if (SO_COM_CATEGORIA.has(page.tipo) && nestaPagina.length === 0 && recortes.length === 0) return undefined;
  return { nestaPagina, recortes };
}

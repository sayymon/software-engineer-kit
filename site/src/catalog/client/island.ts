// SPDX-License-Identifier: MIT
// Island `data-island="catalog"` of the Catalogo Area (Requirements 11.1 to 11.11, 11.13). The page server-renders the
// static groups (render/areas.ts) as the no-JavaScript fallback; this module takes over when it runs: it fetches the two
// published files once (loader.ts), rebuilds the engine context (contexto.ts) and renders one filterable list.
// Every node comes from `createElement`/`textContent` (never `innerHTML` with data). The state lives in the
// Fragmento_de_Estado (state.ts): each applied Filtro pushes to `history` (Back undoes it), the fragment is
// canonicalized on mount and `popstate` re-renders, so copying the URL reproduces the same result.
// Facetas whose campo the selected tipo does not have are disabled (Requirement 11.10) and the engine ignores their
// Filtros (an invisible Filtro cannot hide items).
import { filtrar, type ResultadoDoFiltro } from '@lib/catalog/facets/filtrar';
// Type-only: render/catalog-api.ts is build-side; only its types cross into the client bundle.
import type { CatalogoApi, FacetasApi, ItemDoCatalogo } from '../render/catalog-api';
import { el } from './dom';
import { montarEngine, type EngineDoCatalogo, type FacetaDoCatalogo } from './contexto';
import { carregarCatalogo, carregarFacetas } from './loader';
import { atualizarEstado, escreverEstado, lerDaUrl, type EstadoDoCatalogo } from './state';

export type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;

export interface ConfigDaIlha {
  /** Site base path without trailing slash, as the layout renders it. */
  base?: string;
  locale?: string;
  /** UI strings read from the `#catalog-i18n` JSON (CatalogIsland.astro). A missing key falls back to the key itself. */
  textos?: Record<string, string>;
  /** Debounce of the busca input, in ms. Default 200. */
  atrasoDaBusca?: number;
}

export interface DependenciasDaIlha {
  carregarCatalogo?(base: string, locale: string): Promise<CatalogoApi>;
  carregarFacetas?(base: string, locale: string): Promise<FacetasApi>;
}

export interface ControladorDoCatalogo {
  montar(raiz: HTMLElement, config?: ConfigDaIlha): Promise<void>;
  destruir(): void;
}

/** `t('catalog.count')` etc. with `{n}` interpolation; unknown keys return the key (the i18n task fills the strings). */
export function tradutor(textos: Record<string, string> = {}): Traduzir & { has(chave: string): boolean } {
  const t = (chave: string, vars: Record<string, string | number> = {}): string =>
    (textos[chave] ?? chave).replace(/\{(\w+)\}/g, (_m, nome: string) => String(vars[nome] ?? `{${nome}}`));
  return Object.assign(t, { has: (chave: string) => chave in textos });
}

/** How many list items each render window draws (the IntersectionObserver extends it; without one, everything renders). */
export const JANELA = 120;
const ATRASO_PADRAO = 200;
const CLASSE_INATIVA = 'catalog-facet--inativa';

const textoDoCampo = (campo: string): string =>
  campo
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (x) => x.toLocaleUpperCase());

/** A Filtro the user applied (in apply order): the "nenhum item" state suggests undoing the last one still active. */
interface FiltroAplicado {
  campo?: string;
  valor?: string;
  busca?: string;
}

const chaveDo = (a: FiltroAplicado): string => (a.busca !== undefined ? `q:${a.busca}` : `${a.campo}:${a.valor}`);

export function criarControlador(deps: DependenciasDaIlha = {}, win: Window & typeof globalThis = window): ControladorDoCatalogo {
  const doc = win.document;
  let montada: { destruir(): void } | undefined;

  async function montar(raiz: HTMLElement, config: ConfigDaIlha = {}): Promise<void> {
    montada?.destruir();
    montada = undefined;
    const t = tradutor(config.textos);
    const base = config.base ?? '';
    const locale = config.locale ?? (doc.documentElement.lang || 'pt-BR');
    let engine: EngineDoCatalogo;
    try {
      const [catalogo, facetas] = await Promise.all([
        (deps.carregarCatalogo ?? carregarCatalogo)(base, locale),
        (deps.carregarFacetas ?? carregarFacetas)(base, locale),
      ]);
      engine = montarEngine(catalogo, facetas);
    } catch {
      // Load failed: the static groups stay as the fallback, and the alert explains what did not load.
      const alerta = el(doc, 'div', 'flow-erro', t('catalog.error'));
      alerta.setAttribute('role', 'alert');
      raiz.hidden = false;
      raiz.replaceChildren(alerta);
      return;
    }

    let vivo = true;
    const M = engine.ids.length;
    const modelo = engine.modelo;
    const campoDeTipo = modelo.campoDeTipo;
    const aplicados: FiltroAplicado[] = [];

    // Fragmento_de_Estado: canonicalize what the URL opened with (unknown keys/valores fall out, the form normalizes).
    const inicial = lerDaUrl(modelo, win);
    escreverEstado(modelo, inicial, 'replace', win);

    // Busca em primeiro plano; o seletor de dimensões abre um multiselect e só então mostra valores da Faceta.
    const buscaEl = doc.createElement('input');
    buscaEl.type = 'search';
    buscaEl.className = 'catalog-busca';
    buscaEl.id = 'catalog-busca';
    buscaEl.autocomplete = 'off';
    buscaEl.placeholder = t('catalog.search.placeholder');
    buscaEl.setAttribute('aria-label', t('catalog.search.label'));
    buscaEl.dataset.catalogSearch = '';
    buscaEl.value = inicial.busca ?? '';

    const camposAtivos = new Set(Object.keys(inicial.facetas));
    const botaoFiltros = el(doc, 'button', 'catalog-filter-toggle', t('catalog.filters'));
    botaoFiltros.type = 'button';
    botaoFiltros.dataset.catalogFilterToggle = '';
    botaoFiltros.setAttribute('aria-expanded', 'false');
    const menuFiltros = el(doc, 'aside', 'catalog-filter-menu');
    menuFiltros.dataset.catalogFilterMenu = '';
    menuFiltros.setAttribute('aria-label', t('catalog.filters.choose'));
    menuFiltros.hidden = true;
    const buscaCampo = doc.createElement('input');
    buscaCampo.type = 'search';
    buscaCampo.className = 'catalog-filter-menu__search';
    buscaCampo.placeholder = t('catalog.filters.search');
    buscaCampo.setAttribute('aria-label', t('catalog.filters.search'));
    const listaCampos = el(doc, 'div', 'catalog-filter-menu__fields');
    listaCampos.dataset.catalogFilterFields = '';
    menuFiltros.append(buscaCampo, listaCampos);

    const limpar = el(doc, 'button', 'catalog-limpar', t('catalog.clear'));
    limpar.type = 'button';
    limpar.dataset.catalogClear = '';

    const contagem = el(doc, 'p', 'count', t('catalog.count', { n: 0, m: M }));
    contagem.dataset.catalogCount = '';
    contagem.setAttribute('role', 'status');

    // An arrow on the sidebar edge: CSS draws it, the label says what it does.
    const botaoSidebar = el(doc, 'button', 'catalog-sidebar-toggle');
    botaoSidebar.type = 'button';
    botaoSidebar.dataset.catalogSidebarToggle = '';
    const rotularSidebar = (recolhida: boolean): void => {
      const rotulo = t(recolhida ? 'catalog.sidebar.expand' : 'catalog.sidebar.collapse');
      botaoSidebar.setAttribute('aria-label', rotulo);
      botaoSidebar.title = rotulo;
      botaoSidebar.setAttribute('aria-expanded', String(!recolhida));
    };
    rotularSidebar(false);

    const controles = el(doc, 'div', 'catalog-controls');
    controles.append(buscaEl, limpar, contagem, botaoFiltros);

    // Facetas: one <details> per Faceta, values rendered lazily on the first open (some Facetas have 400+ values).
    const painel = el(doc, 'div', 'catalog-active-filters');
    painel.dataset.catalogFacets = '';
    painel.setAttribute('aria-label', t('catalog.facets.label'));
    menuFiltros.insertBefore(painel, listaCampos);
    const detalhes = new Map<string, HTMLDetailsElement>();
    const badges = new Map<string, HTMLElement>();
    const abertos = new Map<string, Array<{ input: HTMLInputElement; contagem: HTMLElement; valor: string }>>();
    let ultimo: { estado: EstadoDoCatalogo; resultado: ResultadoDoFiltro } | undefined;

    // The published order is the declared one (lib/facets/declaradas.ts).
    const facetasOrdenadas = modelo.facetas;
    const rotuloFaceta = (f: FacetaDoCatalogo): string => {
      if (t.has(f.rotuloChaveI18n)) return t(f.rotuloChaveI18n);
      if (t.has(`f.${f.campo}`)) return t(`f.${f.campo}`);
      return textoDoCampo(f.campo);
    };
    // Names of id values (categories, roles, collections...) come with the published facets.
    const nomes = engine.nomesDeValores;
    const rotuloValor = (campo: string, valor: string): string => {
      const nome = nomes.get(`${campo}:${valor}`);
      if (nome) return nome;
      if (t.has(`facet.valor.${valor}`)) return t(`facet.valor.${valor}`);
      if (campo === campoDeTipo && t.has(`tipo.${valor}`)) return t(`tipo.${valor}`);
      const chavePreco = `catalog.price.${valor}`;
      if (campo === 'faixaPreco' && t.has(chavePreco)) return t(chavePreco);
      return valor.replace(/[_-]+/g, ' ');
    };
    const caixasDeCampo = new Map<string, HTMLInputElement>();
    /** Dimensions with fewer than two values in the current result, and nothing selected: they offer no choice. */
    const semEscolha = new Set<string>();
    const atualizarMenuDeCampos = (): void => {
      const query = buscaCampo.value.trim().toLocaleLowerCase();
      for (const f of facetasOrdenadas) {
        const label = caixasDeCampo.get(f.campo)?.closest<HTMLElement>('label');
        if (label) label.hidden = semEscolha.has(f.campo) || (!!query && !`${rotuloFaceta(f)} ${f.campo}`.toLocaleLowerCase().includes(query));
      }
    };
    for (const f of facetasOrdenadas) {
      const label = el(doc, 'label', 'catalog-filter-menu__option');
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.dataset.catalogFilterField = f.campo;
      input.checked = camposAtivos.has(f.campo);
      label.append(input, el(doc, 'span', undefined, rotuloFaceta(f)));
      listaCampos.append(label);
      caixasDeCampo.set(f.campo, input);
    }

    function criarDetalheFaceta(f: FacetaDoCatalogo): HTMLDetailsElement {
      const det = doc.createElement('details');
      det.className = 'catalog-facet';
      det.dataset.campo = f.campo;
      const sum = el(doc, 'summary', 'catalog-facet__summary');
      sum.append(el(doc, 'span', 'catalog-facet__rotulo', rotuloFaceta(f)));
      sum.append(' ', el(doc, 'span', 'count', t('catalog.facet.valores', { n: f.valores.length })));
      const badge = el(doc, 'span', 'count badge-strong', t('catalog.facet.selecionados', { n: 0 }));
      badge.hidden = true;
      sum.append(' ', badge);
      badges.set(f.campo, badge);
      det.append(sum);
      det.addEventListener('toggle', () => {
        if (det.open && !abertos.has(f.campo)) montarValores(f, det);
      });
      detalhes.set(f.campo, det);
      return det;
    }

    function sincronizarCamposAtivos(estado: EstadoDoCatalogo, incluirEstado = false): void {
      if (incluirEstado) for (const campo of Object.keys(estado.facetas)) camposAtivos.add(campo);
      for (const f of facetasOrdenadas) {
        const ativo = camposAtivos.has(f.campo);
        const checkbox = caixasDeCampo.get(f.campo);
        if (checkbox) checkbox.checked = ativo;
        const existente = detalhes.get(f.campo);
        if (ativo && !existente) {
          const det = criarDetalheFaceta(f);
          painel.append(det);
          if (ultimo) atualizarFaceta(f, ultimo.estado, ultimo.resultado);
          if ((estado.facetas[f.campo]?.length ?? 0) > 0) {
            det.open = true;
            montarValores(f, det);
          }
        } else if (!ativo && existente) {
          existente.remove();
          detalhes.delete(f.campo);
          badges.delete(f.campo);
          abertos.delete(f.campo);
        }
      }
    }

    function alterarCampoAtivo(campo: string, ativo: boolean): void {
      if (ativo) {
        camposAtivos.add(campo);
        sincronizarCamposAtivos(lerDaUrl(modelo, win));
        return;
      }
      camposAtivos.delete(campo);
      const atual = lerDaUrl(modelo, win);
      if (atual.facetas[campo]?.length) {
        const facetas = { ...atual.facetas };
        delete facetas[campo];
        for (const valor of atual.facetas[campo] ?? []) retirarDaPilha({ campo, valor });
        desenhar(atualizarEstado(modelo, { facetas }, 'push', win));
      }
      sincronizarCamposAtivos(lerDaUrl(modelo, win));
    }

    function montarValores(f: FacetaDoCatalogo, det: HTMLDetailsElement): void {
      if (abertos.has(f.campo)) return;
      const ul = el(doc, 'ul', 'catalog-facet__valores');
      const entradas: Array<{ input: HTMLInputElement; contagem: HTMLElement; valor: string }> = [];
      for (const v of f.valores) {
        const label = el(doc, 'label', 'catalog-facet__opcao');
        const input = doc.createElement('input');
        input.type = 'checkbox';
        input.dataset.catalogValor = '';
        input.dataset.campo = f.campo;
        input.dataset.valor = v;
        const rotulo = rotuloValor(f.campo, v);
        const contagem = el(doc, 'span', 'count', String(f.contagens.get(v) ?? 0));
        contagem.dataset.contagem = '';
        label.append(input, el(doc, 'span', undefined, rotulo), contagem);
        const li = el(doc, 'li');
        li.append(label);
        ul.append(li);
        entradas.push({ input, contagem, valor: v });
        input.addEventListener('change', () => alternarValor(f.campo, v, input.checked));
      }
      det.append(ul);
      abertos.set(f.campo, entradas);
      if (ultimo) atualizarFaceta(f, ultimo.estado, ultimo.resultado);
    }

    // The list, the "nenhum item" state and the sentinel of the incremental window.
    const lista = el(doc, 'ul', 'catalog-lista');
    lista.dataset.catalogList = '';

    const vazio = el(doc, 'p', 'catalog-vazio');
    vazio.dataset.catalogEmpty = '';
    vazio.hidden = true;
    vazio.append(el(doc, 'span', undefined, t('catalog.empty')));
    const desfazer = el(doc, 'button', 'catalog-desfazer', t('catalog.empty.undo'));
    desfazer.type = 'button';
    desfazer.dataset.catalogUndo = '';
    desfazer.hidden = true;
    vazio.append(desfazer);

    const sentinela = el(doc, 'div', 'catalog-sentinela');
    sentinela.dataset.catalogSentinel = '';
    sentinela.hidden = true;

    const sidebar = el(doc, 'aside', 'catalog-sidebar');
    sidebar.dataset.catalogSidebar = '';
    sidebar.setAttribute('aria-label', t('catalog.categories.label'));
    sidebar.append(el(doc, 'h2', 'catalog-sidebar__heading', t('catalog.categories.title')));
    const gruposSidebar = el(doc, 'nav', 'catalog-sidebar__groups');
    gruposSidebar.dataset.catalogCategoryGroups = '';
    sidebar.append(gruposSidebar);
    const categorias = [...engine.itens.values()].filter((item) => item.tipo === 'categoria');
    const categoriasPorGrupo = new Map<string, ItemDoCatalogo[]>();
    for (const categoria of categorias) {
      const grupo = categoria.grupo || t('catalog.categories.other');
      (categoriasPorGrupo.get(grupo) ?? categoriasPorGrupo.set(grupo, []).get(grupo)!).push(categoria);
    }
    for (const [grupo, itens] of categoriasPorGrupo) {
      const details = doc.createElement('details');
      details.className = 'catalog-sidebar__group';
      const summary = el(doc, 'summary', undefined, grupo);
      summary.append(' ', el(doc, 'span', 'catalog-sidebar__group-count', String(itens.length)));
      const ul = el(doc, 'ul', 'catalog-sidebar__category-list');
      for (const categoria of itens) {
        const li = el(doc, 'li');
        const b = el(doc, 'button', 'catalog-sidebar__category', categoria.nome);
        b.type = 'button';
        b.dataset.catalogCategory = categoria.id;
        b.setAttribute('aria-pressed', String((inicial.facetas.categorias ?? []).includes(categoria.id)));
        const count = engine.contexto.indice.valores.get('categorias')?.get(categoria.id)?.size ?? 0;
        b.append(' ', el(doc, 'span', 'catalog-sidebar__category-count', String(count)));
        li.append(b);
        ul.append(li);
      }
      details.append(summary, ul);
      if (gruposSidebar.childElementCount === 0 || itens.some((x) => (inicial.facetas.categorias ?? []).includes(x.id))) details.open = true;
      gruposSidebar.append(details);
    }

    const layout = el(doc, 'div', 'catalog-layout');
    layout.dataset.catalogLayout = '';
    const principal = el(doc, 'section', 'catalog-main');
    principal.dataset.catalogMain = '';
    const detalheCategoria = el(doc, 'section', 'catalog-category-detail');
    detalheCategoria.dataset.catalogCategoryDetail = '';
    detalheCategoria.hidden = true;
    const tituloResultados = el(doc, 'h2', 'catalog-results-heading', t('catalog.results.title'));
    tituloResultados.dataset.catalogResultsHeading = '';
    // With a category selected the full list is folded under "Demais ferramentas"; use cases get their own fold.
    const demais = doc.createElement('details');
    demais.className = 'catalog-dobra';
    demais.dataset.catalogDemais = '';
    const demaisTitulo = el(doc, 'summary', undefined, t('catalog.others'));
    demais.append(demaisTitulo);
    const usos = doc.createElement('details');
    usos.className = 'catalog-dobra';
    usos.dataset.catalogUsos = '';
    const usosTitulo = el(doc, 'summary', undefined, t('catalog.usecases'));
    const usosLista = el(doc, 'ul', 'catalog-usos');
    usos.append(usosTitulo, usosLista);
    const dobraComLista = (marca: string): { dobra: HTMLDetailsElement; titulo: HTMLElement; ul: HTMLUListElement } => {
      const dobra = doc.createElement('details');
      dobra.className = 'catalog-dobra';
      dobra.dataset[marca] = '';
      dobra.hidden = true;
      const titulo = el(doc, 'summary');
      const ul = el(doc, 'ul', 'catalog-lista');
      dobra.append(titulo, ul);
      return { dobra, titulo, ul };
    };
    const guias = dobraComLista('catalogGuias');
    const outros = dobraComLista('catalogOutros');
    const resultados = el(doc, 'div', 'catalog-results');
    resultados.append(lista, sentinela);
    principal.append(detalheCategoria, tituloResultados, resultados, demais, guias.dobra, outros.dobra, usos, vazio);
    // The sidebar starts at the top, level with the Area heading, which moves into the results column.
    const lateral = el(doc, 'div', 'catalog-lateral');
    lateral.append(botaoSidebar, sidebar);
    const coluna = el(doc, 'div', 'catalog-coluna');
    const cabecalhoDaArea = raiz.parentElement?.querySelector<HTMLElement>(':scope > header.entity-head') ?? undefined;
    if (cabecalhoDaArea) coluna.append(cabecalhoDaArea);
    coluna.append(controles, principal);
    layout.append(lateral, coluna);

    raiz.classList.add('catalog-app');
    raiz.dataset.catalogTotal = String(M);
    const modal = doc.createElement('dialog');
    modal.className = 'catalog-modal';
    modal.dataset.catalogModal = '';
    raiz.replaceChildren(layout, menuFiltros, modal);
    if (win.matchMedia?.('(max-width: 80rem)').matches) {
      raiz.classList.add('catalog-sidebar-collapsed');
      rotularSidebar(true);
    }

    // With the island running, the static groups are redundant: hide them (destruir restores them, and a failed load
    // never reaches this point, so the no-JavaScript fallback keeps working).
    const escondidos: HTMLElement[] = [];
    const artigo = raiz.parentElement;
    if (artigo) {
      for (const g of artigo.querySelectorAll<HTMLElement>('section.area-group')) {
        if (g.hidden) continue;
        g.hidden = true;
        escondidos.push(g);
      }
    }

    let janela = JANELA;
    let observador: IntersectionObserver | undefined;
    if (typeof win.IntersectionObserver === 'function') {
      observador = new win.IntersectionObserver(
        (entradas) => {
          if (!vivo || !ultimo || !entradas.some((e) => e.isIntersecting)) return;
          janela += JANELA;
          desenharLista(ultimo.resultado.ids);
        },
        { rootMargin: '600px' },
      );
      observador.observe(sentinela);
    }

    const precoDe = (preco: number | string | undefined, contratos: string[]): string => {
      if (contratos.some((x) => ['free', 'open-source', 'gratuito'].includes(x))) return t('catalog.free');
      if (typeof preco === 'number') return `US$ ${preco.toLocaleString(locale, { maximumFractionDigits: 4 })}`;
      return typeof preco === 'string' ? t('unverified') : '';
    };

    function itemLi(item: ItemDoCatalogo): HTMLLIElement {
      const li = el(doc, 'li');
      li.dataset.itemId = item.id;
      const a = el(doc, 'a', undefined, item.nome);
      a.href = item.url;
      a.dataset.catalogOpen = item.id;
      li.append(a, ' ', el(doc, 'span', 'badge', t.has(`tipo.${item.tipo}`) ? t(`tipo.${item.tipo}`) : item.tipo));
      const texto = item.resumo || item.descricao;
      if (texto) li.append(el(doc, 'span', 'muted', texto.length > 160 ? `${texto.slice(0, 157)}...` : texto));
      return li;
    }

    const secaoDoModal = (titulo: string, refs: Array<{ nome: string; url?: string }> | undefined): HTMLElement | undefined => {
      if (!refs?.length) return undefined;
      const secao = el(doc, 'section');
      const ul = el(doc, 'ul', 'catalog-modal__lista');
      for (const r of refs) {
        const li = el(doc, 'li');
        if (r.url) {
          const a = el(doc, 'a', undefined, r.nome);
          a.href = r.url;
          li.append(a);
        } else li.textContent = r.nome;
        ul.append(li);
      }
      secao.append(el(doc, 'h3', undefined, titulo), ul);
      return secao;
    };

    function abrirModal(id: string, opcao?: NonNullable<ItemDoCatalogo['faixas']>['maisBarata'][number]): void {
      const item = engine.itens.get(id);
      const nome = item?.nome ?? opcao?.nome;
      if (!nome) return;
      const fechar = el(doc, 'button', 'catalog-modal__fechar', t('catalog.modal.close'));
      fechar.type = 'button';
      fechar.addEventListener('click', () => modal.close?.());
      const titulo = el(doc, 'h2', undefined, nome);
      titulo.id = 'catalog-modal-titulo';
      modal.setAttribute('aria-labelledby', titulo.id);
      const partes: Node[] = [fechar, titulo];
      const empresa = item?.detalhe?.empresa ?? opcao?.empresa;
      if (empresa) partes.push(el(doc, 'p', 'catalog-modal__empresa', empresa));
      const texto = opcao?.resumo || item?.resumo || item?.descricao;
      partes.push(el(doc, 'p', undefined, texto || t('catalog.modal.nodescription')));
      for (const s of [
        secaoDoModal(t('catalog.usecases'), item?.detalhe?.casosDeUso),
        secaoDoModal(t('catalog.features'), item?.detalhe?.funcionalidades),
        secaoDoModal(t('catalog.alternatives'), item?.detalhe?.alternativas),
        secaoDoModal(
          t('catalog.shortcuts.label'),
          (item?.atalhos ?? opcao?.atalhos)?.filter((x) => x.tipo !== 'empresa'),
        ),
      ])
        if (s) partes.push(s);
      const facetas = opcao?.facetas ?? item?.facetas;
      if (facetas) partes.push(opcoesDeFacetas(facetas));
      const url = item?.url ?? opcao?.url ?? opcao?.urlExterna;
      if (url) {
        const a = el(doc, 'a', 'catalog-modal__abrir', t(item?.url || opcao?.url ? 'catalog.modal.open' : 'catalog.modal.external'));
        a.href = url;
        if (!item?.url && !opcao?.url) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        partes.push(a);
      }
      modal.replaceChildren(...partes);
      if (!modal.open) modal.showModal?.();
    }

    const opcoesPorId = new Map<string, NonNullable<ItemDoCatalogo['faixas']>['maisBarata'][number]>();

    // Plain click opens the summary modal; modified clicks keep the browser behaviour (new tab).
    const aoAbrir = (ev: MouseEvent): void => {
      const alvo = (ev.target as Element).closest<HTMLElement>('[data-catalog-open]');
      if (!alvo || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      const id = alvo.dataset.catalogOpen!;
      abrirModal(id, opcoesPorId.get(id));
    };
    principal.addEventListener('click', aoAbrir);
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) modal.close?.();
      else if ((ev.target as Element).closest('[data-catalog-quick-filter]')) {
        modal.close?.();
        aoClicarChip(ev);
      }
    });

    const atalhosDo = (host: HTMLElement, atalhos: ItemDoCatalogo['atalhos']): void => {
      if (!atalhos?.length) return;
      const nav = el(doc, 'nav', 'catalog-shortcuts');
      nav.setAttribute('aria-label', t('catalog.shortcuts.label'));
      for (const shortcut of atalhos) {
        const a = el(doc, 'a', `catalog-shortcut catalog-shortcut--${shortcut.tipo}`, shortcut.nome);
        a.href = shortcut.url;
        a.dataset.catalogShortcut = shortcut.tipo;
        nav.append(a);
      }
      host.append(nav);
    };

    const valorPill = (host: HTMLElement, campo: string, valor: string): void => {
      const label = rotuloValor(campo, valor);
      const b = el(doc, 'button', 'catalog-chip catalog-chip--filter', label);
      b.type = 'button';
      b.dataset.catalogQuickFilter = campo;
      b.dataset.valor = valor;
      const definicao = modelo.facetas.find((f) => f.campo === campo);
      b.setAttribute('aria-label', t('catalog.filter.add', { field: definicao ? rotuloFaceta(definicao) : textoDoCampo(campo), value: label }));
      host.append(b);
    };

    const opcoesDeFacetas = (facetas: Record<string, string[]>): HTMLElement => {
      const chips = el(doc, 'div', 'catalog-card__chips');
      for (const campo of ['plataformas', 'linguagens', 'porte', 'segmentos', 'modeloContratacao']) {
        for (const valor of facetas[campo] ?? []) valorPill(chips, campo, valor);
      }
      return chips;
    };

    const cardDeRecomendacao = (opcao: NonNullable<ItemDoCatalogo['faixas']>['maisBarata'][number], essenciais: Set<string>): HTMLElement => {
      opcoesPorId.set(opcao.id, opcao);
      const item = engine.itens.get(opcao.id);
      const card = el(doc, 'button', 'catalog-recommendation-card');
      card.type = 'button';
      card.dataset.recommendationId = opcao.id;
      card.dataset.catalogOpen = opcao.id;
      const linhaTopo = el(doc, 'span', 'catalog-recommendation-card__top');
      linhaTopo.append(el(doc, 'strong', 'catalog-recommendation-card__name', opcao.nome));
      if (essenciais.has(opcao.id)) linhaTopo.append(el(doc, 'span', 'catalog-essential', `★ ${t('catalog.essential')}`));
      const preco = precoDe(opcao.preco, opcao.facetas.modeloContratacao ?? []);
      if (preco) linhaTopo.append(el(doc, 'span', 'catalog-price', preco));
      card.append(linhaTopo);
      if (opcao.empresa) card.append(el(doc, 'span', 'catalog-recommendation-card__company', opcao.empresa));
      const texto = opcao.resumo || item?.resumo || item?.descricao;
      if (texto) card.append(el(doc, 'span', 'catalog-recommendation-card__text', texto));
      return card;
    };

    function renderizarCategoria(estado: EstadoDoCatalogo): ItemDoCatalogo | undefined {
      const selecionadas = estado.facetas.categorias ?? [];
      const categoria = selecionadas.length === 1 ? engine.itens.get(selecionadas[0] as string) : undefined;
      const valida = categoria?.tipo === 'categoria' ? categoria : undefined;
      detalheCategoria.hidden = !valida;
      for (const b of sidebar.querySelectorAll<HTMLButtonElement>('[data-catalog-category]')) {
        const ativa = !!valida && b.dataset.catalogCategory === valida.id;
        b.setAttribute('aria-pressed', String(ativa));
        if (ativa) b.closest('details')?.setAttribute('open', '');
      }
      if (!valida) return undefined;

      detalheCategoria.replaceChildren();
      const cabecalho = el(doc, 'header', 'catalog-category-head');
      const grupo = valida.grupo ? el(doc, 'p', 'catalog-category-head__group', valida.grupo) : undefined;
      if (grupo) cabecalho.append(grupo);
      cabecalho.append(el(doc, 'h2', undefined, valida.nome));
      if (valida.descricao) cabecalho.append(el(doc, 'p', 'catalog-category-head__description', valida.descricao));
      atalhosDo(cabecalho, valida.atalhos);
      detalheCategoria.append(cabecalho);

      const faixas = valida.faixas;
      const lanes = el(doc, 'div', 'catalog-tiers');
      lanes.dataset.catalogTiers = '';
      const essenciais = new Set(faixas?.essenciais ?? []);
      const definicoes = [
        ['maisBarata', 'catalog.tier.cheapest'],
        ['custoBeneficio', 'catalog.tier.value'],
        ['qualidadeMaxima', 'catalog.tier.quality'],
      ] as const;
      for (const [campo, chave] of definicoes) {
        const coluna = el(doc, 'section', `catalog-tier catalog-tier--${campo}`);
        coluna.dataset.catalogTier = campo;
        coluna.append(el(doc, 'h3', undefined, t(chave)));
        const cards = faixas?.[campo] ?? [];
        if (cards.length) {
          for (const opcao of cards) coluna.append(cardDeRecomendacao(opcao, essenciais));
        } else coluna.append(el(doc, 'p', 'catalog-tier__empty', t('catalog.tier.empty')));
        lanes.append(coluna);
      }
      detalheCategoria.append(lanes);
      return valida;
    }

    function selecionarCategoria(id: string): void {
      camposAtivos.add('categorias');
      sincronizarCamposAtivos(lerDaUrl(modelo, win));
      const atual = lerDaUrl(modelo, win);
      const facetas = { ...atual.facetas, categorias: [id] };
      aplicados.push({ campo: 'categorias', valor: id });
      desenhar(atualizarEstado(modelo, { facetas }, 'push', win));
    }

    const aoClicarSidebar = (ev: Event): void => {
      const b = (ev.target as Element).closest<HTMLButtonElement>('[data-catalog-category]');
      if (b?.dataset.catalogCategory) selecionarCategoria(b.dataset.catalogCategory);
    };
    sidebar.addEventListener('click', aoClicarSidebar);

    const aoClicarChip = (ev: Event): void => {
      const b = (ev.target as Element).closest<HTMLButtonElement>('[data-catalog-quick-filter]');
      const campo = b?.dataset.catalogQuickFilter;
      const valor = b?.dataset.valor;
      if (!campo || !valor) return;
      if (!camposAtivos.has(campo)) {
        camposAtivos.add(campo);
        sincronizarCamposAtivos(lerDaUrl(modelo, win));
      }
      const ativos = new Set(lerDaUrl(modelo, win).facetas[campo] ?? []);
      alternarValor(campo, valor, !ativos.has(valor));
    };
    detalheCategoria.addEventListener('click', aoClicarChip);

    const aoClicarCampo = (ev: Event): void => {
      const input = (ev.target as Element).closest<HTMLInputElement>('[data-catalog-filter-field]');
      if (input?.dataset.catalogFilterField) alterarCampoAtivo(input.dataset.catalogFilterField, input.checked);
    };
    listaCampos.addEventListener('change', aoClicarCampo);
    const aoBuscarCampo = (): void => atualizarMenuDeCampos();
    buscaCampo.addEventListener('input', aoBuscarCampo);

    const aoToggleFiltros = (): void => {
      menuFiltros.hidden = !menuFiltros.hidden;
      botaoFiltros.setAttribute('aria-expanded', String(!menuFiltros.hidden));
      if (!menuFiltros.hidden) buscaCampo.focus();
    };
    botaoFiltros.addEventListener('click', aoToggleFiltros);
    const aoToggleSidebar = (): void => {
      rotularSidebar(raiz.classList.toggle('catalog-sidebar-collapsed'));
    };
    botaoSidebar.addEventListener('click', aoToggleSidebar);

    function desenharLista(ids: readonly string[]): void {
      const mostrar = observador ? ids.slice(0, janela) : ids;
      const fragmento = doc.createDocumentFragment();
      for (const id of mostrar) {
        const item = engine.itens.get(id);
        if (item) fragmento.append(itemLi(item));
      }
      lista.replaceChildren(fragmento);
      sentinela.hidden = !observador || ids.length <= janela;
    }

    function atualizarFaceta(f: FacetaDoCatalogo, estado: EstadoDoCatalogo, resultado: ResultadoDoFiltro): void {
      const det = detalhes.get(f.campo);
      if (!det) return;
      // Requirement 11.10: a Faceta the selected tipo does not have is disabled (and the engine ignores its Filtro).
      const aplicavel = resultado.facetas.find((e) => e.campo === f.campo)?.aplicavel !== false;
      det.classList.toggle(CLASSE_INATIVA, !aplicavel);
      det.setAttribute('aria-disabled', String(!aplicavel));
      const n = estado.facetas[f.campo]?.length ?? 0;
      const badge = badges.get(f.campo)!;
      badge.hidden = n === 0;
      if (n) badge.textContent = t('catalog.facet.selecionados', { n });
      const entradas = abertos.get(f.campo);
      if (!entradas) return;
      const marcados = new Set(aplicavel ? (estado.facetas[f.campo] ?? []) : []);
      for (const { input, contagem, valor } of entradas) {
        input.disabled = !aplicavel;
        input.checked = marcados.has(valor);
        contagem.textContent = aplicavel ? String(resultado.contagens.get(f.campo)?.get(valor) ?? 0) : '—';
      }
    }

    /** The last applied Filtro that is still active (Requirement 11.11): the "nenhum item" state offers to remove it. */
    function ajustarDesfazer(estado: EstadoDoCatalogo): void {
      for (let i = aplicados.length - 1; i >= 0; i--) {
        const a = aplicados[i];
        const ativo = a.busca !== undefined ? !!estado.busca : (estado.facetas[a.campo ?? ''] ?? []).includes(a.valor ?? '');
        if (!ativo) {
          aplicados.splice(i, 1); // self-healing: Back/Forward can leave stale entries behind
          continue;
        }
        desfazer.dataset.undoBusca = a.busca !== undefined ? '1' : '';
        desfazer.dataset.undoCampo = a.campo ?? '';
        desfazer.dataset.undoValor = a.busca ?? a.valor ?? '';
        desfazer.hidden = false;
        return;
      }
      desfazer.hidden = true;
    }

    /** Category view: the list goes inside "Demais ferramentas" and the use cases of its items get a fold of their own. */
    function organizar(categoria: ItemDoCatalogo | undefined, todos: readonly string[]): void {
      // What already appears in a tier is not repeated under "Demais".
      const nasFaixas = new Set(
        categoria?.faixas ? [...categoria.faixas.maisBarata, ...categoria.faixas.custoBeneficio, ...categoria.faixas.qualidadeMaxima].map((o) => o.id) : [],
      );
      const ids = todos.filter((id) => !nasFaixas.has(id) && id !== categoria?.id);
      const tipoDe = (id: string): string => engine.itens.get(id)?.tipo ?? '';
      const ferramentas = ids.filter((id) => tipoDe(id) === 'ferramenta');
      if (categoria) {
        desenharLista(ferramentas);
        demais.append(resultados);
        demaisTitulo.textContent = `${t('catalog.others')} (${ferramentas.length})`;
      } else principal.insertBefore(resultados, demais);
      demais.hidden = !categoria || ferramentas.length === 0;
      tituloResultados.hidden = !!categoria;
      const preencher = (alvo: ReturnType<typeof dobraComLista>, chave: string, lista_: string[]): void => {
        alvo.dobra.hidden = !categoria || lista_.length === 0;
        alvo.titulo.textContent = `${t(chave)} (${lista_.length})`;
        alvo.ul.replaceChildren(...(categoria ? lista_ : []).map((id) => itemLi(engine.itens.get(id)!)));
      };
      preencher(
        guias,
        'catalog.guides',
        ids.filter((id) => tipoDe(id) === 'guia-pratico'),
      );
      preencher(
        outros,
        'catalog.otherContent',
        ids.filter((id) => !['ferramenta', 'guia-pratico'].includes(tipoDe(id))),
      );
      const casos = new Map<string, { nome: string; url?: string; ferramentas: string[] }>();
      if (categoria)
        for (const id of todos) {
          const item = engine.itens.get(id);
          for (const c of item?.detalhe?.casosDeUso ?? []) {
            const atual = casos.get(c.nome) ?? casos.set(c.nome, { ...c, ferramentas: [] }).get(c.nome)!;
            atual.ferramentas.push(item!.nome);
          }
        }
      usos.hidden = casos.size === 0;
      usosTitulo.textContent = `${t('catalog.usecases')} (${casos.size})`;
      usosLista.replaceChildren(
        ...[...casos.values()]
          .sort((a, b) => a.nome.localeCompare(b.nome))
          .map((c) => {
            const li = el(doc, 'li');
            const nome = c.url ? el(doc, 'a', undefined, c.nome) : el(doc, 'strong', undefined, c.nome);
            if (c.url) (nome as HTMLAnchorElement).href = c.url;
            li.append(nome, el(doc, 'span', 'muted', c.ferramentas.join(', ')));
            return li;
          }),
      );
    }

    function desenhar(estado: EstadoDoCatalogo): void {
      const resultado = filtrar(engine.contexto, { facetas: estado.facetas, busca: estado.busca });
      ultimo = { estado, resultado };
      sincronizarCamposAtivos(estado, true);
      raiz.dataset.catalogResultado = String(resultado.ids.length);
      // "N de M": the Filters change N, never M (Requirement 11.7).
      contagem.textContent = t('catalog.count', { n: resultado.ids.length, m: M });
      limpar.hidden = !estado.busca && Object.keys(estado.facetas).length === 0;
      const categoria = renderizarCategoria(estado);
      // Tela inicial (sem busca nem Filtro): só os essenciais. Quem busca ou filtra vê todo o resultado.
      const inicio = !estado.busca && Object.keys(estado.facetas).length === 0;
      const idsParaMostrar = inicio ? filtrarEssenciais(resultado.ids) : resultado.ids;
      tituloResultados.textContent = categoria ? t('catalog.results.inCategory', { name: categoria.nome }) : t('catalog.results.title');
      janela = JANELA;
      desenharLista(idsParaMostrar);
      organizar(categoria, idsParaMostrar);
      semEscolha.clear();
      for (const f of modelo.facetas) {
        const comItens = f.valores.filter((v) => (resultado.contagens.get(f.campo)?.get(v) ?? 0) > 0).length;
        if (comItens < 2 && !estado.facetas[f.campo]?.length) semEscolha.add(f.campo);
        atualizarFaceta(f, estado, resultado);
        const det = detalhes.get(f.campo);
        if (det) det.hidden = semEscolha.has(f.campo);
      }
      atualizarMenuDeCampos();
      vazio.hidden = idsParaMostrar.length > 0;
      if (idsParaMostrar.length === 0) ajustarDesfazer(estado);
      raiz.dispatchEvent(new CustomEvent('catalog:estado', { detail: { resultado: idsParaMostrar.length, total: M } }));
    }

    /** Itens marcados como essenciais em alguma categoria. Sem nenhum essencial declarado, devolve a lista inteira. */
    function filtrarEssenciais(ids: string[]): string[] {
      const essenciais = new Set<string>();
      for (const item of engine.itens.values()) {
        if (item.tipo === 'categoria' && item.faixas) {
          for (const id of item.faixas.essenciais ?? []) essenciais.add(id);
        }
      }
      return essenciais.size ? ids.filter((id) => essenciais.has(id)) : [...ids];
    }

    function retirarDaPilha(alvo: FiltroAplicado): void {
      const i = aplicados.map(chaveDo).lastIndexOf(chaveDo(alvo));
      if (i >= 0) aplicados.splice(i, 1);
    }

    /** Toggling a valor: OU inside the Faceta, a push to `history`, and the undo stack mirrors add/remove. */
    function alternarValor(campo: string, valor: string, marcado: boolean): void {
      if (!vivo) return;
      if (marcado && !camposAtivos.has(campo)) {
        camposAtivos.add(campo);
        sincronizarCamposAtivos(lerDaUrl(modelo, win));
      }
      const atual = lerDaUrl(modelo, win);
      const atuais = new Set(atual.facetas[campo] ?? []);
      const mudou = marcado ? !atuais.has(valor) && atuais.add(valor) : atuais.delete(valor);
      if (!mudou) return;
      if (marcado) aplicados.push({ campo, valor });
      else retirarDaPilha({ campo, valor });
      const facetas: Record<string, readonly string[]> = { ...atual.facetas };
      if (atuais.size) facetas[campo] = [...atuais];
      else delete facetas[campo];
      desenhar(atualizarEstado(modelo, { facetas }, 'push', win));
    }

    // Busca (Decisão B1: substring over id, nome, descricao and exemplo, case- and accent-insensitive). The first
    // keystroke and the clearing push (Back steps over them); refining a busca replaces the current entry, so Back
    // returns to before the busca started instead of walking through every keystroke.
    let tempo = 0;
    const atraso = config.atrasoDaBusca ?? ATRASO_PADRAO;
    const aoBuscar = (): void => {
      clearTimeout(tempo);
      tempo = win.setTimeout(() => {
        if (!vivo) return;
        const q = buscaEl.value.trim();
        const atual = lerDaUrl(modelo, win);
        if ((atual.busca ?? '') === q) return;
        if (q && !atual.busca) aplicados.push({ busca: q });
        else if (!q && atual.busca) retirarDaPilha({ busca: atual.busca });
        const modo = q && atual.busca ? 'replace' : 'push';
        desenhar(atualizarEstado(modelo, { busca: q || undefined }, modo, win));
      }, atraso);
    };
    buscaEl.addEventListener('input', aoBuscar);

    const aoLimpar = (): void => {
      if (!vivo) return;
      buscaEl.value = '';
      aplicados.length = 0;
      desenhar(atualizarEstado(modelo, { busca: undefined, facetas: {} }, 'push', win));
    };
    limpar.addEventListener('click', aoLimpar);

    const aoDesfazer = (): void => {
      if (!vivo) return;
      if (desfazer.dataset.undoBusca === '1') {
        const busca = desfazer.dataset.undoValor;
        buscaEl.value = '';
        if (busca) retirarDaPilha({ busca });
        desenhar(atualizarEstado(modelo, { busca: undefined }, 'push', win));
        return;
      }
      const campo = desfazer.dataset.undoCampo;
      const valor = desfazer.dataset.undoValor;
      if (campo && valor) alternarValor(campo, valor, false);
    };
    desfazer.addEventListener('click', aoDesfazer);

    // Back/Forward: the URL state changed without a navigation; re-render from the fragment.
    const aoMudarEstado = (): void => {
      if (!vivo) return;
      const estado = lerDaUrl(modelo, win);
      buscaEl.value = estado.busca ?? '';
      desenhar(estado);
    };
    win.addEventListener('popstate', aoMudarEstado);

    montada = {
      destruir() {
        vivo = false;
        clearTimeout(tempo);
        observador?.disconnect();
        buscaEl.removeEventListener('input', aoBuscar);
        buscaCampo.removeEventListener('input', aoBuscarCampo);
        listaCampos.removeEventListener('change', aoClicarCampo);
        botaoFiltros.removeEventListener('click', aoToggleFiltros);
        botaoSidebar.removeEventListener('click', aoToggleSidebar);
        sidebar.removeEventListener('click', aoClicarSidebar);
        detalheCategoria.removeEventListener('click', aoClicarChip);
        principal.removeEventListener('click', aoAbrir);
        if (modal.open) modal.close?.();
        limpar.removeEventListener('click', aoLimpar);
        desfazer.removeEventListener('click', aoDesfazer);
        win.removeEventListener('popstate', aoMudarEstado);
        // The page returns to what the server rendered: the island hides, the static groups come back.
        if (cabecalhoDaArea) raiz.before(cabecalhoDaArea);
        raiz.hidden = true;
        raiz.classList.remove('catalog-app', 'catalog-sidebar-collapsed');
        delete raiz.dataset.catalogTotal;
        delete raiz.dataset.catalogResultado;
        for (const g of escondidos) g.hidden = false;
      },
    };

    raiz.hidden = false;
    desenhar(inicial);
  }

  return {
    montar,
    destruir() {
      montada?.destruir();
      montada = undefined;
    },
  };
}

/** Entry point of the page script: mounts the island when the page has one. */
export function iniciarIlhaDoCatalogo(): ControladorDoCatalogo | undefined {
  const raiz = document.querySelector<HTMLElement>('[data-island="catalog"], [data-catalog-root]');
  if (!raiz) return undefined;
  // Page config rendered by CatalogIsland.astro (site base, locale, UI strings). Defaults keep the module usable
  // outside that page (tests, embeddings); on the real page the JSON always exists.
  let config: ConfigDaIlha = { base: '', locale: document.documentElement.lang || 'pt-BR' };
  try {
    const fonte = document.getElementById('catalog-i18n')?.textContent;
    if (fonte) config = { ...config, ...(JSON.parse(fonte) as ConfigDaIlha) };
  } catch {
    /* a broken config script falls back to the defaults */
  }
  const controlador = criarControlador();
  void controlador.montar(raiz, config);
  return controlador;
}

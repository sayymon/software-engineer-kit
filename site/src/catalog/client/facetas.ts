// SPDX-License-Identifier: MIT
// Filter menu of the Catalogo island: the "Filtros" button, the multiselect of dimensions and one <details> per active
// Faceta, whose valores render lazily on the first open (some Facetas have 400+ valores). Facetas whose campo the
// selected tipo does not have are disabled (Requirement 11.10). The island (island.ts) owns the state and the URL.
import type { ResultadoDoFiltro } from '@lib/catalog/facets/filtrar';
import type { BaseDaIlha } from './base';
import type { FacetaDoCatalogo } from './contexto';
import { el } from './dom';
import type { EstadoDoCatalogo } from './state';

const CLASSE_INATIVA = 'catalog-facet--inativa';

export interface AcoesDasFacetas {
  /** A valor checkbox changed. */
  alternarValor(campo: string, valor: string, marcado: boolean): void;
  /** A dimension was checked or unchecked in the multiselect. */
  alterarCampo(campo: string, ativo: boolean): void;
}

export interface FacetasDaIlha {
  readonly botao: HTMLButtonElement;
  readonly menu: HTMLElement;
  ativo(campo: string): boolean;
  ativar(campo: string): void;
  desativar(campo: string): void;
  /** Creates the <details> of the active dimensions and removes the others. `incluirEstado` activates the ones in use. */
  sincronizar(estado: EstadoDoCatalogo, incluirEstado?: boolean): void;
  /** Refreshes counts, badges and what offers a choice for a new result. */
  desenhar(estado: EstadoDoCatalogo, resultado: ResultadoDoFiltro): void;
  destruir(): void;
}

type Entrada = { input: HTMLInputElement; contagem: HTMLElement; valor: string };

export function criarFacetas(base: BaseDaIlha, inicial: EstadoDoCatalogo, acoes: AcoesDasFacetas): FacetasDaIlha {
  const { doc, t, rotulos } = base;
  // The published order is the declared one (lib/catalog/facets/declaradas.ts).
  const facetasOrdenadas = base.engine.modelo.facetas;
  const camposAtivos = new Set(Object.keys(inicial.facetas));

  const botao = el(doc, 'button', 'catalog-filter-toggle', t('catalog.filters'));
  botao.type = 'button';
  botao.dataset.catalogFilterToggle = '';
  botao.setAttribute('aria-expanded', 'false');
  botao.setAttribute('aria-controls', 'catalog-filter-menu');
  const menu = el(doc, 'aside', 'catalog-filter-menu');
  menu.dataset.catalogFilterMenu = '';
  menu.id = 'catalog-filter-menu';
  menu.setAttribute('aria-label', t('catalog.filters.choose'));
  menu.hidden = true;
  const buscaCampo = doc.createElement('input');
  buscaCampo.type = 'search';
  buscaCampo.className = 'catalog-filter-menu__search';
  buscaCampo.placeholder = t('catalog.filters.search');
  buscaCampo.setAttribute('aria-label', t('catalog.filters.search'));
  const listaCampos = el(doc, 'div', 'catalog-filter-menu__fields');
  listaCampos.dataset.catalogFilterFields = '';
  menu.append(buscaCampo, listaCampos);

  const painel = el(doc, 'div', 'catalog-active-filters');
  painel.dataset.catalogFacets = '';
  painel.setAttribute('aria-label', t('catalog.facets.label'));
  menu.insertBefore(painel, listaCampos);
  const detalhes = new Map<string, HTMLDetailsElement>();
  const badges = new Map<string, HTMLElement>();
  const abertos = new Map<string, Entrada[]>();
  let ultimo: { estado: EstadoDoCatalogo; resultado: ResultadoDoFiltro } | undefined;

  const caixasDeCampo = new Map<string, HTMLInputElement>();
  /** Dimensions with fewer than two values in the current result, and nothing selected: they offer no choice. */
  const semEscolha = new Set<string>();
  const atualizarMenuDeCampos = (): void => {
    const query = buscaCampo.value.trim().toLocaleLowerCase();
    for (const f of facetasOrdenadas) {
      const label = caixasDeCampo.get(f.campo)?.closest<HTMLElement>('label');
      if (label) label.hidden = semEscolha.has(f.campo) || (!!query && !`${rotulos.faceta(f)} ${f.campo}`.toLocaleLowerCase().includes(query));
    }
  };
  for (const f of facetasOrdenadas) {
    const label = el(doc, 'label', 'catalog-filter-menu__option');
    const input = doc.createElement('input');
    input.type = 'checkbox';
    input.dataset.catalogFilterField = f.campo;
    input.checked = camposAtivos.has(f.campo);
    label.append(input, el(doc, 'span', undefined, rotulos.faceta(f)));
    listaCampos.append(label);
    caixasDeCampo.set(f.campo, input);
  }

  function criarDetalheFaceta(f: FacetaDoCatalogo): HTMLDetailsElement {
    const det = doc.createElement('details');
    det.className = 'catalog-facet';
    det.dataset.campo = f.campo;
    const sum = el(doc, 'summary', 'catalog-facet__summary');
    sum.append(el(doc, 'span', 'catalog-facet__rotulo', rotulos.faceta(f)));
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

  function sincronizar(estado: EstadoDoCatalogo, incluirEstado = false): void {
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

  function montarValores(f: FacetaDoCatalogo, det: HTMLDetailsElement): void {
    if (abertos.has(f.campo)) return;
    const ul = el(doc, 'ul', 'catalog-facet__valores');
    const entradas: Entrada[] = [];
    for (const v of f.valores) {
      const label = el(doc, 'label', 'catalog-facet__opcao');
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.dataset.catalogValor = '';
      input.dataset.campo = f.campo;
      input.dataset.valor = v;
      const rotulo = rotulos.valor(f.campo, v);
      const contagem = el(doc, 'span', 'count', String(f.contagens.get(v) ?? 0));
      contagem.dataset.contagem = '';
      label.append(input, el(doc, 'span', undefined, rotulo), contagem);
      const li = el(doc, 'li');
      li.append(label);
      ul.append(li);
      entradas.push({ input, contagem, valor: v });
      input.addEventListener('change', () => acoes.alternarValor(f.campo, v, input.checked));
    }
    det.append(ul);
    abertos.set(f.campo, entradas);
    if (ultimo) atualizarFaceta(f, ultimo.estado, ultimo.resultado);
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

  const aoClicarCampo = (ev: Event): void => {
    const input = (ev.target as Element).closest<HTMLInputElement>('[data-catalog-filter-field]');
    if (input?.dataset.catalogFilterField) acoes.alterarCampo(input.dataset.catalogFilterField, input.checked);
  };
  listaCampos.addEventListener('change', aoClicarCampo);
  const aoBuscarCampo = (): void => atualizarMenuDeCampos();
  buscaCampo.addEventListener('input', aoBuscarCampo);
  const aoToggleFiltros = (): void => {
    menu.hidden = !menu.hidden;
    botao.setAttribute('aria-expanded', String(!menu.hidden));
    if (!menu.hidden) buscaCampo.focus();
  };
  botao.addEventListener('click', aoToggleFiltros);

  return {
    botao,
    menu,
    ativo: (campo) => camposAtivos.has(campo),
    ativar: (campo) => void camposAtivos.add(campo),
    desativar: (campo) => void camposAtivos.delete(campo),
    sincronizar,
    desenhar(estado, resultado) {
      ultimo = { estado, resultado };
      sincronizar(estado, true);
      semEscolha.clear();
      for (const f of facetasOrdenadas) {
        const comItens = f.valores.filter((v) => (resultado.contagens.get(f.campo)?.get(v) ?? 0) > 0).length;
        if (comItens < 2 && !estado.facetas[f.campo]?.length) semEscolha.add(f.campo);
        atualizarFaceta(f, estado, resultado);
        const det = detalhes.get(f.campo);
        if (det) det.hidden = semEscolha.has(f.campo);
      }
      atualizarMenuDeCampos();
    },
    destruir() {
      buscaCampo.removeEventListener('input', aoBuscarCampo);
      listaCampos.removeEventListener('change', aoClicarCampo);
      botao.removeEventListener('click', aoToggleFiltros);
    },
  };
}

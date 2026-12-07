// SPDX-License-Identifier: MIT
// Categories of the Catalogo island: the collapsible sidebar grouped by category group, and the detail of the selected
// category with its price tiers (cheapest, best value, top quality) as recommendation cards. Picking a category and
// a quick filter chip go back to the island (island.ts), which owns the state.
import { selosVisiveis } from '@lib/catalog/selos';
import type { ItemDoCatalogo } from '../render/catalog-api';
import type { BaseDaIlha, OpcaoDaFaixa } from './base';
import { el } from './dom';
import type { EstadoDoCatalogo } from './state';

export interface AcoesDasCategorias {
  selecionar(id: string): void;
  filtroRapido(ev: Event): void;
}

export interface CategoriasDaIlha {
  /** Sidebar with its collapse button. */
  readonly lateral: HTMLElement;
  /** Detail of the selected category, shown above the results. */
  readonly detalhe: HTMLElement;
  /** Draws the detail for the state; returns the selected category, if exactly one valid category is selected. */
  renderizar(estado: EstadoDoCatalogo): ItemDoCatalogo | undefined;
  /** The tier option behind a card, so the modal can show what the card showed. */
  opcao(id: string): OpcaoDaFaixa | undefined;
  recolherSidebar(): void;
  destruir(): void;
}

export function criarCategorias(base: BaseDaIlha, raiz: HTMLElement, inicial: EstadoDoCatalogo, acoes: AcoesDasCategorias): CategoriasDaIlha {
  const { doc, t, engine, locale } = base;

  // Same pattern as the filter menu, on the left edge: a floating button opens a floating panel with a search field.
  const botaoSidebar = el(doc, 'button', 'catalog-category-toggle', t('catalog.categories.title'));
  botaoSidebar.type = 'button';
  botaoSidebar.dataset.catalogSidebarToggle = '';
  botaoSidebar.setAttribute('aria-expanded', 'false');
  const abrirSidebar = (abrir: boolean): void => {
    sidebar.hidden = !abrir;
    botaoSidebar.setAttribute('aria-expanded', String(abrir));
  };

  const sidebar = el(doc, 'aside', 'catalog-sidebar');
  sidebar.dataset.catalogSidebar = '';
  sidebar.setAttribute('aria-label', t('catalog.categories.label'));
  sidebar.hidden = true;
  const buscaCategoria = doc.createElement('input');
  buscaCategoria.type = 'search';
  buscaCategoria.className = 'catalog-sidebar__search';
  buscaCategoria.placeholder = t('catalog.categories.search');
  buscaCategoria.setAttribute('aria-label', t('catalog.categories.search'));
  sidebar.append(buscaCategoria);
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
    const ul = el(doc, 'ul', 'catalog-sidebar__category-list');
    for (const categoria of itens) {
      const li = el(doc, 'li');
      const b = el(doc, 'button', 'catalog-sidebar__category', categoria.nome);
      b.type = 'button';
      b.dataset.catalogCategory = categoria.id;
      b.setAttribute('aria-pressed', String((inicial.facetas.categorias ?? []).includes(categoria.id)));
      li.append(b);
      ul.append(li);
    }
    details.append(summary, ul);
    if (gruposSidebar.childElementCount === 0 || itens.some((x) => (inicial.facetas.categorias ?? []).includes(x.id))) details.open = true;
    gruposSidebar.append(details);
  }
  // The sidebar starts at the top, level with the Area heading, which moves into the results column.
  const lateral = el(doc, 'div', 'catalog-lateral');
  lateral.append(botaoSidebar, sidebar);

  const detalhe = el(doc, 'section', 'catalog-category-detail');
  detalhe.dataset.catalogCategoryDetail = '';
  detalhe.hidden = true;

  const precoDe = (preco: number | string | undefined, contratos: string[]): string => {
    if (contratos.some((x) => ['free', 'open-source', 'gratuito'].includes(x))) return t('catalog.free');
    if (typeof preco === 'number') return `US$ ${preco.toLocaleString(locale, { maximumFractionDigits: 4 })}`;
    return typeof preco === 'string' ? t('unverified') : '';
  };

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

  const opcoesPorId = new Map<string, OpcaoDaFaixa>();
  const cardDeRecomendacao = (opcao: OpcaoDaFaixa, essenciais: Set<string>): HTMLElement => {
    opcoesPorId.set(opcao.id, opcao);
    const item = engine.itens.get(opcao.id);
    const card = el(doc, 'button', 'catalog-recommendation-card');
    card.type = 'button';
    card.dataset.recommendationId = opcao.id;
    card.dataset.catalogOpen = opcao.id;
    const linhaTopo = el(doc, 'span', 'catalog-recommendation-card__top');
    linhaTopo.append(el(doc, 'strong', 'catalog-recommendation-card__name', opcao.nome));
    if (selosVisiveis('essencial') && essenciais.has(opcao.id)) linhaTopo.append(el(doc, 'span', 'catalog-essential', `★ ${t('catalog.essential')}`));
    const preco = precoDe(opcao.preco, opcao.facetas.modeloContratacao ?? []);
    if (preco) linhaTopo.append(el(doc, 'span', 'catalog-price', preco));
    card.append(linhaTopo);
    if (opcao.empresa) card.append(el(doc, 'span', 'catalog-recommendation-card__company', opcao.empresa));
    const texto = opcao.resumo || item?.resumo || item?.descricao;
    if (texto) card.append(el(doc, 'span', 'catalog-recommendation-card__text', texto));
    return card;
  };

  function renderizar(estado: EstadoDoCatalogo): ItemDoCatalogo | undefined {
    const selecionadas = estado.facetas.categorias ?? [];
    const categoria = selecionadas.length === 1 ? engine.itens.get(selecionadas[0] as string) : undefined;
    const valida = categoria?.tipo === 'categoria' ? categoria : undefined;
    detalhe.hidden = !valida;
    for (const b of sidebar.querySelectorAll<HTMLButtonElement>('[data-catalog-category]')) {
      const ativa = !!valida && b.dataset.catalogCategory === valida.id;
      b.setAttribute('aria-pressed', String(ativa));
      if (ativa) b.closest('details')?.setAttribute('open', '');
    }
    if (!valida) return undefined;

    detalhe.replaceChildren();
    const cabecalho = el(doc, 'header', 'catalog-category-head');
    const grupo = valida.grupo ? el(doc, 'p', 'catalog-category-head__group', valida.grupo) : undefined;
    if (grupo) cabecalho.append(grupo);
    cabecalho.append(el(doc, 'h2', undefined, valida.nome));
    if (valida.descricao) cabecalho.append(el(doc, 'p', 'catalog-category-head__description', valida.descricao));
    atalhosDo(cabecalho, valida.atalhos);
    detalhe.append(cabecalho);

    // Seals are off the screen (spec recomendacao-e-selos, D18): the category shows its head and the full list below.
    if (!selosVisiveis()) return valida;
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
    detalhe.append(lanes);
    return valida;
  }

  const aoClicarSidebar = (ev: Event): void => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('[data-catalog-category]');
    if (!b?.dataset.catalogCategory) return;
    acoes.selecionar(b.dataset.catalogCategory);
    // One category per choice: the panel gets out of the way, the button brings it back.
    abrirSidebar(false);
  };
  sidebar.addEventListener('click', aoClicarSidebar);
  // Search: only the categories whose name has the text stay; groups with a match open, groups without one go.
  const normalizar = (s: string): string =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase();
  const aoBuscarCategoria = (): void => {
    const consulta = normalizar(buscaCategoria.value.trim());
    for (const grupo of sidebar.querySelectorAll<HTMLDetailsElement>('details.catalog-sidebar__group')) {
      let visiveis = 0;
      for (const li of grupo.querySelectorAll<HTMLElement>('li')) {
        const bate = !consulta || normalizar(li.textContent ?? '').includes(consulta);
        li.hidden = !bate;
        if (bate) visiveis++;
      }
      grupo.hidden = visiveis === 0;
      if (consulta && visiveis > 0) grupo.open = true;
    }
  };
  buscaCategoria.addEventListener('input', aoBuscarCategoria);
  const aoClicarChip = (ev: Event): void => acoes.filtroRapido(ev);
  detalhe.addEventListener('click', aoClicarChip);
  const aoToggleSidebar = (): void => {
    abrirSidebar(sidebar.hidden !== false);
    if (!sidebar.hidden) buscaCategoria.focus();
  };
  botaoSidebar.addEventListener('click', aoToggleSidebar);

  return {
    lateral,
    detalhe,
    renderizar,
    opcao: (id) => opcoesPorId.get(id),
    recolherSidebar() {
      abrirSidebar(false);
    },
    destruir() {
      botaoSidebar.removeEventListener('click', aoToggleSidebar);
      buscaCategoria.removeEventListener('input', aoBuscarCategoria);
      sidebar.removeEventListener('click', aoClicarSidebar);
      detalhe.removeEventListener('click', aoClicarChip);
    },
  };
}

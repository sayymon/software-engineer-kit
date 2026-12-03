// SPDX-License-Identifier: MIT
// Island `data-island="jornadas"` of the Area Jornadas_e_Competencias (Requirements 12.5 and 12.6). The page
// server-renders the three groups with their totals (render/layers.ts) as the no-JavaScript fallback; this module
// takes over when it runs and filters that content in place: the text busca spans the three groups, `emissor`
// filters the certifications and `area` the competências, "N de M" and the group counters update without reload,
// and "Limpar filtros" resets everything. Every node comes from `createElement`/`textContent` (never `innerHTML`
// with data). The state lives in the Fragmento_de_Estado (state.ts): each applied Filtro pushes to `history`
// (Back undoes it), the fragment is canonicalized on mount and `popstate` re-renders, so copying the URL
// reproduces the same result.
import { normalizarTexto } from '@lib/facets/filtrar';
import { el } from './dom';
import { atualizarEstado, escreverEstado, lerDaUrl, type EstadoDasJornadas, type ModeloDoEstado } from './state';

export type Traduzir = (chave: string, vars?: Record<string, string | number>) => string;

export interface ConfigDaIlha {
  /** Site base path without trailing slash, as the layout renders it. */
  base?: string;
  locale?: string;
  /** UI strings read from the `#jornadas-i18n` JSON (JourneysIsland.astro); the real keys take precedence over the defaults. */
  textos?: Record<string, string>;
  /** Debounce of the busca input, in ms. Default 200. */
  atrasoDaBusca?: number;
}

/**
 * UI strings of the island. The `jornadas.*` keys are not in site/src/common/i18n yet (they arrive with the i18n task,
 * reported by this spec); these per-locale defaults keep the page readable in both languages until then, and the
 * strings of the `#jornadas-i18n` JSON override them the moment the keys land.
 */
const PADROES: Record<string, Record<string, string>> = {
  'pt-BR': {
    'jornadas.count': '{n} de {m}',
    'jornadas.search.label': 'Buscar em jornadas, competências e certificações',
    'jornadas.search.placeholder': 'Buscar por nome ou descrição',
    'jornadas.clear': 'Limpar filtros',
    'jornadas.emissor.label': 'Emissor da certificação',
    'jornadas.emissor.todos': 'Todos os emissores',
    'jornadas.area.label': 'Área da competência',
    'jornadas.area.todas': 'Todas as áreas',
    'jornadas.vazia': 'Nenhum item atende aos filtros.',
  },
  en: {
    'jornadas.count': '{n} of {m}',
    'jornadas.search.label': 'Search journeys, competencies and certifications',
    'jornadas.search.placeholder': 'Search by name or description',
    'jornadas.clear': 'Clear filters',
    'jornadas.emissor.label': 'Certification issuer',
    'jornadas.emissor.todos': 'All issuers',
    'jornadas.area.label': 'Competency area',
    'jornadas.area.todas': 'All areas',
    'jornadas.vazia': 'No item matches the filters.',
  },
};

/** `tr('jornadas.count')` etc. with `{n}` interpolation; unknown keys fall back to the key itself. */
export function tradutor(locale: string, textos: Record<string, string> = {}): Traduzir {
  const padroes = PADROES[locale] ?? {};
  const t = (chave: string, vars: Record<string, string | number> = {}): string =>
    (textos[chave] ?? padroes[chave] ?? chave).replace(/\{(\w+)\}/g, (_m, nome: string) => String(vars[nome] ?? `{${nome}}`));
  return t;
}

/** One filterable item of the static content, read from its `data-*` attributes at mount. */
export interface ItemDaPagina {
  elemento: HTMLElement;
  tipo: string;
  /** Searchable text, normalized at build time (render/layers.ts `textoDeBusca`). */
  q: string;
  emissor?: string;
  area?: string;
}

export interface ControladorDasJornadas {
  montar(raiz: HTMLElement, config?: ConfigDaIlha): Promise<void>;
  destruir(): void;
}

const ATRASO_PADRAO = 200;

/** Reads the island modelo (known emissores and áreas) and the items from the static content of the page. */
function lerPagina(doc: Document, raiz: HTMLElement): { itens: ItemDaPagina[]; emissores: string[]; areas: string[]; total: number } {
  const artigo = raiz.parentElement ?? doc;
  const itens: ItemDaPagina[] = [...artigo.querySelectorAll<HTMLElement>('[data-jornadas-item]')].map((elemento) => ({
    elemento,
    tipo: elemento.dataset.tipo ?? '',
    q: normalizarTexto(elemento.dataset.q ?? ''),
    emissor: elemento.dataset.emissor,
    area: elemento.dataset.area,
  }));
  const emissores = [...new Set(itens.filter((i) => i.emissor).map((i) => i.emissor!))].sort((a, b) => a.localeCompare(b));
  const areas = [...new Set(itens.filter((i) => i.area).map((i) => i.area!))].sort((a, b) => a.localeCompare(b));
  return { itens, emissores, areas, total: itens.length };
}

export function criarControlador(win: Window = window): ControladorDasJornadas {
  const doc = win.document;
  let montada: { destruir(): void } | undefined;

  async function montar(raiz: HTMLElement, config: ConfigDaIlha = {}): Promise<void> {
    montada?.destruir();
    montada = undefined;
    const tr = tradutor((config.locale ?? doc.documentElement.lang) || 'pt-BR', config.textos);
    const pagina = lerPagina(doc, raiz);
    if (pagina.total === 0) return;
    const modelo: ModeloDoEstado = { emissores: pagina.emissores, areas: pagina.areas };
    const M = pagina.total;

    // Fragmento_de_Estado: canonicalize what the URL opened with (unknown values fall out, the form normalizes).
    const inicial = lerDaUrl(modelo, win);
    escreverEstado(modelo, inicial, 'replace', win);

    // Controls: busca, emissor, área, "Limpar filtros" and the "N de M" counter (role=status announces changes).
    const buscaEl = doc.createElement('input');
    buscaEl.type = 'search';
    buscaEl.className = 'jornadas-busca';
    buscaEl.id = 'jornadas-busca';
    buscaEl.autocomplete = 'off';
    buscaEl.placeholder = tr('jornadas.search.placeholder');
    buscaEl.setAttribute('aria-label', tr('jornadas.search.label'));
    buscaEl.dataset.jornadasSearch = '';
    buscaEl.value = inicial.busca ?? '';

    const seletores: HTMLSelectElement[] = [];
    const selecao = (chave: string, rotulo: string, vazio: string, valores: string[], corrente?: string): HTMLSelectElement => {
      const s = doc.createElement('select');
      s.dataset.jornadasSelect = chave;
      s.setAttribute('aria-label', rotulo);
      const vazia = doc.createElement('option');
      vazia.value = '';
      vazia.textContent = vazio;
      s.append(vazia);
      for (const v of valores) {
        const o = doc.createElement('option');
        o.value = v;
        o.textContent = v;
        s.append(o);
      }
      s.value = corrente ?? '';
      seletores.push(s);
      return s;
    };
    const emissorEl = selecao('emissor', tr('jornadas.emissor.label'), tr('jornadas.emissor.todos'), pagina.emissores, inicial.emissor);
    const areaEl = selecao('area', tr('jornadas.area.label'), tr('jornadas.area.todas'), pagina.areas, inicial.area);

    const limpar = el(doc, 'button', undefined, tr('jornadas.clear'));
    limpar.type = 'button';
    limpar.dataset.jornadasClear = '';

    const contagem = el(doc, 'p', 'count', tr('jornadas.count', { n: M, m: M }));
    contagem.dataset.jornadasCount = '';
    contagem.setAttribute('role', 'status');

    const controles = el(doc, 'div', 'jornadas-controls');
    controles.dataset.jornadasControls = '';
    controles.append(buscaEl, emissorEl, areaEl, limpar, contagem);
    raiz.replaceChildren(controles);
    raiz.hidden = false;

    // Group counters and the "nenhum item" line of each section, all created here and removed on destroy.
    const artigo = raiz.parentElement ?? doc;
    const secoes = [...artigo.querySelectorAll<HTMLElement>('[data-jornadas-secao]')].map((secao) => {
      const contador = secao.querySelector<HTMLElement>('[data-jornadas-count]');
      const original = contador?.textContent ?? '';
      const vazio = el(doc, 'p', 'jornadas-vazia', tr('jornadas.vazia'));
      vazio.dataset.jornadasVazio = '';
      vazio.hidden = true;
      secao.append(vazio);
      return { secao, contador, original, vazio, itens: pagina.itens.filter((i) => secao.contains(i.elemento)) };
    });

    function aplicar(estado: EstadoDasJornadas): void {
      const busca = normalizarTexto(estado.busca ?? '');
      let visiveis = 0;
      for (const item of pagina.itens) {
        // The text busca spans the three groups; `emissor` only filters certifications and `area` only competências
        // (Requirement 12.5), so a Filtro never hides a group it does not apply to.
        const ok =
          (!busca || item.q.includes(busca)) &&
          (!estado.emissor || item.tipo !== 'certificacao' || item.emissor === estado.emissor) &&
          (!estado.area || item.tipo !== 'competencia' || item.area === estado.area);
        item.elemento.hidden = !ok;
        if (ok) visiveis++;
      }
      for (const s of secoes) {
        const n = s.itens.filter((i) => !i.elemento.hidden).length;
        if (s.contador) s.contador.textContent = tr('jornadas.count', { n, m: s.itens.length });
        s.vazio.hidden = n > 0;
      }
      contagem.textContent = tr('jornadas.count', { n: visiveis, m: M });
      limpar.hidden = !estado.busca && !estado.emissor && !estado.area;
      raiz.dispatchEvent(new CustomEvent('jornadas:estado', { detail: { visiveis, total: M } }));
    }

    let vivo = true;
    // Busca (Decisão B1 of the design: substring, case- and accent-insensitive, over nome/descrição). The first
    // keystroke and the clearing push (Back steps over them); refining the busca replaces the current entry, so Back
    // returns to before the busca started instead of walking through every keystroke.
    let tempo: ReturnType<typeof win.setTimeout> = 0;
    const atraso = config.atrasoDaBusca ?? ATRASO_PADRAO;
    const aoBuscar = (): void => {
      clearTimeout(tempo);
      tempo = win.setTimeout(() => {
        if (!vivo) return;
        const q = buscaEl.value.trim();
        const atual = lerDaUrl(modelo, win);
        if ((atual.busca ?? '') === q) return;
        const modo = q && atual.busca ? 'replace' : 'push';
        aplicar(atualizarEstado(modelo, { busca: q || undefined }, modo, win));
      }, atraso);
    };
    buscaEl.addEventListener('input', aoBuscar);

    const aoSelecionar =
      (s: HTMLSelectElement): (() => void) =>
      () => {
        if (!vivo) return;
        const mudanca: Partial<EstadoDasJornadas> = s.dataset.jornadasSelect === 'emissor' ? { emissor: s.value || undefined } : { area: s.value || undefined };
        aplicar(atualizarEstado(modelo, mudanca, 'push', win));
      };
    const ouvintesSelecao = seletores.map((s) => {
      const ouvinte = aoSelecionar(s);
      s.addEventListener('change', ouvinte);
      return { s, ouvinte };
    });

    const aoLimpar = (): void => {
      if (!vivo) return;
      buscaEl.value = '';
      for (const s of seletores) s.value = '';
      aplicar(atualizarEstado(modelo, { busca: undefined, emissor: undefined, area: undefined }, 'push', win));
    };
    limpar.addEventListener('click', aoLimpar);

    // Back/Forward: the URL state changed without a navigation; re-render from the fragment.
    const aoMudarEstado = (): void => {
      if (!vivo) return;
      const estado = lerDaUrl(modelo, win);
      buscaEl.value = estado.busca ?? '';
      emissorEl.value = estado.emissor ?? '';
      areaEl.value = estado.area ?? '';
      aplicar(estado);
    };
    win.addEventListener('popstate', aoMudarEstado);

    montada = {
      destruir() {
        vivo = false;
        clearTimeout(tempo);
        buscaEl.removeEventListener('input', aoBuscar);
        for (const { s, ouvinte } of ouvintesSelecao) s.removeEventListener('change', ouvinte);
        limpar.removeEventListener('click', aoLimpar);
        win.removeEventListener('popstate', aoMudarEstado);
        // The page returns to what the server rendered: every item visible, the original counters, no controls.
        for (const item of pagina.itens) item.elemento.hidden = false;
        for (const s of secoes) {
          if (s.contador) s.contador.textContent = s.original;
          s.vazio.remove();
        }
        raiz.hidden = true;
        raiz.replaceChildren();
      },
    };

    aplicar(inicial);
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
export function iniciarIlhaDeJornadas(): ControladorDasJornadas | undefined {
  const raiz = document.querySelector<HTMLElement>('[data-island="jornadas"], [data-jornadas-root]');
  if (!raiz) return undefined;
  // Page config rendered by JourneysIsland.astro (site base, locale, UI strings). Defaults keep the module usable
  // outside that page (tests, embeddings); on the real page the JSON always exists.
  let config: ConfigDaIlha = { base: '', locale: document.documentElement.lang || 'pt-BR' };
  try {
    const fonte = document.getElementById('jornadas-i18n')?.textContent;
    if (fonte) config = { ...config, ...(JSON.parse(fonte) as ConfigDaIlha) };
  } catch {
    /* a broken config script falls back to the defaults */
  }
  const controlador = criarControlador();
  void controlador.montar(raiz, config);
  return controlador;
}

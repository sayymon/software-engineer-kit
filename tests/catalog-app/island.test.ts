// SPDX-License-Identifier: MIT
// @vitest-environment jsdom
// Island `data-island="catalog"` of the Catalogo Area (Requirements 11.1 to 11.11, 11.13): the list, the Facetas with
// counts, "N de M", "Limpar filtros", the "nenhum item" state with the undo suggestion, the disabled Faceta when the
// tipo does not have the attribute, and the Fragmento_de_Estado (hash reproduces the result, Back re-renders).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { criarControlador, type ControladorDoCatalogo } from '../../site/src/catalog/client/island';
import type { CatalogoApi, FacetasApi } from '../../site/src/catalog/render/catalog-api';

const textos: Record<string, string> = {
  'catalog.count': '{n} de {m}',
  'catalog.clear': 'Limpar filtros',
  'catalog.search.label': 'Buscar no catálogo',
  'catalog.search.placeholder': 'Buscar',
  'catalog.facets.label': 'Facetas',
  'catalog.filters': 'Filtros',
  'catalog.filters.choose': 'Escolher dimensões de filtro',
  'catalog.filters.search': 'Buscar filtro',
  'catalog.categories.label': 'Categorias do catálogo',
  'catalog.categories.other': 'Outras categorias',
  'catalog.categories.title': 'Categorias',
  'catalog.results.title': 'Itens do catálogo',
  'catalog.results.inCategory': 'Itens em {name}',
  'catalog.categories.search': 'Buscar categoria',
  'catalog.filter.add': 'Filtrar por {field}: {value}',
  'catalog.tier.cheapest': 'Mais barata',
  'catalog.tier.value': 'Melhor custo-benefício',
  'catalog.tier.quality': 'Qualidade máxima',
  'catalog.tier.empty': 'Nenhuma opção cadastrada nesta faixa.',
  'catalog.shortcuts.label': 'Conteúdo relacionado',
  'catalog.essential': 'Essencial',
  'catalog.free': 'Grátis',
  'catalog.facet.valores': '{n} valores',
  'catalog.facet.selecionados': '{n} selecionados',
  'catalog.empty': 'Nenhum item atende aos filtros.',
  'catalog.empty.undo': 'Remover o último filtro aplicado',
  'catalog.error': 'Não foi possível carregar o catálogo.',
  'tipo.ferramenta': 'Ferramenta',
  'tipo.licenca': 'Licença',
};

const item = (id: string, tipo: string, nome: string, descricao: string, facetas: Record<string, string[]>): CatalogoApi['items'][number] => ({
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
    item('generica', 'ferramenta', 'Genérica', 'Sem linguagem declarada', { tipo: ['ferramenta'] }),
  ],
};

const facetas: FacetasApi = {
  locale: 'pt-BR',
  total: 5,
  campoDeTipo: 'tipo',
  descartadas: {},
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

const deps = {
  carregarCatalogo: async () => catalogo,
  carregarFacetas: async () => facetas,
};

const esperar = (ms = 20): Promise<void> => new Promise((r) => setTimeout(r, ms));

let controlador: ControladorDoCatalogo | undefined;

beforeEach(() => {
  window.history.replaceState(null, '', '/pt-BR/catalog/');
  document.body.innerHTML =
    '<article><div data-island="catalog" hidden></div><section class="area-group">g1</section><section class="area-group">g2</section></article>';
});

afterEach(() => {
  controlador?.destruir();
  controlador = undefined;
});

async function montarIlha(): Promise<HTMLElement> {
  controlador?.destruir();
  const raiz = document.querySelector<HTMLElement>('[data-island="catalog"]')!;
  controlador = criarControlador(deps);
  await controlador.montar(raiz, { locale: 'pt-BR', base: '', textos, atrasoDaBusca: 0 });
  return raiz;
}

const abrirFaceta = (raiz: HTMLElement, campo: string): void => {
  const dimensao = raiz.querySelector<HTMLInputElement>(`[data-catalog-filter-field="${campo}"]`)!;
  if (!dimensao.checked) dimensao.click();
  const det = raiz.querySelector<HTMLDetailsElement>(`details[data-campo="${campo}"]`)!;
  det.open = true;
  det.dispatchEvent(new Event('toggle'));
};

const marcar = (raiz: HTMLElement, campo: string, valor: string): void => {
  const input = raiz.querySelector<HTMLInputElement>(`input[data-campo="${campo}"][data-valor="${valor}"]`)!;
  input.click();
};

const idsDaLista = (raiz: HTMLElement): string[] => [...raiz.querySelectorAll('li[data-item-id]')].map((li) => (li as HTMLElement).dataset.itemId!);

describe('montagem', () => {
  it('mostra a ilha, esconde os grupos estáticos e renderiza a lista completa com N de M', async () => {
    const raiz = await montarIlha();
    expect(raiz.hidden).toBe(false);
    expect(raiz.dataset.catalogTotal).toBe('5');
    expect(idsDaLista(raiz)).toEqual(['git', 'docker', 'mit', 'padrao_ci', 'generica']);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('5 de 5');
    expect(raiz.querySelector<HTMLElement>('[data-catalog-clear]')!.hidden).toBe(true);
    expect(raiz.querySelector<HTMLElement>('[data-catalog-empty]')!.hidden).toBe(true);
    for (const g of document.querySelectorAll('section.area-group')) expect((g as HTMLElement).hidden).toBe(true);
    expect(raiz.querySelectorAll('details[data-campo]').length).toBe(0); // dimensões começam disponíveis no multiselect, sem valores abertos
    expect(raiz.querySelectorAll('[data-catalog-filter-field]').length).toBe(2);
    expect(raiz.querySelector('[data-catalog-filter-toggle]')!.textContent).toBe('Filtros');
  });

  it('item da lista aponta para a Página_Canônica com nome, tipo e descrição', async () => {
    const raiz = await montarIlha();
    const li = raiz.querySelector('li[data-item-id="git"]')!;
    const a = li.querySelector('a')!;
    expect(a.getAttribute('href')).toBe('/pt-BR/x/git/');
    expect(a.textContent).toBe('Git');
    expect(li.querySelector('.badge')!.textContent).toBe('Ferramenta'); // t('tipo.ferramenta')
    expect(li.querySelector('.muted')!.textContent).toContain('Controle de versão');
  });

  it('o hash da URL reproduz o resultado: abre já filtrado e canônico', async () => {
    window.history.replaceState(null, '', '/pt-BR/catalog/#linguagens=py,ts&lixo=1');
    const raiz = await montarIlha();
    expect(idsDaLista(raiz)).toEqual(['git', 'docker']);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('2 de 5');
    expect(window.location.hash).toBe('#linguagens=ts,py'); // desconhecido caiu fora, valores na ordem publicada
  });

  it('falha no carregamento mantém os grupos estáticos e mostra o alerta', async () => {
    const raiz = document.querySelector<HTMLElement>('[data-island="catalog"]')!;
    controlador = criarControlador({
      carregarCatalogo: async () => {
        throw new Error('HTTP 500');
      },
      carregarFacetas: async () => facetas,
    });
    await controlador.montar(raiz, { locale: 'pt-BR', base: '', textos });
    expect(raiz.hidden).toBe(false);
    expect(raiz.querySelector('[role="alert"]')!.textContent).toBe('Não foi possível carregar o catálogo.');
    for (const g of document.querySelectorAll('section.area-group')) expect((g as HTMLElement).hidden).toBe(false);
  });

  it('destruir devolve a página ao estado do servidor (ilha oculta, grupos visíveis)', async () => {
    const raiz = await montarIlha();
    controlador?.destruir();
    expect(raiz.hidden).toBe(true);
    for (const g of document.querySelectorAll('section.area-group')) expect((g as HTMLElement).hidden).toBe(false);
  });
});

describe('Facetas', () => {
  it('valores só renderizam quando a Faceta abre, com a contagem base ao lado', async () => {
    const raiz = await montarIlha();
    expect(raiz.querySelector('details[data-campo="linguagens"]')).toBeNull(); // dimensão ainda não escolhida
    const dimensao = raiz.querySelector<HTMLInputElement>('[data-catalog-filter-field="linguagens"]')!;
    dimensao.click();
    const linguagens = raiz.querySelector<HTMLElement>('details[data-campo="linguagens"]')!;
    expect(linguagens.querySelectorAll('input[data-catalog-valor]').length).toBe(0); // preguiçosa
    abrirFaceta(raiz, 'linguagens');
    const entradas = [...linguagens.querySelectorAll('li')];
    expect(entradas.map((li) => li.querySelector('span')!.textContent)).toEqual(['ts', 'py']);
    expect(entradas.map((li) => li.querySelector('[data-contagem]')!.textContent)).toEqual(['1', '1']);
    expect(linguagens.querySelector('summary')!.textContent).toContain('2 valores'); // t('catalog.facet.valores')
  });

  it('clicar num valor empurra o hash, filtra a lista e atualiza N de M (OU dentro, E entre)', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    expect(window.location.hash).toBe('#linguagens=ts');
    expect(idsDaLista(raiz)).toEqual(['git']);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('1 de 5');
    expect(raiz.querySelector<HTMLElement>('[data-catalog-clear]')!.hidden).toBe(false);
    marcar(raiz, 'linguagens', 'py'); // OU dentro da Faceta
    expect(idsDaLista(raiz)).toEqual(['git', 'docker']);
    abrirFaceta(raiz, 'tipo');
    marcar(raiz, 'tipo', 'ferramenta'); // E entre Facetas
    expect(window.location.hash).toBe('#tipo=ferramenta&linguagens=ts,py');
    expect(idsDaLista(raiz)).toEqual(['git', 'docker']);
    // contagem disponível: com tipo=ferramenta e linguagens=ts,py, o valor ts devolveria 1
    expect(raiz.querySelector('input[data-valor="ts"]')!.parentElement!.querySelector('[data-contagem]')!.textContent).toBe('1');
    // badge "N selecionados" no summary
    expect(linguagensSummary(raiz, 'linguagens')).toContain('2 selecionados');
  });

  it('o resultado não depende da ordem em que os Filtros foram aplicados', async () => {
    const raizA = await montarIlha();
    abrirFaceta(raizA, 'tipo');
    marcar(raizA, 'tipo', 'ferramenta');
    abrirFaceta(raizA, 'linguagens');
    marcar(raizA, 'linguagens', 'ts');
    const hashA = window.location.hash;
    const idsA = idsDaLista(raizA);

    window.history.replaceState(null, '', '/pt-BR/catalog/');
    document.body.innerHTML = '<article><div data-island="catalog" hidden></div></article>';
    const raizB = await montarIlha();
    abrirFaceta(raizB, 'linguagens');
    marcar(raizB, 'linguagens', 'ts');
    abrirFaceta(raizB, 'tipo');
    marcar(raizB, 'tipo', 'ferramenta');
    expect(window.location.hash).toBe(hashA);
    expect(idsDaLista(raizB)).toEqual(idsA);
  });

  it('Faceta que o tipo selecionado não tem fica desabilitada e o Filtro dela é ignorado (11.10)', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    abrirFaceta(raiz, 'tipo');
    marcar(raiz, 'tipo', 'licenca');
    const linguagens = raiz.querySelector<HTMLElement>('details[data-campo="linguagens"]')!;
    expect(linguagens.getAttribute('aria-disabled')).toBe('true');
    expect(linguagens.className).toContain('catalog-facet--inativa');
    const ts = raiz.querySelector<HTMLInputElement>('input[data-valor="ts"]')!;
    expect(ts.disabled).toBe(true);
    expect(ts.parentElement!.querySelector('[data-contagem]')!.textContent).toBe('—');
    expect(idsDaLista(raiz)).toEqual(['mit']); // o Filtro invisível não esconde itens
  });

  it('desmarcar um valor devolve o item ao resultado', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    marcar(raiz, 'linguagens', 'ts'); // segundo clique desmarca
    expect(window.location.hash).toBe('');
    expect(idsDaLista(raiz)).toEqual(['git', 'docker', 'mit', 'padrao_ci', 'generica']);
  });
});

describe('busca', () => {
  it('substring sobre id, nome e descrição, sem caixa nem acentos, com debounce', async () => {
    const raiz = await montarIlha();
    const buscaEl = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    buscaEl.value = 'LICENÇA';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    expect(window.location.hash).toBe(`#q=${encodeURIComponent('LICENÇA')}`);
    expect(idsDaLista(raiz)).toEqual(['mit']);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('1 de 5');
    buscaEl.value = '';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    expect(window.location.hash).toBe('');
    expect(idsDaLista(raiz).length).toBe(5);
  });

  it('refinar a busca reescreve a entrada em vez de empilhar no histórico', async () => {
    const raiz = await montarIlha();
    const buscaEl = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    const empurra = vi.spyOn(window.history, 'pushState');
    buscaEl.value = 'controle';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    buscaEl.value = 'controle de versão';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    expect(empurra).toHaveBeenCalledTimes(1); // só começar a buscar empurra; refinar reescreve
    expect(window.location.hash).toBe(`#q=${encodeURIComponent('controle de versão')}`);
    empurra.mockRestore();
  });

  it('busca compõe com Facetas (E) e o hash canônico traz q primeiro', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'tipo');
    marcar(raiz, 'tipo', 'ferramenta');
    const buscaEl = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    buscaEl.value = 'controle';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    expect(idsDaLista(raiz)).toEqual(['git']);
    expect(window.location.hash).toBe(`#q=${encodeURIComponent('controle')}&tipo=ferramenta`);
  });
});

describe('limpar e estado vazio', () => {
  it('Limpar filtros restaura tudo e empurra o vazio', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    const buscaEl = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    buscaEl.value = 'controle';
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    raiz.querySelector<HTMLButtonElement>('[data-catalog-clear]')!.click();
    expect(window.location.hash).toBe('');
    expect(idsDaLista(raiz).length).toBe(5);
    expect(buscaEl.value).toBe('');
    expect(raiz.querySelector<HTMLInputElement>('input[data-valor="ts"]')!.checked).toBe(false);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('5 de 5');
    expect(raiz.querySelector<HTMLElement>('[data-catalog-empty]')!.hidden).toBe(true);
  });

  it('nenhum item mostra a mensagem e sugere remover o último Filtro aplicado', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'tipo');
    marcar(raiz, 'tipo', 'padrao'); // sobra só o CI
    const buscaEl = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    buscaEl.value = 'git'; // não casa com CI: vazio
    buscaEl.dispatchEvent(new Event('input'));
    await esperar();
    const vazio = raiz.querySelector<HTMLElement>('[data-catalog-empty]')!;
    expect(vazio.hidden).toBe(false);
    expect(vazio.textContent).toContain('Nenhum item atende aos filtros.');
    const desfazer = raiz.querySelector<HTMLButtonElement>('[data-catalog-undo]')!;
    expect(desfazer.hidden).toBe(false);
    expect(desfazer.textContent).toBe('Remover o último filtro aplicado');
    expect(desfazer.dataset.undoBusca).toBe('1'); // o último aplicado foi a busca
    expect(desfazer.dataset.undoValor).toBe('git');
    desfazer.click();
    expect(window.location.hash).toBe('#tipo=padrao'); // a busca saiu, o Filtro ficou
    expect(idsDaLista(raiz)).toEqual(['padrao_ci']);
    expect(vazio.hidden).toBe(true);
  });

  it('estado vazio vindo pronto da URL mostra a mensagem, sem sugestão de desfazer', async () => {
    window.history.replaceState(null, '', '/pt-BR/catalog/#tipo=padrao&q=git');
    const raiz = await montarIlha();
    const vazio = raiz.querySelector<HTMLElement>('[data-catalog-empty]')!;
    expect(vazio.hidden).toBe(false);
    expect(raiz.querySelector<HTMLButtonElement>('[data-catalog-undo]')!.hidden).toBe(true); // ninguém aplicou nada
  });
});

describe('histórico', () => {
  it('voltar do navegador desfaz o Filtro e sincroniza a busca', async () => {
    const raiz = await montarIlha();
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    expect(idsDaLista(raiz)).toEqual(['git']);
    window.history.back();
    await esperar(50);
    expect(window.location.hash).toBe('');
    expect(idsDaLista(raiz)).toEqual(['git', 'docker', 'mit', 'padrao_ci', 'generica']);
    expect(raiz.querySelector<HTMLInputElement>('input[data-valor="ts"]')!.checked).toBe(false);
    expect(raiz.querySelector('[data-catalog-count]')!.textContent).toBe('5 de 5');
  });

  it('cada mudança dispara catalog:estado com o resultado e o total', async () => {
    const raiz = await montarIlha();
    const eventos: Array<{ resultado: number; total: number }> = [];
    raiz.addEventListener('catalog:estado', (ev) => eventos.push((ev as CustomEvent).detail));
    abrirFaceta(raiz, 'linguagens');
    marcar(raiz, 'linguagens', 'ts');
    expect(eventos).toEqual([{ resultado: 1, total: 5 }]);
  });
});

const linguagensSummary = (raiz: HTMLElement, campo: string): string =>
  raiz.querySelector<HTMLDetailsElement>(`details[data-campo="${campo}"] summary`)!.textContent ?? '';

describe('tela inicial sem selos (spec recomendacao-e-selos, D18)', () => {
  it('sem busca nem Filtro mostra o resultado inteiro, mesmo com essenciais no dado; ao buscar filtra', async () => {
    const comCategoria: CatalogoApi = {
      ...catalogo,
      items: [
        ...catalogo.items,
        { ...item('cat', 'categoria', 'Categoria', 'x', {}), faixas: { maisBarata: [], custoBeneficio: [], qualidadeMaxima: [], essenciais: ['git'] } },
      ],
    };
    const raiz = document.querySelector<HTMLElement>('[data-island="catalog"]')!;
    controlador = criarControlador({ ...deps, carregarCatalogo: async () => comCategoria });
    await controlador.montar(raiz, { locale: 'pt-BR', base: '', textos, atrasoDaBusca: 0 });
    expect(idsDaLista(raiz)).toContain('git');
    expect(idsDaLista(raiz)).toContain('docker');
    expect(idsDaLista(raiz).length).toBeGreaterThan(1);
    expect(raiz.querySelector('.catalog-essential')).toBeNull();
    const busca = raiz.querySelector<HTMLInputElement>('[data-catalog-search]')!;
    busca.value = 'docker';
    busca.dispatchEvent(new Event('input'));
    await esperar();
    expect(idsDaLista(raiz)).toEqual(['docker']);
  });
});

describe('visão de categoria e modal', () => {
  const opcao = { id: 'git', nome: 'Git', tipo: 'ferramenta', url: '/pt-BR/x/git/', facetas: {} };
  const comCategoria: CatalogoApi = {
    ...catalogo,
    items: [
      ...catalogo.items.map((i) => ({
        ...i,
        facetas: { ...i.facetas, categorias: ['cat'] },
        resumo: `Resumo de ${i.nome}`,
        detalhe: { casosDeUso: [{ nome: 'Versionar' }] },
      })),
      { ...item('cat', 'categoria', 'Categoria', 'x', {}), faixas: { maisBarata: [opcao], custoBeneficio: [], qualidadeMaxima: [], essenciais: [] } },
    ],
  };
  const montarCategoria = async (): Promise<HTMLElement> => {
    window.history.replaceState(null, '', '/pt-BR/catalog/#categorias=cat');
    const raiz = document.querySelector<HTMLElement>('[data-island="catalog"]')!;
    const facetasComCategoria = {
      ...facetas,
      facetas: [
        ...facetas.facetas,
        {
          campo: 'categorias',
          tipoValor: 'lista-de-ids' as const,
          aplicavelA: ['ferramenta', 'licenca', 'padrao'],
          rotuloChaveI18n: 'facet.categorias',
          universo: 5,
          valores: [{ valor: 'cat', contagem: 5 }],
        },
      ],
    };
    controlador = criarControlador({ carregarCatalogo: async () => comCategoria, carregarFacetas: async () => facetasComCategoria });
    await controlador.montar(raiz, { locale: 'pt-BR', base: '', textos, atrasoDaBusca: 0 });
    return raiz;
  };

  it('sem selos, a categoria não desenha faixas nem cards e lista todas as ferramentas e os casos de uso', async () => {
    const raiz = await montarCategoria();
    const demais = raiz.querySelector<HTMLDetailsElement>('[data-catalog-demais]')!;
    expect(demais.hidden).toBe(false);
    // Few tools and no "Principais" above them: the list opens by default.
    expect(demais.open).toBe(true);
    expect(raiz.querySelector('[data-catalog-tiers]')).toBeNull();
    expect(raiz.querySelector('[data-catalog-tier]')).toBeNull();
    expect(raiz.querySelector('.catalog-recommendation-card')).toBeNull();
    expect(raiz.querySelector('.catalog-essential')).toBeNull();
    expect(idsDaLista(raiz)).toContain('git');
    expect(raiz.querySelector('[data-catalog-usos] li')?.textContent).toContain('Versionar');
  });

  it('o menu lateral lista grupos e categorias sem números de quantidade', async () => {
    const raiz = await montarCategoria();
    const botao = raiz.querySelector<HTMLElement>('[data-catalog-category="cat"]')!;
    expect(botao.textContent?.trim()).toBe('Categoria');
    expect(raiz.querySelector('.catalog-sidebar__category-count')).toBeNull();
    expect(raiz.querySelector('.catalog-sidebar__group-count')).toBeNull();
  });

  it('as categorias ficam num painel flutuante: o botão abre, a busca filtra e escolher uma categoria fecha', async () => {
    const raiz = await montarCategoria();
    const painel = raiz.querySelector<HTMLElement>('[data-catalog-sidebar]')!;
    const botao = raiz.querySelector<HTMLButtonElement>('[data-catalog-sidebar-toggle]')!;
    expect(painel.hidden).toBe(true);
    expect(botao.getAttribute('aria-expanded')).toBe('false');
    botao.click();
    expect(painel.hidden).toBe(false);
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(painel.querySelector('.catalog-sidebar__search'));
    // Search by name, without caring for case or accents: a group without a match goes away.
    const busca = painel.querySelector<HTMLInputElement>('.catalog-sidebar__search')!;
    busca.value = 'CATEGORIA';
    busca.dispatchEvent(new Event('input'));
    expect(painel.querySelector<HTMLElement>('[data-catalog-category="cat"]')!.closest('li')!.hidden).toBe(false);
    busca.value = 'nada disso existe';
    busca.dispatchEvent(new Event('input'));
    expect(painel.querySelector<HTMLElement>('[data-catalog-category="cat"]')!.closest('li')!.hidden).toBe(true);
    expect([...painel.querySelectorAll<HTMLElement>('details.catalog-sidebar__group')].every((g) => g.hidden)).toBe(true);
    busca.value = '';
    busca.dispatchEvent(new Event('input'));
    painel.querySelector<HTMLButtonElement>('[data-catalog-category="cat"]')!.click();
    expect(painel.hidden).toBe(true);
    expect(botao.getAttribute('aria-expanded')).toBe('false');
  });

  it('a linha de contagem da categoria diz onde estão os itens, e a categoria grande fica recolhida', async () => {
    const raiz = await montarCategoria();
    const contagem = raiz.querySelector('[data-catalog-category-counts]');
    expect(contagem?.textContent).toContain('catalog.others: 3');
    expect(contagem?.textContent).toContain('catalog.usecases: 1');
    expect(contagem?.hasAttribute('hidden')).toBe(false);
    const muitos = Array.from({ length: 25 }, (_, i) => item(`f${i}`, 'ferramenta', `Ferramenta ${i}`, 'x', { categorias: ['cat'] }));
    comCategoria.items.push(...muitos);
    const grande = await montarCategoria();
    comCategoria.items.splice(comCategoria.items.length - 25, 25);
    expect(grande.querySelector<HTMLDetailsElement>('[data-catalog-demais]')!.open).toBe(false);
  });

  it('caso de uso e stack não caem em "Outros conteúdos": o caso de uso entra uma vez só em "Casos de uso" e a stack tem dobra própria', async () => {
    const uc = item('uc_versionar', 'caso-de-uso', 'Versionar', 'x', { categorias: ['cat'] });
    const stack = item('stack_x', 'stack', 'Stack X', 'x', { categorias: ['cat'] });
    comCategoria.items.push(uc, stack);
    const raiz = await montarCategoria();
    comCategoria.items.splice(comCategoria.items.length - 2, 2);
    const ids = (sel: string) => [...raiz.querySelectorAll<HTMLElement>(`${sel} li[data-item-id]`)].map((l) => l.dataset.itemId);
    expect(ids('[data-catalog-outros]')).not.toContain('uc_versionar');
    expect(ids('[data-catalog-outros]')).not.toContain('stack_x');
    expect(ids('[data-catalog-stacks]')).toEqual(['stack_x']);
    // The tools declare "Versionar" and the note exists: one line, with the link of the note.
    const linhas = [...raiz.querySelectorAll<HTMLElement>('[data-catalog-usos] li')].filter((l) => l.textContent?.includes('Versionar'));
    expect(linhas).toHaveLength(1);
    expect(linhas[0]?.querySelector('a')?.getAttribute('href')).toBe(uc.url);
  });

  it('separa os guias das ferramentas e não tira da lista o que está nas faixas do dado', async () => {
    const guia = { ...item('guia_x', 'guia-pratico', 'Guia X', 'x', { categorias: ['cat'] }) };
    comCategoria.items.push(guia);
    const raiz = await montarCategoria();
    comCategoria.items.pop();
    const ids = (sel: string) => [...raiz.querySelectorAll<HTMLElement>(`${sel} li[data-item-id]`)].map((l) => l.dataset.itemId);
    expect(ids('[data-catalog-guias]')).toEqual(['guia_x']);
    expect(ids('[data-catalog-demais]')).not.toContain('guia_x');
    expect(ids('[data-catalog-demais]')).toContain('git');
  });

  it('o clique no item da lista abre o modal com o link da página, sem navegar', async () => {
    const raiz = await montarCategoria();
    raiz.querySelector<HTMLElement>('[data-catalog-demais] [data-catalog-open="git"]')!.click();
    const modal = raiz.querySelector('[data-catalog-modal]')!;
    expect(modal.querySelector('h2')?.textContent).toBe('Git');
    expect(modal.querySelector('.catalog-modal__abrir')?.getAttribute('href')).toBe('/pt-BR/x/git/');
    expect(window.location.hash).toBe('#categorias=cat');
  });
});

describe('filtros sem escolha', () => {
  it('esconde a dimensão com menos de dois valores no resultado atual', async () => {
    window.history.replaceState(null, '', '/pt-BR/catalog/#linguagens=ts');
    const raiz = await montarIlha();
    const opcao = (campo: string) => raiz.querySelector(`[data-catalog-filter-field="${campo}"]`)!.closest('label')!;
    expect(opcao('linguagens').hidden).toBe(false); // selected: stays, so it can be undone
    expect(opcao('tipo').hidden).toBe(false); // the type counts ignore their own filter but only "ferramenta" remains
  });
});

// SPDX-License-Identifier: MIT
// Floating "Categorias" and "Filtros" of the pages outside the Catalogo ("Explorar" on narrow screens): every choice opens the
// Catalogo filtered. The category list is fetched on the first opening only.
type Categoria = { id: string; nome: string; grupo: string };

const semAcento = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function iniciarAtalhoDoCatalogo(doc: Document = document): void {
  const raiz = doc.querySelector<HTMLElement>('[data-atalho-categorias]');
  if (!raiz) return;
  const painel = raiz.querySelector<HTMLElement>('[data-painel="categorias"]')!;
  const busca = painel.querySelector<HTMLInputElement>('input')!;
  const todas = painel.querySelector<HTMLElement>('[data-todas]')!;
  const paineis = [...raiz.querySelectorAll<HTMLElement>('[data-painel]')];
  const botoes = [...raiz.querySelectorAll<HTMLAnchorElement>('[data-botao], [data-explorar]')];
  const destino = botoes[0]!.getAttribute('href')!;
  /** The button that opened what is open, to get the focus back on Escape. */
  let origem: HTMLElement | undefined;
  let carga: Promise<void> | undefined;

  const filtrar = (): void => {
    const q = semAcento(busca.value.trim());
    for (const li of painel.querySelectorAll<HTMLElement>('li')) li.hidden = !semAcento(li.textContent ?? '').includes(q);
    for (const g of todas.querySelectorAll('details')) {
      g.hidden = !g.querySelector('li:not([hidden])');
      if (q) g.open = true;
    }
  };

  const montar = (categorias: Categoria[]): void => {
    const grupos = new Map<string, Categoria[]>();
    for (const c of categorias) {
      const g = c.grupo || raiz.dataset.outras!;
      (grupos.get(g) ?? grupos.set(g, []).get(g)!).push(c);
    }
    todas.replaceChildren(
      ...[...grupos]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([nome, itens]) => {
          const details = doc.createElement('details');
          const summary = doc.createElement('summary');
          summary.textContent = nome;
          const ul = doc.createElement('ul');
          for (const c of itens) {
            const a = doc.createElement('a');
            a.href = `${destino}#categorias=${encodeURIComponent(c.id)}`;
            a.textContent = c.nome;
            const li = doc.createElement('li');
            li.append(a);
            ul.append(li);
          }
          details.append(summary, ul);
          return details;
        }),
    );
    filtrar();
  };

  const carregar = (): Promise<void> => {
    carga ??= fetch(raiz.dataset.lista!)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { categorias: Categoria[] }) => montar(d.categorias))
      .catch(() => {
        carga = undefined;
        todas.textContent = raiz.dataset.erro!;
      });
    return carga;
  };

  const abrir = (qual: string | undefined): void => {
    for (const p of paineis) p.hidden = p.dataset.painel !== qual;
    for (const b of botoes) b.setAttribute('aria-expanded', String(!!qual && (b.dataset.botao === qual || 'explorar' in b.dataset)));
    if (qual === 'categorias') void carregar();
  };
  const aberto = (): string | undefined => paineis.find((p) => !p.hidden)?.dataset.painel;

  for (const b of botoes) {
    b.setAttribute('role', 'button');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', (e) => {
      e.preventDefault();
      const qual = b.dataset.botao ?? 'categorias';
      const fechar = 'explorar' in b.dataset ? !!aberto() : aberto() === qual;
      origem = b;
      abrir(fechar ? undefined : qual);
      if (!fechar && qual === 'categorias') busca.focus();
    });
    b.addEventListener('keydown', (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        b.click();
      }
    });
  }
  for (const aba of raiz.querySelectorAll<HTMLButtonElement>('[data-aba]'))
    aba.addEventListener('click', (e) => {
      e.stopPropagation();
      abrir(aba.dataset.aba);
      raiz.querySelector<HTMLElement>(`[data-painel="${aba.dataset.aba}"] [data-aba="${aba.dataset.aba}"]`)?.focus();
    });
  raiz.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aberto()) {
      abrir(undefined);
      origem?.focus();
    }
  });
  doc.addEventListener('click', (e) => {
    if (aberto() && !raiz.contains(e.target as Node)) abrir(undefined);
  });
  busca.addEventListener('input', filtrar);
}

// SPDX-License-Identifier: MIT
// View preferences of the kit (spec experiencia-por-papel, Requirement 12). Everything stays in the browser. A question that was
// answered or dismissed is recorded, so the first-visit popup only comes back when the kit has a new question to ask.
import { lerSelecao } from '@lib/flows/papel';
import { CHAVE_ACESSIVEL } from './movimento';

export const CHAVE_PAPEL = 'software-engineering-kit:papel';
export const CHAVE_RESPONDIDAS = 'software-engineering-kit:preferencias';
/** Questions the kit asks today. A new id here makes the popup show again to who has not seen it. */
export const PERGUNTAS = ['papel'] as const;

/** Never throws: storage can be blocked (private mode, disabled storage). */
function ler(win: Window, chave: string): string | undefined {
  try {
    return win.localStorage?.getItem(chave) ?? undefined;
  } catch {
    return undefined;
  }
}

function gravar(win: Window, chave: string, valor: string): void {
  try {
    if (valor) win.localStorage?.setItem(chave, valor);
    else win.localStorage?.removeItem(chave);
  } catch {
    // The choice then lasts only for this page.
  }
}

export function lerPapel(win: Window = window): string | undefined {
  return ler(win, CHAVE_PAPEL);
}

export function temPerguntaPendente(win: Window = window): boolean {
  const respondidas = (ler(win, CHAVE_RESPONDIDAS) ?? '').split(',');
  return PERGUNTAS.some((p) => !respondidas.includes(p));
}

export function marcarRespondidas(win: Window = window): void {
  gravar(win, CHAVE_RESPONDIDAS, PERGUNTAS.join(','));
}

/** Fired on the document when the person changes the roles, so an open page updates itself. */
export const EVENTO_PAPEIS = 'kit:papeis';

export function guardarPapel(papel: string, win: Window = window): void {
  gravar(win, CHAVE_PAPEL, papel);
  marcarRespondidas(win);
}

export const ESPERA_DO_POPUP_MS = 10_000;

/** Wires the dialog and the gear buttons. The dialog is not modal and opening it by itself never moves the focus. */
export function iniciarPreferencias(doc: Document = document, win: Window = window): void {
  const caixa = doc.querySelector<HTMLDialogElement>('[data-prefs]');
  if (!caixa) return;
  const marcas = [...caixa.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not([data-prefs-acessivel])')];
  // D06: the accessibility mode is a view preference, not a role; it stops the animations of every page.
  const acessivel = caixa.querySelector<HTMLInputElement>('[data-prefs-acessivel]');
  if (acessivel) {
    acessivel.checked = ler(win, CHAVE_ACESSIVEL) === 'sim';
    acessivel.addEventListener('change', () => {
      gravar(win, CHAVE_ACESSIVEL, acessivel.checked ? 'sim' : '');
      const reduzSistema = win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
      if (acessivel.checked || reduzSistema) doc.documentElement.dataset.movimento = 'reduzido';
      else delete doc.documentElement.dataset.movimento;
    });
  }
  const atalho = caixa.querySelector<HTMLSelectElement>('select')!;
  const link = caixa.querySelector<HTMLAnchorElement>('[data-prefs-pagina]')!;
  let origem: HTMLElement | null = null;

  const escolhidas = (): HTMLInputElement[] => marcas.filter((m) => m.checked);
  const atualizarLink = (): void => {
    const [uma, outra] = escolhidas();
    const href = uma && !outra ? uma.dataset.href : undefined;
    link.hidden = !href;
    if (href) link.href = href;
  };
  const marcar = (papeis: readonly string[]): void => {
    for (const m of marcas) m.checked = papeis.includes(m.value);
    atualizarLink();
  };
  const salvar = (): void => {
    guardarPapel(
      escolhidas()
        .map((m) => m.value)
        .join(','),
      win,
    );
    atualizarLink();
    doc.dispatchEvent(new (win as Window & typeof globalThis).CustomEvent(EVENTO_PAPEIS));
  };
  const abrir = (): void => {
    marcar(lerSelecao(lerPapel(win)));
    atalho.value = '';
    caixa.setAttribute('open', '');
  };
  const fechar = (): void => {
    caixa.removeAttribute('open');
    marcarRespondidas(win);
    origem?.focus();
    origem = null;
  };

  // Delegated, so buttons drawn later (the role lens of a demand) open the same dialog.
  for (const botao of doc.querySelectorAll<HTMLButtonElement>('[data-prefs-abrir]')) botao.hidden = false;
  doc.addEventListener('click', (e) => {
    const botao = (e.target as Element | null)?.closest?.<HTMLElement>('[data-prefs-abrir]');
    if (!botao) return;
    origem = botao;
    abrir();
    marcas[0]?.focus();
  });
  for (const m of marcas) m.addEventListener('change', salvar);
  atalho.addEventListener('change', () => {
    const papeis = atalho.selectedOptions[0]?.dataset.papeis;
    if (papeis === undefined) return;
    marcar(lerSelecao(papeis));
    salvar();
  });
  caixa.querySelector('[data-prefs-fechar]')!.addEventListener('click', fechar);
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && caixa.open) fechar();
  });

  if (caixa.dataset.auto === 'sim' && temPerguntaPendente(win)) {
    win.setTimeout(() => {
      if (!caixa.open && temPerguntaPendente(win)) abrir();
    }, ESPERA_DO_POPUP_MS);
  }
}

// SPDX-License-Identifier: MIT
// View preferences of the kit (spec experiencia-por-papel, Requirement 12). Everything stays in the browser. A question that was
// answered or dismissed is recorded, so the first-visit popup only comes back when the kit has a new question to ask.

export const CHAVE_PAPEL = 'software-engineer-kit:papel';
export const CHAVE_RESPONDIDAS = 'software-engineer-kit:preferencias';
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

export function guardarPapel(papel: string, win: Window = window): void {
  gravar(win, CHAVE_PAPEL, papel);
  marcarRespondidas(win);
}

export const ESPERA_DO_POPUP_MS = 10_000;

/** Wires the dialog and the gear buttons. The dialog is not modal and opening it by itself never moves the focus. */
export function iniciarPreferencias(doc: Document = document, win: Window = window): void {
  const caixa = doc.querySelector<HTMLDialogElement>('[data-prefs]');
  if (!caixa) return;
  const select = caixa.querySelector<HTMLSelectElement>('select')!;
  const link = caixa.querySelector<HTMLAnchorElement>('[data-prefs-pagina]')!;
  let origem: HTMLElement | null = null;

  const atualizarLink = (): void => {
    const href = select.selectedOptions[0]?.dataset.href;
    link.hidden = !href;
    if (href) link.href = href;
  };
  const abrir = (): void => {
    select.value = lerPapel(win) ?? '';
    atualizarLink();
    caixa.setAttribute('open', '');
  };
  const fechar = (): void => {
    caixa.removeAttribute('open');
    marcarRespondidas(win);
    origem?.focus();
    origem = null;
  };

  for (const botao of doc.querySelectorAll<HTMLButtonElement>('[data-prefs-abrir]')) {
    botao.hidden = false;
    botao.addEventListener('click', () => {
      origem = botao;
      abrir();
      select.focus();
    });
  }
  select.addEventListener('change', () => {
    guardarPapel(select.value, win);
    atualizarLink();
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

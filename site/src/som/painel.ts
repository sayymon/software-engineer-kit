// SPDX-License-Identifier: MIT
// "Som" button and panel (spec telas-largas, Requirements 5 to 7). Nothing plays without a click; the generated ambient
// loads on its first use; the radio player is created on its click. The choice and the volume stay in the browser, so
// the next page offers "Continuar o som" (browsers need a click on each page before playing).
import type { Ambiente } from './ambiente';
import { ORIGEM_DO_PLAYER, RADIOS, urlDoPlayer } from './radios';

const CHAVE = 'kit-som';

interface Preferencia {
  fonte: string; // '' | 'ambiente' | 'radio:<id>'
  volume: number;
}

function ler(): Preferencia {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Preferencia>;
    const volume = typeof p.volume === 'number' && p.volume >= 0 && p.volume <= 1 ? p.volume : 0.5;
    return { fonte: typeof p.fonte === 'string' ? p.fonte : '', volume };
  } catch {
    return { fonte: '', volume: 0.5 };
  }
}
function gravar(p: Preferencia): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    // No storage (private window, blocked site data): the panel works, it only forgets.
  }
}

export function montarPainelDeSom(raiz: HTMLElement): void {
  const botao = raiz.querySelector<HTMLButtonElement>('[data-som-botao]')!;
  const painel = raiz.querySelector<HTMLElement>('[data-som-painel]')!;
  const botaoAmbiente = raiz.querySelector<HTMLButtonElement>('[data-som-ambiente]')!;
  const volume = raiz.querySelector<HTMLInputElement>('[data-som-volume]')!;
  const player = raiz.querySelector<HTMLElement>('[data-som-player]')!;
  const parar = raiz.querySelector<HTMLButtonElement>('[data-som-parar]')!;
  const radios = [...raiz.querySelectorAll<HTMLButtonElement>('[data-som-radio]')];
  const rotulo = botao.querySelector<HTMLElement>('[data-som-rotulo]')!;
  const rotulos = { som: botao.dataset.rotuloSom ?? '', continuar: botao.dataset.rotuloContinuar ?? '' };

  const pref = ler();
  let tocando = '';
  let ambiente: Ambiente | null = null;
  volume.value = String(pref.volume);

  function atualizar(): void {
    raiz.dataset.tocando = tocando;
    rotulo.textContent = !tocando && pref.fonte ? rotulos.continuar : rotulos.som;
    botaoAmbiente.setAttribute('aria-pressed', String(tocando === 'ambiente'));
    for (const r of radios) r.setAttribute('aria-pressed', String(tocando === `radio:${r.dataset.somRadio}`));
    parar.hidden = !tocando;
  }
  function abrir(aberto: boolean): void {
    painel.hidden = !aberto;
    botao.setAttribute('aria-expanded', String(aberto));
  }

  async function pararTudo(): Promise<void> {
    const a = ambiente;
    ambiente = null;
    player.replaceChildren();
    tocando = '';
    atualizar();
    await a?.parar();
  }
  async function tocar(fonte: string): Promise<void> {
    if (fonte === tocando) return;
    const radio = fonte.startsWith('radio:') ? RADIOS.find((r) => `radio:${r.id}` === fonte) : undefined;
    if (fonte !== 'ambiente' && !radio) return;
    // Switching sources: the new one starts now, the old one fades out on its own.
    void pararTudo();
    tocando = fonte;
    atualizar();
    if (fonte === 'ambiente') {
      const { iniciarAmbiente } = await import('./ambiente');
      const novo = await iniciarAmbiente(Number(volume.value));
      if (tocando !== 'ambiente') return void novo.parar(); // another choice came while it started
      ambiente = novo;
    } else if (radio) {
      const quadro = document.createElement('iframe');
      quadro.src = urlDoPlayer(radio);
      quadro.title = radios.find((b) => b.dataset.somRadio === radio.id)?.textContent ?? 'YouTube';
      quadro.allow = 'autoplay; encrypted-media; picture-in-picture';
      quadro.referrerPolicy = 'strict-origin-when-cross-origin';
      quadro.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups');
      quadro.addEventListener('load', () => definirVolumeDaRadio(quadro, Number(volume.value)));
      player.replaceChildren(quadro);
    }
    pref.fonte = fonte;
    gravar(pref);
    atualizar();
  }
  function definirVolumeDaRadio(quadro: HTMLIFrameElement, v: number): void {
    quadro.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.round(v * 100)] }), ORIGEM_DO_PLAYER);
  }

  botao.addEventListener('click', () => {
    if (!tocando && pref.fonte && painel.hidden) void tocar(pref.fonte);
    abrir(painel.hidden !== false);
  });
  botaoAmbiente.addEventListener('click', () => void (tocando === 'ambiente' ? pararEDesmarcar() : tocar('ambiente')));
  for (const r of radios) r.addEventListener('click', () => void tocar(`radio:${r.dataset.somRadio}`));
  parar.addEventListener('click', () => void pararEDesmarcar());
  async function pararEDesmarcar(): Promise<void> {
    pref.fonte = '';
    gravar(pref);
    await pararTudo();
  }
  volume.addEventListener('input', () => {
    const v = Number(volume.value);
    pref.volume = v;
    gravar(pref);
    ambiente?.volume(v);
    const quadro = player.querySelector('iframe');
    if (quadro) definirVolumeDaRadio(quadro, v);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !painel.hidden) {
      abrir(false);
      botao.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!painel.hidden && !raiz.contains(e.target as Node)) abrir(false);
  });
  atualizar();
}

// SPDX-License-Identifier: MIT
// @vitest-environment jsdom
// spec telas-largas, Requirements 5 to 7: sound energy, the radio player URL and the "Som" panel (no player before a click,
// the choice remembered for "Continuar o som", a page that works without storage).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EVENTO_DO_SOM, energiaDasFaixas, energiaDoSom } from '../../site/src/common/som/energia';
import { ORIGEM_DO_PLAYER, RADIOS, urlDoPlayer } from '../../site/src/common/som/radios';
import { hz, PROGRESSAO } from '../../site/src/common/som/ambiente';
import { montarPainelDeSom } from '../../site/src/common/som/painel';

describe('energia do som', () => {
  it('averages the low bins from 0 to 1', () => {
    expect(energiaDasFaixas(new Array(32).fill(255))).toBe(1);
    expect(energiaDasFaixas([255, 0, 255, 0], 4)).toBe(0.5);
    expect(energiaDasFaixas([])).toBe(0);
  });
  it('keeps the last event for half a second, then falls to 0', () => {
    window.dispatchEvent(new CustomEvent(EVENTO_DO_SOM, { detail: 0.7 }));
    const agora = performance.now();
    expect(energiaDoSom(agora + 100)).toBeCloseTo(0.7);
    expect(energiaDoSom(agora + 600)).toBe(0);
  });
  it('is 0 when the person asks for reduced motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
    window.dispatchEvent(new CustomEvent(EVENTO_DO_SOM, { detail: 0.9 }));
    expect(energiaDoSom()).toBe(0);
    vi.unstubAllGlobals();
  });
});

describe('ambiente', () => {
  it('plays a four-chord loop of four notes in tune', () => {
    expect(PROGRESSAO).toHaveLength(4);
    for (const acorde of PROGRESSAO) expect(acorde).toHaveLength(4);
    expect(hz(69)).toBe(440);
    expect(hz(57)).toBeCloseTo(220);
  });
});

describe('rádio', () => {
  it('builds the privacy-enhanced embed URL, with the start when there is one', () => {
    const [claude, ondas] = RADIOS;
    expect(urlDoPlayer(claude!)).toBe(`${ORIGEM_DO_PLAYER}/embed/tRsQsTMvPNg?autoplay=1&enablejsapi=1&rel=0&playsinline=1`);
    expect(urlDoPlayer(ondas!)).toContain('start=3466');
    expect(ORIGEM_DO_PLAYER).toBe('https://www.youtube-nocookie.com');
  });
  it('refuses an id that is not a YouTube video id', () => {
    expect(() => urlDoPlayer({ id: 'x"><script>', rotulo: '' })).toThrow();
  });
});

const MARCACAO = `
<div data-som>
  <div data-som-player></div>
  <div data-som-painel hidden>
    <button data-som-ambiente aria-pressed="false">Ambiente gerado</button>
    <input type="range" data-som-volume value="0.5" />
    ${RADIOS.map((r) => `<button data-som-radio="${r.id}" aria-pressed="false">${r.rotulo}</button>`).join('')}
    <button data-som-parar hidden>Parar</button>
  </div>
  <button data-som-botao aria-expanded="false" data-rotulo-som="Som" data-rotulo-continuar="Continuar o som"><span data-som-rotulo>Som</span></button>
</div>`;

describe('painel de som', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = MARCACAO;
  });
  afterEach(() => vi.unstubAllGlobals());
  const raiz = () => document.querySelector<HTMLElement>('[data-som]')!;
  const q = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

  it('opens on click and creates no player before a radio is chosen', () => {
    montarPainelDeSom(raiz());
    expect(document.querySelector('iframe')).toBeNull();
    q('[data-som-botao]').click();
    expect(q('[data-som-painel]').hidden).toBe(false);
    expect(q('[data-som-botao]').getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('plays the radio in a visible player and remembers it for the next page', async () => {
    montarPainelDeSom(raiz());
    q(`[data-som-radio="${RADIOS[1]!.id}"]`).click();
    await vi.waitFor(() => expect(document.querySelector('[data-som-player] iframe')).not.toBeNull());
    const quadro = q<HTMLIFrameElement>('[data-som-player] iframe');
    expect(quadro.src).toBe(urlDoPlayer(RADIOS[1]!));
    expect(quadro.getAttribute('sandbox')).toContain('allow-scripts');
    expect(q(`[data-som-radio="${RADIOS[1]!.id}"]`).getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('kit-som')!).fonte).toBe(`radio:${RADIOS[1]!.id}`);

    document.body.innerHTML = MARCACAO; // next page
    montarPainelDeSom(raiz());
    expect(q('[data-som-rotulo]').textContent).toBe('Continuar o som');
    expect(document.querySelector('iframe')).toBeNull(); // nothing plays before the click
    q('[data-som-botao]').click();
    await vi.waitFor(() => expect(document.querySelector('[data-som-player] iframe')).not.toBeNull());
  });

  it('stops and forgets the choice', async () => {
    montarPainelDeSom(raiz());
    q(`[data-som-radio="${RADIOS[0]!.id}"]`).click();
    await vi.waitFor(() => expect(q('[data-som-parar]').hidden).toBe(false));
    q('[data-som-parar]').click();
    await vi.waitFor(() => expect(document.querySelector('iframe')).toBeNull());
    expect(JSON.parse(localStorage.getItem('kit-som')!).fonte).toBe('');
    expect(q('[data-som-rotulo]').textContent).toBe('Som');
  });

  it('works without storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
    });
    expect(() => montarPainelDeSom(raiz())).not.toThrow();
    q(`[data-som-radio="${RADIOS[0]!.id}"]`).click();
    expect(q('[data-som-rotulo]').textContent).toBe('Som');
  });
});

// SPDX-License-Identifier: MIT
// Radio of the sound panel (spec telas-largas, Requirement 6): YouTube videos picked by the project owner. The player is
// created only on a click, from the privacy-enhanced domain, so nothing reaches YouTube before the person asks.

export interface Radio {
  id: string;
  /** i18n key of the label. */
  rotulo: string;
  /** Start, in seconds. */
  inicio?: number;
}

export const RADIOS: readonly Radio[] = [
  { id: 'tRsQsTMvPNg', rotulo: 'som.radio.claude' },
  { id: 'q8OoVo80n44', rotulo: 'som.radio.ondas1', inicio: 3466 },
  { id: 'spv5pLNBq_Q', rotulo: 'som.radio.ondas2' },
  { id: 'GCCyYfDwyew', rotulo: 'som.radio.ondas3' },
];

export const ORIGEM_DO_PLAYER = 'https://www.youtube-nocookie.com';

export function urlDoPlayer(radio: Radio): string {
  if (!/^[\w-]{11}$/.test(radio.id)) throw new Error(`id de vídeo inválido: ${radio.id}`);
  const q = new URLSearchParams({ autoplay: '1', enablejsapi: '1', rel: '0', playsinline: '1' });
  if (radio.inicio) q.set('start', String(Math.floor(radio.inicio)));
  return `${ORIGEM_DO_PLAYER}/embed/${radio.id}?${q}`;
}

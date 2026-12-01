// SPDX-License-Identifier: MIT
// Generated lofi ambient (spec telas-largas, Requirement 5): Web Audio only, no file and no external service. A low drone
// under a slow four-chord loop, a soft kick and hat at 70 BPM and a little vinyl noise. An analyser feeds the backdrop.
import { EVENTO_DO_SOM, energiaDasFaixas } from './energia';

const BPM = 70;
const BATIDA = 60 / BPM;
const COMPASSOS_POR_ACORDE = 2;

/** Am7, Fmaj7, Cmaj7, G6, as MIDI notes. */
export const PROGRESSAO: readonly (readonly number[])[] = [
  [45, 48, 52, 55],
  [41, 45, 48, 52],
  [48, 52, 55, 59],
  [43, 47, 50, 52],
];

export const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export interface Ambiente {
  parar(): Promise<void>;
  volume(v: number): void;
}

export async function iniciarAmbiente(volumeInicial: number): Promise<Ambiente> {
  const ctx = new AudioContext();
  await ctx.resume();
  const mestre = ctx.createGain();
  mestre.gain.value = 0;
  mestre.gain.linearRampToValueAtTime(volumeInicial, ctx.currentTime + 2);
  const analisador = ctx.createAnalyser();
  analisador.fftSize = 256;
  mestre.connect(analisador).connect(ctx.destination);

  // Drone: two detuned triangles an octave apart through a slowly breathing low-pass.
  const filtroDrone = ctx.createBiquadFilter();
  filtroDrone.type = 'lowpass';
  filtroDrone.frequency.value = 380;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGanho = ctx.createGain();
  lfoGanho.gain.value = 180;
  lfo.connect(lfoGanho).connect(filtroDrone.frequency);
  const drone = ctx.createGain();
  drone.gain.value = 0.12;
  filtroDrone.connect(drone).connect(mestre);
  const osciladores = [hz(33), hz(33) * 1.004, hz(45)].map((f) => {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.connect(filtroDrone);
    o.start();
    return o;
  });
  lfo.start();

  // Pads and beat go through a warm low-pass.
  const quente = ctx.createBiquadFilter();
  quente.type = 'lowpass';
  quente.frequency.value = 1400;
  quente.connect(mestre);

  const ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;

  // Vinyl: sparse crackle under everything.
  const vinil = ctx.createBufferSource();
  vinil.buffer = ruido;
  vinil.loop = true;
  const vinilFiltro = ctx.createBiquadFilter();
  vinilFiltro.type = 'highpass';
  vinilFiltro.frequency.value = 3000;
  const vinilGanho = ctx.createGain();
  vinilGanho.gain.value = 0.012;
  vinil.connect(vinilFiltro).connect(vinilGanho).connect(mestre);
  vinil.start();

  function acorde(notas: readonly number[], t: number, dur: number): void {
    for (const n of notas) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = hz(n + 12);
      o.detune.value = (Math.random() - 0.5) * 8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 1.2);
      g.gain.setValueAtTime(0.045, t + dur - 1.5);
      g.gain.linearRampToValueAtTime(0, t + dur + 0.5);
      o.connect(g).connect(quente);
      o.start(t);
      o.stop(t + dur + 0.6);
    }
  }
  function bumbo(t: number): void {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.38, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g).connect(quente);
    o.start(t);
    o.stop(t + 0.45);
  }
  function chimbal(t: number): void {
    const s = ctx.createBufferSource();
    s.buffer = ruido;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    s.connect(f).connect(g).connect(mestre);
    s.start(t, Math.random());
    s.stop(t + 0.08);
  }

  // Look-ahead scheduler: one chord every two bars, kick on 1 and 3, hat on the off-beats.
  let proximo = ctx.currentTime + 0.2;
  let passo = 0;
  const duracao = BATIDA * 4 * COMPASSOS_POR_ACORDE;
  const agenda = setInterval(() => {
    while (proximo < ctx.currentTime + 1) {
      const batida = passo % (4 * COMPASSOS_POR_ACORDE);
      if (batida === 0) acorde(PROGRESSAO[Math.floor(passo / (4 * COMPASSOS_POR_ACORDE)) % PROGRESSAO.length]!, proximo, duracao);
      if (batida % 2 === 0) bumbo(proximo);
      chimbal(proximo + BATIDA / 2);
      proximo += BATIDA;
      passo++;
    }
  }, 250);

  // Energy for the backdrop, at most 30 times a second.
  const quadro = new Uint8Array(analisador.frequencyBinCount);
  let suave = 0;
  let ultimo = 0;
  let raf = requestAnimationFrame(function medir(agora) {
    raf = requestAnimationFrame(medir);
    if (agora - ultimo < 33) return;
    ultimo = agora;
    analisador.getByteFrequencyData(quadro);
    suave = suave * 0.6 + energiaDasFaixas(quadro) * 0.4;
    window.dispatchEvent(new CustomEvent(EVENTO_DO_SOM, { detail: Math.min(1, suave * 1.8) }));
  });

  return {
    async parar() {
      clearInterval(agenda);
      cancelAnimationFrame(raf);
      mestre.gain.cancelScheduledValues(ctx.currentTime);
      mestre.gain.setValueAtTime(mestre.gain.value, ctx.currentTime);
      mestre.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      await new Promise((r) => setTimeout(r, 650));
      for (const o of osciladores) o.stop();
      await ctx.close();
    },
    volume(v) {
      mestre.gain.cancelScheduledValues(ctx.currentTime);
      mestre.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
    },
  };
}

// SPDX-License-Identifier: MIT
// Stage of the Fluxos Area: the flows scene of the Home. The circuit runs behind, the particles draw the icon of the demand
// under the pointer or the keyboard focus, and the flying links are drawn from the structure of the demands (decisions,
// lanes, tasks) and from roles and rites. The chips stay plain links: the click opens the flow.
import * as THREE from 'three';
import { hexParaRgb, type Layout } from '@lib/common/palco/layouts';
import { layoutIcone } from '@lib/common/palco/layouts-cena';
import { CONFIG, nivelInicial, termosParaTela } from '@lib/common/palco/qualidade';
import { criarCircuito } from '../../common/palco/circuito';
import { COR_DEMANDA, ICONE_PADRAO, amostrarIcone } from '../../common/palco/icones';
import { criarParticulas } from '../../common/palco/particulas';
import { criarTermos, type Termos } from '../../common/palco/termos';

/** Types of "Estrutura das demandas" and "Papéis e ritos" (render/areas.ts, groups structure and people). */
const TIPOS_DOS_FLUXOS = ['decisao', 'raia', 'tarefa', 'papel', 'rito'];
const TROCA_MS = 650;

export function iniciarPalcoDosFluxos(): void {
  const cena = document.querySelector<HTMLElement>('[data-fluxos-cena]');
  if (!cena) return;
  const config = JSON.parse(document.getElementById('fluxos-i18n')?.textContent ?? '{}') as {
    base?: string;
    locale?: string;
    rotulos?: Record<string, string>;
  };
  const nav = navigator as Navigator & { deviceMemory?: number };
  const nivel = nivelInicial({ toqueGrosso: matchMedia('(pointer: coarse)').matches, nucleos: nav.hardwareConcurrency, memoriaGb: nav.deviceMemory });
  const n = CONFIG[nivel].particulas;

  const canvas = document.createElement('canvas');
  canvas.id = 'palco-fluxos';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  document.body.prepend(canvas);
  document.documentElement.classList.add('fluxos-imersiva');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const circuito = criarCircuito(CONFIG[nivel].trilhas, CONFIG[nivel].pulsos);
  scene.add(circuito.grupo);
  const particulas = criarParticulas(n, Math.min(devicePixelRatio, CONFIG[nivel].dpr));
  scene.add(particulas.pontos);

  const chips = [...cena.querySelectorAll<HTMLAnchorElement>('[data-demanda]')];
  const legenda = cena.querySelector<HTMLElement>('.flow-legenda');
  let demanda = '';
  /** The icon sits right of the text on wide screens, behind it on narrow ones. */
  function layoutDe(id: string): Layout {
    const alturaVis = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const largura = alturaVis * camera.aspect;
    const estreita = camera.aspect < 0.9;
    const chip = chips.find((a) => a.dataset.demanda === id);
    const caminho = chip?.querySelector('path')?.getAttribute('d') ?? ICONE_PADRAO;
    const cor = hexParaRgb(chip ? (COR_DEMANDA[id] ?? '#56B4E9') : '#7aa8ff');
    const centro: [number, number] = estreita ? [0, alturaVis * 0.18] : [largura * 0.24, 0];
    return layoutIcone(amostrarIcone(caminho, Math.floor(n * 0.4)), centro, Math.min(alturaVis * 0.46, largura * (estreita ? 0.6 : 0.3)), n, cor, 21);
  }

  // Morph: layout 0 is where the particles are, layout 1 where they go; `mistura` runs from 0 to 1.
  let atual = layoutDe('');
  let troca: { inicio: number } | null = null;
  function irPara(id: string): void {
    if (id === demanda && troca === null) return;
    demanda = id;
    particulas.definirLayout(0, atual);
    atual = layoutDe(id);
    particulas.definirLayout(1, atual);
    particulas.definirMorph(0, 0);
    troca = { inicio: performance.now() };
  }

  function redimensionar(): void {
    renderer.setPixelRatio(Math.min(devicePixelRatio, CONFIG[nivel].dpr));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, (12 / (2 * Math.tan((camera.fov * Math.PI) / 360))) * (camera.aspect < 0.9 ? 1.5 : 1));
    atual = layoutDe(demanda);
    for (const i of [0, 1, 2, 3] as const) particulas.definirLayout(i, atual);
    particulas.definirMorph(0, 0);
    // On narrow screens the icon sits behind the text, so it glows less there.
    particulas.definirGanho(camera.aspect < 0.9 ? 0.4 : 1);
    troca = null;
  }
  redimensionar();
  let espera = 0;
  addEventListener(
    'resize',
    () => {
      clearTimeout(espera);
      espera = window.setTimeout(redimensionar, 150);
    },
    { passive: true },
  );

  const mostrar = (a: HTMLAnchorElement): void => {
    chips.forEach((x) => {
      x.classList.toggle('em-foco', x === a);
    });
    irPara(a.dataset.demanda ?? '');
    if (!legenda) return;
    legenda.hidden = false;
    legenda.classList.remove('entra');
    void legenda.offsetWidth;
    legenda.classList.add('entra');
    legenda.style.setProperty('--cor', COR_DEMANDA[a.dataset.demanda ?? ''] ?? '#56B4E9');
    legenda.querySelector('.flow-nome')!.textContent = a.dataset.nome ?? '';
    legenda.querySelector('.flow-desc')!.textContent = a.dataset.legenda ?? '';
  };
  for (const a of chips) {
    a.addEventListener('pointerenter', () => mostrar(a));
    a.addEventListener('focus', () => mostrar(a));
  }

  const ponteiro = { x: 9, y: 9, f: 0, ax: 9, ay: 9, af: 0 };
  addEventListener(
    'pointermove',
    (e) => {
      ponteiro.x = (e.clientX / innerWidth) * 2 - 1;
      ponteiro.y = -((e.clientY / innerHeight) * 2 - 1);
      ponteiro.f = 1;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => (ponteiro.f = 0));

  let termos: Termos | null = null;
  void criarTermos(
    config.base ?? '',
    config.locale ?? 'pt-BR',
    termosParaTela(CONFIG[nivel].termos, innerWidth, innerHeight),
    config.rotulos ?? {},
    'livre',
    TIPOS_DOS_FLUXOS,
  ).then((t) => (termos = t));
  const texto = cena.querySelector<HTMLElement>('.fluxos-texto');
  const cabecalho = document.querySelector<HTMLElement>('.site-header');

  const t0 = performance.now();
  let ultimo = t0;
  let quadroN = 0;
  let caixaTexto: DOMRect | null = null;
  let fimDoCabecalho = 0;
  let rafId = 0;
  const quadro = (agora: number): void => {
    rafId = requestAnimationFrame(quadro);
    const dt = Math.min(agora - ultimo, 50) / 1000;
    ultimo = agora;
    if (document.hidden) return;
    const t = (agora - t0) / 1000;
    if (troca) {
      const k = Math.min(1, (agora - troca.inicio) / TROCA_MS);
      particulas.definirMorph(0, k * k * (3 - 2 * k));
      if (k >= 1) {
        particulas.definirLayout(0, atual);
        particulas.definirMorph(0, 0);
        troca = null;
      }
    }
    ponteiro.ax += (ponteiro.x - ponteiro.ax) * 0.12;
    ponteiro.ay += (ponteiro.y - ponteiro.ay) * 0.12;
    ponteiro.af += (ponteiro.f - ponteiro.af) * 0.08;
    particulas.definirPonteiro(ponteiro.ax, ponteiro.ay, ponteiro.af);
    particulas.atualizar(t);
    particulas.pontos.rotation.y += (Math.sin(t * 0.8) * 0.5 - particulas.pontos.rotation.y) * 0.06;
    camera.position.x = Math.sin(t * 0.13) * 0.5;
    camera.position.y = Math.cos(t * 0.1) * 0.3;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    circuito.atualizar(t, dt, camera.position.x, camera.position.y);
    if (quadroN++ % 6 === 0) {
      caixaTexto = texto?.getBoundingClientRect() ?? null;
      fimDoCabecalho = cabecalho?.getBoundingClientRect().bottom ?? 0;
    }
    // The terms live around the scene and fade as it scrolls away. On narrow screens the text takes the whole width and
    // leaves no free space, so they stay off.
    const visivel = innerWidth < 768 ? 0 : Math.max(0, Math.min(1, 1 - scrollY / Math.max(1, cena.offsetHeight)));
    termos?.atualizar(t, camera, visivel, caixaTexto, fimDoCabecalho);
    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(quadro);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    termos?.destruir();
    canvas.remove();
    document.documentElement.classList.remove('fluxos-imersiva');
  });
}

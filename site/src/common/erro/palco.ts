// SPDX-License-Identifier: MIT
// Stage of the 404 page: the Home circuit behind, and the Home particles gathered into the title.
import * as THREE from 'three';
import { layoutVazio, preencherPoeira } from '@lib/common/palco/layouts';
import { CONFIG, nivelInicial } from '@lib/common/palco/qualidade';
import { criarCircuito } from '../palco/circuito';
import { criarParticulas } from '../palco/particulas';
import { layoutDoTitulo } from '../palco/titulo';

export function iniciarPalcoDoErro(h1: HTMLElement): void {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const nivel = nivelInicial({ toqueGrosso: matchMedia('(pointer: coarse)').matches, nucleos: nav.hardwareConcurrency, memoriaGb: nav.deviceMemory });
  const n = CONFIG[nivel].particulas;
  const canvas = document.createElement('canvas');
  canvas.id = 'palco-erro';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  document.body.prepend(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const circuito = criarCircuito(CONFIG[nivel].trilhas, CONFIG[nivel].pulsos);
  scene.add(circuito.grupo);
  const particulas = criarParticulas(n, Math.min(devicePixelRatio, CONFIG[nivel].dpr));
  scene.add(particulas.pontos);

  const paraMundo = (px: number, py: number): [number, number] => {
    const k = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / innerHeight;
    return [(px - innerWidth / 2) * k, -(py - innerHeight / 2) * k];
  };
  const aplicar = (): void => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, CONFIG[nivel].dpr));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 12 / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    let titulo = layoutDoTitulo(h1, paraMundo, n, 11);
    if (!titulo) {
      titulo = layoutVazio(n);
      preencherPoeira(titulo, 0, 11, [0.55, 0.65, 0.95]);
    }
    for (const i of [0, 1, 2, 3] as const) particulas.definirLayout(i, titulo);
    particulas.definirMorph(0, 0);
  };
  aplicar();
  let espera = 0;
  addEventListener(
    'resize',
    () => {
      clearTimeout(espera);
      espera = window.setTimeout(aplicar, 150);
    },
    { passive: true },
  );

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

  const t0 = performance.now();
  let ultimo = t0;
  let rafId = 0;
  const quadro = (agora: number): void => {
    rafId = requestAnimationFrame(quadro);
    const dt = Math.min(agora - ultimo, 50) / 1000;
    ultimo = agora;
    if (document.hidden) return;
    const t = (agora - t0) / 1000;
    ponteiro.ax += (ponteiro.x - ponteiro.ax) * 0.12;
    ponteiro.ay += (ponteiro.y - ponteiro.ay) * 0.12;
    ponteiro.af += (ponteiro.f - ponteiro.af) * 0.08;
    particulas.definirPonteiro(ponteiro.ax, ponteiro.ay, ponteiro.af);
    particulas.atualizar(t);
    camera.position.x = Math.sin(t * 0.13) * 0.4;
    camera.position.y = Math.cos(t * 0.1) * 0.25;
    camera.lookAt(0, 0, 0);
    circuito.atualizar(t, dt, camera.position.x, camera.position.y);
    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(quadro);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    canvas.remove();
  });
}

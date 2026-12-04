// SPDX-License-Identifier: MIT
// Full note stage: the Home circuit board behind the page and catalog links flying in the side gutters.
import { termosParaTela } from '@lib/common/palco/qualidade';
import * as THREE from 'three';
import { criarCircuito } from '../palco/circuito';
import { criarTermos, type Termos } from '../palco/termos';

const TERMOS = 16;

export async function iniciarPalcoDaNota(): Promise<void> {
  const config = JSON.parse(document.getElementById('nota-i18n')?.textContent ?? '{}') as { base?: string; locale?: string; rotulos?: Record<string, string> };
  const canvas = document.createElement('canvas');
  canvas.id = 'palco-nota';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  document.body.prepend(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const circuito = criarCircuito(70, 40);
  scene.add(circuito.grupo);
  const redimensionar = (): void => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    camera.position.z = 12 / (2 * Math.tan((camera.fov * Math.PI) / 360));
  };
  redimensionar();
  addEventListener('resize', redimensionar, { passive: true });

  let termos: Termos | null = null;
  void criarTermos(config.base ?? '', config.locale ?? 'pt-BR', termosParaTela(TERMOS, innerWidth, innerHeight), config.rotulos ?? {}, 'lados').then(
    (t) => (termos = t),
  );
  const nota = document.getElementById('main');
  const t0 = performance.now();
  let ultimo = t0;
  let rafId = 0;
  const quadro = (agora: number): void => {
    rafId = requestAnimationFrame(quadro);
    const dt = Math.min(agora - ultimo, 50) / 1000;
    ultimo = agora;
    if (document.hidden) return;
    const t = (agora - t0) / 1000;
    camera.position.x = Math.sin(t * 0.13) * 0.5;
    camera.position.y = Math.cos(t * 0.1) * 0.3;
    camera.lookAt(0, 0, 0);
    circuito.atualizar(t, dt, camera.position.x, camera.position.y);
    termos?.atualizar(t, camera, 0, nota?.getBoundingClientRect() ?? null);
    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(quadro);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    termos?.destruir();
    canvas.remove();
  });
}

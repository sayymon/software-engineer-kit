// SPDX-License-Identifier: MIT
// Orchestrates the Ecossistema page: data, state in the URL, filters, focus, toolbar, keyboard and history.
// The side panel (painel.ts), the legend (legenda.ts) and the node search (busca.ts) are modules of their own.
// The renderer is loaded last, by dynamic import, so the page shell stays small.
import { ESTADO_PADRAO, ler, serializar, type EstadoEcossistema } from '@lib/experience/ecosystem/estado';
import { filtrarNos, type CriterioFiltro } from '@lib/experience/ecosystem/filtro';
import { arranjoEmCasca, calcularFoco, raioDaCasca, type EstadoDeFoco } from '@lib/experience/ecosystem/foco';
import { $, type BaseDoEcossistema, criarLinkBotao } from './base';
import { criarBusca } from './busca';
import { carregarModelo, type Modelo } from './dados';
import { criarLegenda } from './legenda';
import { criarPainel } from './painel';
import type { CameraSalva, EcossistemaRenderer } from './renderer';

const raiz = document.querySelector<HTMLElement>('[data-island="ecossistema"]');
if (raiz) void iniciar(raiz);

function webglDisponivel(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

async function iniciar(host: HTMLElement): Promise<void> {
  const base = host.dataset.base ?? '';
  const locale = (host.dataset.locale ?? 'pt-BR') as 'pt-BR' | 'en';
  const textos = JSON.parse(document.getElementById('eco-i18n')?.textContent ?? '{}') as Record<string, string>;
  const tr = (k: string, vars: Record<string, string | number> = {}) => (textos[k] ?? k).replace(/\{(\w+)\}/g, (_m, n: string) => String(vars[n] ?? `{${n}}`));
  const tipoRotulo = (tipo: string) => textos[`tipo.${tipo}`] ?? tipo;
  const carregando = $('eco-loading');
  const falha = $('eco-fail');
  const ao = $<HTMLElement>('eco-live');

  if (!webglDisponivel()) {
    carregando.hidden = true;
    $('eco-nowebgl').hidden = false;
    return;
  }

  let modelo: Modelo;
  let renderer: EcossistemaRenderer;
  try {
    modelo = await carregarModelo(base, locale);
    const { Renderer3D } = await import('./renderer-3d');
    renderer = new Renderer3D();
    await renderer.montar($('eco-stage'), modelo);
  } catch (e) {
    console.error(e);
    carregando.hidden = true;
    falha.hidden = false;
    $('eco-retry').onclick = () => location.reload();
    return;
  }
  carregando.hidden = true;
  host.dataset.pronto = 'true';

  // ---- state ----
  let estado: EstadoEcossistema = { ...ler(location.hash), modo: 'ecossistema' };
  let visivel: Uint8Array = new Uint8Array(modelo.n);
  let emFoco: EstadoDeFoco | null = null;
  const expandidos = new Set<string>();
  const historico: string[] = [];

  const criterio = (): CriterioFiltro => ({ camadas: estado.camadas, hubs: estado.hubs, texto: estado.texto, facetas: estado.facetas });
  const total = modelo.n;

  function gravarHash(modo: 'push' | 'replace'): void {
    const h = serializar({ ...estado, modo: 'lista' }) || '#';
    const url = h === '#' ? location.pathname + location.search : h;
    const st = { camera: renderer.lerCamera() };
    if (modo === 'push') history.pushState(st, '', url);
    else history.replaceState(st, '', url);
  }

  // ---- filters ----
  function aplicarFiltros(): void {
    visivel = filtrarNos(modelo.filtro, criterio());
    renderer.definirVisiveis(visivel);
    let quantos = 0;
    for (let i = 0; i < total; i++) quantos += visivel[i];
    let ligacoes = 0;
    const { pares } = modelo;
    for (let k = 0; k < pares.length; k += 2) if (visivel[pares[k]] && visivel[pares[k + 1]]) ligacoes++;
    $('eco-count').textContent = tr('eco.count', { visible: quantos, total, edges: ligacoes });
    $('eco-empty').hidden = quantos > 0;
    legenda.atualizar(criterio(), estado.facetas);
    // The focus follows the filters: neighbors are recomputed against the new visible set, in both directions
    // (a filter that hides neighbors, and the filter being removed). The camera stays where it is.
    if (emFoco && estado.foco !== null) {
      const i = modelo.porId.get(estado.foco);
      if (i === undefined || !visivel[i]) sairDoFoco(false);
      else {
        const rolagem = painel.elemento.scrollTop;
        focarNo(i, { empilhar: false, animar: false, manterCamera: true });
        painel.elemento.scrollTop = rolagem;
      }
    }
  }

  // ---- focus ----
  function focarNo(i: number, opcoes: { empilhar: boolean; animar?: boolean; camera?: CameraSalva; manterCamera?: boolean }): void {
    if (opcoes.empilhar && estado.foco) historico.push(estado.foco);
    const trocouDeNo = estado.foco !== modelo.ids[i];
    if (trocouDeNo) expandidos.clear();
    estado = { ...estado, foco: modelo.ids[i] };
    const f = calcularFoco(modelo.adj, i, estado.profundidade, {
      tipoDe: (k) => modelo.tipos[modelo.tipoDoNo[k]],
      hub: (k) => modelo.hubDoNo[k],
      visivel: (k) => visivel[k] === 1,
      expandidos,
    });
    emFoco = f;
    const ordenados = [...f.vizinhos].sort((a, b) => modelo.tipoDoNo[a] - modelo.tipoDoNo[b] || modelo.nomes[a].localeCompare(modelo.nomes[b], locale));
    const centro: [number, number, number] = [modelo.x[i], modelo.y[i], modelo.z[i]];
    const pontos = arranjoEmCasca(centro, ordenados.length, raioDaCasca(ordenados.length));
    const rotulados = [...ordenados].sort((a, b) => modelo.grau[b] - modelo.grau[a]).slice(0, 22);
    renderer.focar({ no: i, vizinhos: ordenados.map((k, n) => ({ i: k, pos: pontos[n] })), rotulados }, { animar: opcoes.animar ?? true });
    if (opcoes.camera) renderer.restaurarCamera(opcoes.camera);
    else if (!opcoes.manterCamera) renderer.enquadrar(i, { animar: opcoes.animar ?? true });
    host.dataset.foco = modelo.ids[i];
    host.dataset.vizinhos = String(ordenados.length);
    painel.abrir(i, f);
    $('eco-back').hidden = historico.length === 0;
    $('eco-exit').hidden = false;
    ao.textContent = tr('eco.focusLive', { name: modelo.nomes[i], type: tipoRotulo(modelo.tipos[modelo.tipoDoNo[i]]), n: f.totalDiretos });
  }

  function sairDoFoco(gravar = true): void {
    if (estado.foco === null && !emFoco) return;
    estado = { ...estado, foco: null };
    emFoco = null;
    historico.length = 0;
    renderer.focar(null, { animar: true });
    renderer.enquadrar('tudo', { animar: true });
    delete host.dataset.foco;
    delete host.dataset.vizinhos;
    $<HTMLElement>('eco-panel').hidden = true;
    $('eco-exit').hidden = true;
    $('eco-back').hidden = true;
    if (gravar) gravarHash('push');
  }

  function irPara(i: number): void {
    focarNo(i, { empilhar: true });
    gravarHash('push');
  }

  // ---- parts of the page ----
  const b0: BaseDoEcossistema = { base, locale, modelo, tr, tipoRotulo, linkBotao: criarLinkBotao(modelo, irPara) };
  const painel = criarPainel(b0, expandidos, {
    atual: () => estado.foco,
    refocar: (i) => focarNo(i, { empilhar: false, animar: false }),
  });
  const legenda = criarLegenda(b0, (faceta, valor) => {
    const atual = new Set(estado.facetas[faceta] ?? []);
    if (atual.has(valor)) atual.delete(valor);
    else atual.add(valor);
    const facetas = { ...estado.facetas, [faceta]: atual } as Record<string, ReadonlySet<string>>;
    if (!atual.size) delete facetas[faceta];
    estado = { ...estado, facetas };
    aplicarFiltros();
    gravarHash('replace');
  });
  const { campo: busca, resultados } = criarBusca(b0, estado.texto, {
    comHubs: () => estado.hubs,
    escolher: (i) => {
      estado = { ...estado, texto: '' };
      aplicarFiltros();
      irPara(i);
    },
  });

  // ---- toolbar ----
  const maisBtn = $<HTMLButtonElement>('eco-more');
  maisBtn.onclick = () => {
    const aberto = host.dataset.controles === 'aberto';
    if (aberto) delete host.dataset.controles;
    else host.dataset.controles = 'aberto';
    maisBtn.setAttribute('aria-expanded', String(!aberto));
  };
  const hubsBox = $<HTMLInputElement>('eco-hubs');
  hubsBox.checked = estado.hubs;
  hubsBox.onchange = () => {
    estado = { ...estado, hubs: hubsBox.checked };
    aplicarFiltros();
    gravarHash('replace');
  };
  const prof = $<HTMLSelectElement>('eco-depth');
  prof.value = String(estado.profundidade);
  prof.onchange = () => {
    estado = { ...estado, profundidade: prof.value === '2' ? 2 : 1 };
    if (estado.foco !== null) {
      const i = modelo.porId.get(estado.foco);
      if (i !== undefined) focarNo(i, { empilhar: false, animar: false });
    }
    gravarHash('replace');
  };
  const giro = $<HTMLInputElement>('eco-rotate');
  giro.onchange = () => renderer.definirRotacaoAutomatica(giro.checked);
  renderer.definirRotacaoAutomatica(giro.checked);
  $('eco-recenter').onclick = () => renderer.enquadrar(emFoco ? (modelo.porId.get(estado.foco ?? '') ?? 'tudo') : 'tudo', { animar: true });
  $('eco-back').onclick = () => {
    const anterior = historico.pop();
    const i = anterior ? modelo.porId.get(anterior) : undefined;
    if (i !== undefined) {
      focarNo(i, { empilhar: false });
      gravarHash('push');
    }
  };
  $('eco-exit').onclick = () => sairDoFoco();
  $('eco-close').onclick = () => sairDoFoco();
  $('eco-clear').onclick = () => {
    estado = { ...estado, texto: '', facetas: {}, hubs: false, camadas: new Set(ESTADO_PADRAO.camadas) };
    busca.value = '';
    hubsBox.checked = false;
    aplicarFiltros();
    gravarHash('replace');
  };

  // ---- keyboard ----
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && estado.foco !== null && document.activeElement !== busca) sairDoFoco();
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && (painel.elemento.contains(document.activeElement) || resultados.contains(document.activeElement))) {
      const escopo = resultados.contains(document.activeElement) ? resultados : painel.elemento;
      const botoes = [...escopo.querySelectorAll<HTMLButtonElement>('button.eco-chip')];
      const k = botoes.indexOf(document.activeElement as HTMLButtonElement);
      if (k >= 0) {
        botoes[(k + (e.key === 'ArrowDown' ? 1 : -1) + botoes.length) % botoes.length].focus();
        e.preventDefault();
      }
    }
  });

  // ---- hover tooltip ----
  const dica = $('eco-tip');
  renderer.aoPassarNo((i, tela) => {
    if (i === null) {
      dica.hidden = true;
      host.style.cursor = '';
      return;
    }
    dica.textContent = `${modelo.nomes[i]} · ${tipoRotulo(modelo.tipos[modelo.tipoDoNo[i]])}`;
    dica.style.transform = `translate(${tela.x + 14}px, ${tela.y + 14}px)`;
    dica.hidden = false;
    host.style.cursor = 'pointer';
  });
  renderer.aoClicarNo((i) => irPara(i));
  renderer.aoClicarFundo(() => {
    if (estado.foco !== null) sairDoFoco();
  });

  // ---- history (browser back restores focus, filters and camera) ----
  window.addEventListener('popstate', (e) => {
    const novo = ler(location.hash);
    estado = { ...novo, modo: 'ecossistema' };
    hubsBox.checked = estado.hubs;
    prof.value = String(estado.profundidade);
    busca.value = estado.texto;
    aplicarFiltros();
    const cam = (e.state as { camera?: CameraSalva } | null)?.camera;
    if (estado.foco) {
      const i = modelo.porId.get(estado.foco);
      if (i !== undefined) focarNo(i, { empilhar: false, animar: false, camera: cam });
    } else {
      emFoco = null;
      renderer.focar(null, { animar: false });
      $<HTMLElement>('eco-panel').hidden = true;
      $('eco-exit').hidden = true;
      if (cam) renderer.restaurarCamera(cam);
      else renderer.enquadrar('tudo', { animar: false });
    }
  });

  // ---- language links keep the state in the fragment ----
  document.querySelectorAll<HTMLAnchorElement>('[data-lang-link]').forEach((a) => {
    a.addEventListener('click', () => {
      a.hash = location.hash;
    });
  });

  // ---- boot ----
  legenda.montar();
  aplicarFiltros();
  if (estado.foco) {
    const i = modelo.porId.get(estado.foco);
    if (i !== undefined && visivel[i]) focarNo(i, { empilhar: false, animar: false });
    else {
      $('eco-notice').textContent = tr('eco.notFound', { id: estado.foco });
      $('eco-notice').hidden = false;
      estado = { ...estado, foco: null };
    }
  }
}

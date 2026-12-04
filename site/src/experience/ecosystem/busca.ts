// SPDX-License-Identifier: MIT
// Node search of the Ecossistema: up to 8 matches by name (prefix first, then the most linked), keyboard navigation,
// and a pick that clears the text filter and focuses the node.
import { normalizar } from '@lib/experience/ecosystem/filtro';
import { $, type BaseDoEcossistema } from './base';

export interface AcoesDaBusca {
  /** Whether hubs are shown; hidden hubs are not offered. */
  comHubs(): boolean;
  /** A result was picked: the text filter is cleared and the node gets the focus. */
  escolher(i: number): void;
}

export interface BuscaDoEcossistema {
  readonly campo: HTMLInputElement;
  readonly resultados: HTMLElement;
}

export function criarBusca(b0: BaseDoEcossistema, textoInicial: string, acoes: AcoesDaBusca): BuscaDoEcossistema {
  const { modelo, tr, tipoRotulo, linkBotao } = b0;
  const total = modelo.n;
  const busca = $<HTMLInputElement>('eco-q');
  const resultados = $('eco-results');
  busca.value = textoInicial;
  function resultadosDaBusca(termo: string): number[] {
    const t = normalizar(termo);
    if (!t) return [];
    const achados: Array<{ i: number; r: number }> = [];
    for (let i = 0; i < total; i++) {
      if (modelo.hubDoNo[i] && !acoes.comHubs()) continue;
      const n = modelo.filtro.texto[i];
      const p = n.indexOf(t);
      if (p < 0) continue;
      achados.push({ i, r: (p === 0 ? 0 : 1000) - modelo.grau[i] });
    }
    return achados
      .sort((a, b) => a.r - b.r)
      .slice(0, 8)
      .map((a) => a.i);
  }
  function mostrarResultados(): void {
    const lista = resultadosDaBusca(busca.value);
    resultados.replaceChildren();
    resultados.hidden = !busca.value.trim();
    if (!lista.length && busca.value.trim()) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = tr('eco.search.none');
      resultados.append(li);
      return;
    }
    for (const i of lista) {
      const li = document.createElement('li');
      li.append(linkBotao(i, `${modelo.nomes[i]} · ${tipoRotulo(modelo.tipos[modelo.tipoDoNo[i]])}`));
      const b = li.querySelector('button')!;
      b.onclick = () => {
        resultados.hidden = true;
        busca.value = '';
        acoes.escolher(i);
      };
      resultados.append(li);
    }
  }
  resultados.onmousedown = (e) => e.preventDefault();
  busca.oninput = mostrarResultados;
  busca.onkeydown = (e) => {
    if (e.key === 'Enter') {
      const primeiro = resultados.querySelector<HTMLButtonElement>('button');
      if (primeiro) {
        e.preventDefault();
        primeiro.click();
      }
    } else if (e.key === 'ArrowDown') {
      resultados.querySelector<HTMLButtonElement>('button')?.focus();
      e.preventDefault();
    } else if (e.key === 'Escape') {
      busca.value = '';
      mostrarResultados();
    }
  };
  busca.addEventListener('blur', () => setTimeout(() => (resultados.hidden = true), 150));

  return { campo: busca, resultados };
}

// SPDX-License-Identifier: MIT
// Legend of the Ecossistema: groups with their tipos, each with its icon, color, count and filter toggle.
import { COR_DO_GRUPO, GRUPOS, corDe, formaDe, grupoDe } from '@lib/experience/ecosystem/camadas';
import type { EstadoEcossistema } from '@lib/experience/ecosystem/estado';
import { contarFaceta, type CriterioFiltro } from '@lib/experience/ecosystem/filtro';
import { $, type BaseDoEcossistema } from './base';
import { icone } from './icones';

export interface LegendaDoEcossistema {
  montar(): void;
  /** Counts and pressed state for the current filters. */
  atualizar(criterio: CriterioFiltro, facetas: EstadoEcossistema['facetas']): void;
}

export function criarLegenda(b0: BaseDoEcossistema, alternar: (faceta: 'grupo' | 'tipo', valor: string) => void): LegendaDoEcossistema {
  const { locale, modelo, tr, tipoRotulo } = b0;
  const legenda = $('eco-legend-list');
  function montar(): void {
    legenda.replaceChildren();
    const presentes = [...new Set(modelo.tipos)];
    for (const g of GRUPOS) {
      if (g === 'hubs') continue;
      const tipos = presentes.filter((t) => grupoDe(t) === g).sort((a, b) => tipoRotulo(a).localeCompare(tipoRotulo(b), locale));
      if (!tipos.length) continue;
      const det = document.createElement('details');
      det.className = 'eco-legend-group';
      det.open = true;
      const sum = document.createElement('summary');
      const seta = document.createElement('span');
      seta.className = 'eco-chevron';
      seta.setAttribute('aria-hidden', 'true');
      sum.title = tr('eco.toggleGroup');
      const cabeca = document.createElement('button');
      cabeca.type = 'button';
      cabeca.className = 'eco-legend-item eco-legend-head';
      cabeca.dataset.grupo = g;
      cabeca.setAttribute('aria-pressed', 'false');
      const nome = document.createElement('span');
      nome.textContent = tr(`eco.group.${g}`);
      nome.style.color = COR_DO_GRUPO[g];
      const cont = document.createElement('span');
      cont.className = 'eco-legend-count';
      cont.dataset.cont = g;
      cabeca.append(nome, cont);
      cabeca.onclick = (e) => {
        e.preventDefault();
        alternar('grupo', g);
      };
      sum.append(seta, cabeca);
      const ul = document.createElement('ul');
      for (const t of tipos) {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'eco-legend-item';
        b.dataset.tipo = t;
        b.setAttribute('aria-pressed', 'false');
        const n = document.createElement('span');
        n.textContent = tipoRotulo(t);
        const c = document.createElement('span');
        c.className = 'eco-legend-count';
        c.dataset.contTipo = t;
        b.append(icone(formaDe(t), corDe(t), 16), n, c);
        b.onclick = () => alternar('tipo', t);
        li.append(b);
        ul.append(li);
      }
      det.append(sum, ul);
      legenda.append(det);
    }
  }
  const grupos = () => [...legenda.querySelectorAll<HTMLDetailsElement>('details.eco-legend-group')];
  const alternarTodos = $<HTMLButtonElement>('eco-legend-toggle');
  alternarTodos.onclick = () => {
    const abrir = grupos().some((d) => !d.open);
    for (const d of grupos()) d.open = abrir;
    alternarTodos.textContent = abrir ? tr('eco.collapseAll') : tr('eco.expandAll');
  };
  legenda.addEventListener('toggle', () => (alternarTodos.textContent = grupos().every((d) => d.open) ? tr('eco.collapseAll') : tr('eco.expandAll')), true);
  function atualizar(criterio: CriterioFiltro, facetas: EstadoEcossistema['facetas']): void {
    const porGrupo = contarFaceta(modelo.filtro, criterio, 'grupo');
    const porTipo = contarFaceta(modelo.filtro, criterio, 'tipo');
    for (const el of legenda.querySelectorAll<HTMLElement>('[data-cont]')) el.textContent = String(porGrupo.get(el.dataset.cont ?? '') ?? 0);
    for (const el of legenda.querySelectorAll<HTMLElement>('[data-cont-tipo]')) el.textContent = String(porTipo.get(el.dataset.contTipo ?? '') ?? 0);
    for (const b of legenda.querySelectorAll<HTMLButtonElement>('[data-grupo]'))
      b.setAttribute('aria-pressed', String(facetas.grupo?.has(b.dataset.grupo ?? '') ?? false));
    for (const b of legenda.querySelectorAll<HTMLButtonElement>('[data-tipo]'))
      b.setAttribute('aria-pressed', String(facetas.tipo?.has(b.dataset.tipo ?? '') ?? false));
  }

  return {
    montar() {
      montar();
      alternarTodos.textContent = tr('eco.collapseAll');
    },
    atualizar,
  };
}

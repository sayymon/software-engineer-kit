// SPDX-License-Identifier: MIT
// Side panel of the Ecossistema: the focused node with its description, links, facts, neighbors by type (folded or
// as expandable groups) and the on-demand detail of a flow. Descriptions, facts and shards load lazily and are cached.
import { GRUPOS, corDe, formaDe } from '@lib/experience/ecosystem/camadas';
import type { Fato } from '@lib/experience/ecosystem/fatos';
import type { EstadoDeFoco } from '@lib/experience/ecosystem/foco';
import type { ShardDetalhe } from '@lib/experience/ecosystem/payload';
import { $, type BaseDoEcossistema } from './base';
import { carregarFatos, carregarIndice, carregarShard, type ItemIndice } from './dados';
import { icone } from './icones';

export interface FocoDoPainel {
  /** Id of the focused node; async loads drop their result when the focus moved on. */
  atual(): string | null;
  /** Re-focuses the node after a group was expanded or collapsed. */
  refocar(i: number): void;
}

export interface PainelDoEcossistema {
  readonly elemento: HTMLElement;
  abrir(i: number, f: EstadoDeFoco): void;
}

export function criarPainel(b0: BaseDoEcossistema, expandidos: Set<string>, foco: FocoDoPainel): PainelDoEcossistema {
  const { base, locale, modelo, tr, tipoRotulo, linkBotao } = b0;
  const painel = $<HTMLElement>('eco-panel');
  const corpo = $('eco-panel-body');
  let indice: Map<string, ItemIndice> | null = null;
  const fatosCache = new Map<string, Record<string, Fato[]> | null>();

  function abrir(i: number, f: EstadoDeFoco): void {
    const tipo = modelo.tipos[modelo.tipoDoNo[i]];
    const grupo = GRUPOS[modelo.grupoDoNo[i]];
    painel.hidden = false;
    painel.style.setProperty('--eco-accent', corDe(tipo));
    corpo.replaceChildren();
    const h = document.createElement('h2');
    h.textContent = modelo.nomes[i];
    h.id = 'eco-panel-title';
    const selo = document.createElement('p');
    selo.className = 'eco-kind';
    selo.append(icone(formaDe(tipo), corDe(tipo), 16), document.createTextNode(` ${tipoRotulo(tipo)} · ${tr(`eco.group.${grupo}`)}`));
    const desc = document.createElement('p');
    desc.className = 'eco-desc';
    desc.textContent = '…';
    const acoes = document.createElement('p');
    acoes.className = 'eco-actions';
    corpo.append(selo, h, desc, acoes);
    void (async () => {
      indice ??= await carregarIndice(base, locale).catch(() => new Map<string, ItemIndice>());
      if (modelo.ids[i] !== foco.atual()) return;
      const item = indice.get(modelo.ids[i]);
      desc.textContent = item?.descricao || tr('eco.noDescription');
      if (item?.fallback) {
        const m = document.createElement('span');
        m.className = 'eco-fallback-mark';
        m.textContent = ` ${tr('eco.fallbackMark')}`;
        desc.append(m);
      }
      if (item) {
        const a = document.createElement('a');
        a.href = item.url;
        a.className = 'eco-btn eco-btn-primary';
        a.textContent = tr('eco.open');
        acoes.append(a);
      }
      const demanda = await demandaDoNo(i);
      if (demanda && (tipo === 'tarefa' || tipo === 'raia')) {
        const alvo = indice.get(demanda);
        if (alvo && modelo.ids[i] === foco.atual()) {
          const a = document.createElement('a');
          a.href = alvo.url;
          a.className = 'eco-btn';
          a.textContent = tr('eco.openFlow');
          acoes.append(a);
        }
      }
    })();
    const vizTitulo = document.createElement('h3');
    vizTitulo.textContent = `${tr('eco.neighbors')} · ${tr('eco.neighborsCount', { n: f.totalDiretos })}`;
    void (async () => {
      const mapa = await fatosDoTipo(tipo);
      const fatos = mapa?.[modelo.ids[i]];
      if (!fatos?.length || modelo.ids[i] !== foco.atual()) return;
      const dl = document.createElement('dl');
      dl.className = 'eco-facts';
      for (const fato of fatos) {
        const dt = document.createElement('dt');
        dt.textContent = fato.rotulo;
        const dd = document.createElement('dd');
        if (fato.valor) dd.textContent = fato.valor;
        if (fato.fonte) {
          const s = document.createElement('small');
          s.textContent = ` (${fato.fonte}${fato.data ? `, ${fato.data}` : ''})`;
          dd.append(s);
        }
        for (const id of fato.ids ?? []) {
          const idx = modelo.porId.get(id);
          if (idx !== undefined) dd.append(linkBotao(idx));
        }
        dl.append(dt, dd);
      }
      const titulo = document.createElement('h3');
      titulo.textContent = tr('eco.facts');
      corpo.insertBefore(titulo, vizTitulo);
      corpo.insertBefore(dl, vizTitulo);
    })();
    corpo.append(vizTitulo);
    if (f.grupos.length) {
      for (const g of f.grupos) {
        const bloco = document.createElement('div');
        bloco.className = 'eco-group';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'eco-btn';
        b.setAttribute('aria-expanded', String(g.expandido));
        b.textContent = g.expandido
          ? tr('eco.hideGroup', { type: tipoRotulo(g.tipo) })
          : tr('eco.showGroup', { n: g.membros.length, type: tipoRotulo(g.tipo) });
        b.onclick = () => {
          if (g.expandido) expandidos.delete(g.tipo);
          else expandidos.add(g.tipo);
          foco.refocar(i);
        };
        bloco.append(b);
        if (g.expandido) {
          const ul = document.createElement('ul');
          ul.className = 'eco-list';
          for (const k of g.membros.slice(0, 80)) {
            const li = document.createElement('li');
            li.append(linkBotao(k));
            ul.append(li);
          }
          bloco.append(ul);
        }
        corpo.append(bloco);
      }
    } else {
      const porTipo = new Map<string, number[]>();
      for (const k of f.vizinhos)
        (porTipo.get(modelo.tipos[modelo.tipoDoNo[k]]) ?? porTipo.set(modelo.tipos[modelo.tipoDoNo[k]], []).get(modelo.tipos[modelo.tipoDoNo[k]])!).push(k);
      for (const [t, lista] of [...porTipo.entries()].sort((a, b) => b[1].length - a[1].length)) {
        const det = document.createElement('details');
        det.open = lista.length <= 12;
        const sum = document.createElement('summary');
        sum.textContent = `${tipoRotulo(t)} (${lista.length})`;
        const ul = document.createElement('ul');
        ul.className = 'eco-list';
        for (const k of lista) {
          const li = document.createElement('li');
          li.append(linkBotao(k));
          ul.append(li);
        }
        det.append(sum, ul);
        corpo.append(det);
      }
    }
    if (f.omitidos > 0) {
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = tr('eco.omitted', { n: f.omitidos });
      corpo.append(p);
    }
    corpo.append(detalhesBloco(i));
    painel.scrollTop = 0;
    (h as HTMLElement).tabIndex = -1;
  }

  async function demandaDoNo(i: number): Promise<string | null> {
    const tipo = modelo.tipos[modelo.tipoDoNo[i]];
    if (tipo === 'demanda') return modelo.ids[i];
    const mapa = await fatosDoTipo(tipo);
    const dem = mapa?.[modelo.ids[i]]?.find((f) => f.rotulo === 'Demanda')?.ids?.[0];
    return dem ?? null;
  }

  async function fatosDoTipo(tipo: string): Promise<Record<string, Fato[]> | null> {
    if (!fatosCache.has(tipo)) fatosCache.set(tipo, await carregarFatos(base, locale, tipo));
    return fatosCache.get(tipo) ?? null;
  }

  function detalhesBloco(i: number): HTMLElement {
    const bloco = document.createElement('div');
    bloco.className = 'eco-detail';
    const tipo = modelo.tipos[modelo.tipoDoNo[i]];
    if (!['demanda', 'raia', 'tarefa'].includes(tipo)) return bloco;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'eco-btn';
    b.textContent = tr('eco.details');
    const saida = document.createElement('div');
    saida.setAttribute('aria-live', 'polite');
    b.onclick = async () => {
      b.disabled = true;
      saida.textContent = tr('eco.detailsLoading');
      try {
        const dem = (await demandaDoNo(i)) ?? 'comum';
        const shard: ShardDetalhe = await carregarShard(base, locale, dem);
        const id = modelo.ids[i];
        const ligados = new Set<string>();
        for (const n of shard.nos) if (n[3] === id) ligados.add(n[0]);
        for (const [s, t] of shard.arestas) {
          if (s === id) ligados.add(t);
          if (t === id) ligados.add(s);
        }
        const nos = shard.nos.filter((n) => ligados.has(n[0]));
        saida.replaceChildren();
        if (!nos.length) {
          saida.textContent = tr('eco.detailsNone');
          return;
        }
        const porTipo = new Map<string, string[]>();
        for (const n of nos) (porTipo.get(shard.tipos[n[1]]) ?? porTipo.set(shard.tipos[n[1]], []).get(shard.tipos[n[1]])!).push(n[2]);
        for (const [t, nomes] of porTipo) {
          const det = document.createElement('details');
          const sum = document.createElement('summary');
          sum.textContent = `${tipoRotulo(t)} (${nomes.length})`;
          const ul = document.createElement('ul');
          ul.className = 'eco-plain';
          for (const nome of nomes) {
            const li = document.createElement('li');
            li.textContent = nome;
            ul.append(li);
          }
          det.append(sum, ul);
          saida.append(det);
        }
      } catch {
        saida.textContent = tr('eco.detailsFail');
        b.disabled = false;
      }
    };
    bloco.append(b, saida);
    return bloco;
  }

  return { elemento: painel, abrir };
}

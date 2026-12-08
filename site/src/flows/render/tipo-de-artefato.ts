// SPDX-License-Identifier: MIT
// Middle of an artifact type note: its artifacts grouped by subtype, in the order the taxonomy declares them.
import { parseWikilinks } from '@lib/common/wikilinks';
import type { Page } from '@lib/kit';
import { type Campos, facts } from '../../common/render/entity';
import { type Html, html } from '../../common/render/html';
import { type Ctx, label, linkList, section } from '../../common/render/util';

export function corpoDoTipoDeArtefato(ctx: Ctx, page: Page, campos: Campos): Html {
  const d = page.entity.data;
  const links = Array.isArray(d.relacoes) ? (d.relacoes as string[]) : [];
  const subtipos = Array.isArray(d.subtipos) ? (d.subtipos as Array<{ id: string; rotulo: string }>) : [];
  const subtipoDe = (link: string) => ctx.index.resolve(parseWikilinks(link)[0]?.id ?? '')?.entity.data.subtipo;
  const grupos = subtipos.map((s) => ({
    rotulo: ctx.t.has(`v.subtipo.${s.id}`) ? ctx.t(`v.subtipo.${s.id}`) : s.rotulo,
    itens: links.filter((l) => subtipoDe(l) === s.id),
  }));
  const outros = links.filter((l) => !subtipos.some((s) => s.id === subtipoDe(l)));
  if (outros.length) grupos.push({ rotulo: ctx.t('artefato.semSubtipo'), itens: outros });
  const comItens = grupos.filter((g) => g.itens.length);
  const vazios = grupos.filter((g) => !g.itens.length).map((g) => g.rotulo);
  return html`${facts(ctx, d, campos.facts)}${section(
    label(ctx, 'relacoes'),
    html`${comItens.map((g) => html`<h3>${g.rotulo} <span class="count">${g.itens.length}</span></h3>${linkList(ctx, g.itens, true)}`)}${
      vazios.length > 0 && html`<p class="muted">${ctx.t('artefato.subtiposVazios')}: ${vazios.join(', ')}</p>`
    }`,
    'rel',
  )}`;
}

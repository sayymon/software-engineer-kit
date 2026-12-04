// SPDX-License-Identifier: MIT
// Assembly of one view (`visao`, `raia:<id>` or `completo`) from the node set, edges and cross-demand links.
// ---------------------------------------------------------------------- assembly
import type { Contexto } from '../graph/contexto';
import { clarear, escurecer } from './cores';
import { chaveNatural, cmpKey } from './order';
import {
  type Aresta,
  type Ligacoes,
  aresta,
  arestaPonteTexto,
  arestaTexto,
  chaveAresta,
  classeChamada,
  classeDoNo,
  classeRaia,
  classesLegenda,
  classeSub,
  classeSubCond,
  corRaia,
  declaracaoNo,
  declaracaoSubtarefa,
  defClasse,
  idTs,
  indice,
  legenda,
  ordenar,
  pontes,
  subtarefasDoNo,
} from './pecas';
import { escaparRotulo, FONTE_GATEWAY_PX, idSg, or, sanitizarId, truthy } from './texto';
import type { Diagrama, Item } from './types';

export function montar(
  ctx: Contexto,
  raiasVisiveis: string[],
  ids: Set<string>,
  arestasBase: Aresta[],
  ligacoes: Ligacoes,
  comPontes: boolean,
  comLegenda: boolean,
  subtarefas = false,
  agruparRaias = true,
): Diagrama {
  const chamadasIds = new Set([...ids].filter((i) => (ctx.nos.get(i) as Item).tipo === 'chamada').map((i) => (ctx.nos.get(i) as Item).raia_chamada));
  const visiveis = new Set(raiasVisiveis);
  const chamadasSemSubgraph = ctx.ordemRaias.filter((r) => chamadasIds.has(r) && !visiveis.has(r));
  const comSub = ordenar(ctx, ids).filter((i) => subtarefasDoNo(ctx.nos.get(i) as Item).length > 0);
  const saidaDe = new Map<string, string>();
  if (subtarefas) {
    for (const i of comSub) {
      const subs = subtarefasDoNo(ctx.nos.get(i) as Item);
      saidaDe.set(i, String(subs[subs.length - 1].id));
    }
  }
  const legendaSub = comLegenda && subtarefas && comSub.length > 0;
  const legendaCond = legendaSub && comSub.some((i) => subtarefasDoNo(ctx.nos.get(i) as Item).some((s) => truthy(s.quando)));
  const linhas: string[] = ['flowchart LR'];
  if (comLegenda) linhas.push(...legenda(ctx, chamadasSemSubgraph, legendaSub, legendaCond).map((x) => '  ' + x));
  const cadeia: Aresta[] = [];
  for (const rid of raiasVisiveis) {
    const raia = ctx.raias.get(rid) as Item;
    const titulo = `<b>${escaparRotulo(or(raia.nome, rid))}</b>`;
    if (agruparRaias) {
      linhas.push(`  subgraph ${idSg(rid)}["${titulo}"]`);
      linhas.push('    direction LR');
    }
    for (const i of ordenar(ctx, ids)) {
      const no = ctx.nos.get(i) as Item;
      if (no.raia !== rid) continue;
      if (subtarefas && saidaDe.has(i)) {
        const subs = subtarefasDoNo(no);
        const rotTarefa = `<b>${escaparRotulo(or(no.rotulo, i))}</b>`;
        linhas.push(`    subgraph ${idTs(i)}["${rotTarefa}"]`);
        linhas.push('      direction LR');
        linhas.push('      ' + declaracaoNo(ctx, no));
        for (const sub of subs) linhas.push('      ' + declaracaoSubtarefa(sub, ctx.papeis));
        linhas.push('    end');
        let anterior = i;
        for (const sub of subs) {
          cadeia.push(aresta(anterior, String(sub.id), ''));
          anterior = String(sub.id);
        }
      } else {
        linhas.push('    ' + declaracaoNo(ctx, no, !subtarefas));
      }
    }
    if (agruparRaias) linhas.push('  end');
  }
  const arestas = arestasBase.map((a) => aresta(saidaDe.get(a.origem) ?? a.origem, a.destino, a.rotulo, a.tracejada));
  const vistas = new Set<string>();
  const unicas: Aresta[] = [];
  for (const a of [...cadeia, ...arestas]) {
    const k = chaveAresta(a);
    if (!vistas.has(k)) {
      vistas.add(k);
      unicas.push(a);
    }
  }
  for (const a of unicas) linhas.push('  ' + arestaTexto(a));
  let pontesIds: string[] = [];
  if (comPontes) {
    const p = pontes(ctx, ids, ligacoes);
    pontesIds = p.ids;
    linhas.push(...p.decl.map((d) => '  ' + d));
    linhas.push(...p.arestas.map((a) => '  ' + arestaPonteTexto(aresta(saidaDe.get(a.origem) ?? a.origem, a.destino, a.rotulo, a.tracejada))));
  }
  for (const rid of ctx.ordemRaias) {
    const cor = corRaia(ctx, rid);
    linhas.push('  ' + defClasse(classeRaia(ctx, rid), cor, escurecer(cor, 0.4), 1));
  }
  const porIndice = (a: string, b: string) => indice(ctx, a) - indice(ctx, b);
  if (subtarefas && comSub.length) {
    const raiasSub = [...new Set(comSub.map((i) => String((ctx.nos.get(i) as Item).raia)))].sort(porIndice);
    for (const rid of raiasSub) {
      const cor = corRaia(ctx, rid);
      linhas.push('  ' + defClasse(classeSub(ctx, rid), clarear(cor, 0.55), escurecer(cor, 0.4), 1) + ',font-size:12px');
    }
    const raiasCond = [
      ...new Set(comSub.filter((i) => subtarefasDoNo(ctx.nos.get(i) as Item).some((s) => truthy(s.quando))).map((i) => String((ctx.nos.get(i) as Item).raia))),
    ].sort(porIndice);
    for (const rid of raiasCond) {
      const cor = corRaia(ctx, rid);
      linhas.push('  ' + defClasse(classeSubCond(ctx, rid), clarear(cor, 0.55), escurecer(cor, 0.4), 2) + ',font-size:12px,stroke-dasharray:4 3');
    }
  }
  const paresMap = new Map<string, [string, string]>();
  for (const i of ids) {
    const n = ctx.nos.get(i) as Item;
    if (n.tipo === 'chamada') paresMap.set(JSON.stringify([n.raia, n.raia_chamada]), [String(n.raia), String(n.raia_chamada)]);
  }
  const pares = [...paresMap.values()].sort((a, b) => porIndice(a[0], b[0]) || porIndice(a[1], b[1]));
  for (const [chamadora, chamada] of pares) {
    linhas.push('  ' + defClasse(classeChamada(ctx, chamadora, chamada), corRaia(ctx, chamada), corRaia(ctx, chamadora), 4));
  }
  linhas.push(`  classDef gw font-size:${FONTE_GATEWAY_PX}px`);
  linhas.push('  classDef ponte fill:#FFFFFF,stroke:#555555,stroke-width:2px,stroke-dasharray:5 3,color:#000000');
  if (comLegenda) linhas.push(...classesLegenda(ctx, chamadasSemSubgraph, legendaSub, legendaCond).map((x) => '  ' + x));
  const porClasse = new Map<string, string[]>();
  const push = (k: string, v: string) => {
    if (!porClasse.has(k)) porClasse.set(k, []);
    (porClasse.get(k) as string[]).push(v);
  };
  for (const i of ordenar(ctx, ids)) push(classeDoNo(ctx, ctx.nos.get(i) as Item), sanitizarId(i));
  if (subtarefas) {
    for (const i of comSub) {
      for (const s of subtarefasDoNo(ctx.nos.get(i) as Item)) {
        const raia = String((ctx.nos.get(i) as Item).raia);
        push((truthy(s.quando) ? classeSubCond : classeSub)(ctx, raia), sanitizarId(String(s.id)));
      }
    }
  }
  for (const classe of [...porClasse.keys()].sort((a, b) => cmpKey(chaveNatural(a), chaveNatural(b)))) {
    linhas.push(`  class ${(porClasse.get(classe) as string[]).join(',')} ${classe}`);
  }
  const gateways = ordenar(ctx, ids)
    .filter((i) => (ctx.nos.get(i) as Item).tipo === 'bifurcacao')
    .map(sanitizarId);
  if (gateways.length) linhas.push(`  class ${gateways.join(',')} gw`);
  if (pontesIds.length) linhas.push(`  class ${pontesIds.join(',')} ponte`);
  for (const rid of agruparRaias ? raiasVisiveis : []) {
    const cor = corRaia(ctx, rid);
    linhas.push(`  style ${idSg(rid)} fill:${clarear(cor, 0.85)},stroke:${cor},stroke-width:3px,color:#000000`);
  }
  if (subtarefas) {
    for (const i of comSub) {
      const cor = corRaia(ctx, String((ctx.nos.get(i) as Item).raia));
      linhas.push(`  style ${idTs(i)} fill:${clarear(cor, 0.94)},stroke:${escurecer(cor, 0.3)},` + 'stroke-width:1.5px,stroke-dasharray:5 3,color:#000000');
    }
  }
  const mapaIds: Record<string, string> = {};
  for (const i of ordenar(ctx, ids)) mapaIds[sanitizarId(i)] = i;
  if (subtarefas) {
    for (const i of comSub) for (const s of subtarefasDoNo(ctx.nos.get(i) as Item)) mapaIds[sanitizarId(String(s.id))] = String(s.id);
  }
  return { texto: linhas.join('\n') + '\n', mapaIds };
}

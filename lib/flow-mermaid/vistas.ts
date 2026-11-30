// SPDX-License-Identifier: MIT
// Extra views of a demand (spec fluxo-de-demanda, Requirement 4), generated from the guide like the flowchart:
//  - Por papel (`swimlane-beta`): the steps of one lane in bands by role, so the hand-offs between roles show;
//  - Linha da demanda (`timeline`): the working lanes in flow order, each with the artifacts it delivers.
// Labels are quoted, so accents and punctuation never break the Mermaid grammar.
import { contexto, isMap } from '../flow-graph/contexto';
import { sanitizarId } from './index';
import type { Item } from './types';

const MAX_EVENTOS = 6;
const texto = (v: unknown): string => String(v ?? '').replace(/"/g, "'").replace(/\s+/g, ' ').trim();

/** Role of each Nó of the lane: its own, else the previous one in flow order (the first known one for the opening Nós). */
function papeisDosNos(nos: Item[]): Map<string, string> {
  const primeiro = nos.find((n) => typeof n.papel === 'string')?.papel as string | undefined;
  const saida = new Map<string, string>();
  let atual = primeiro ?? '';
  for (const n of nos) {
    if (typeof n.papel === 'string') atual = n.papel;
    saida.set(String(n.id), atual);
  }
  return saida;
}

function forma(n: Item, rotulo: string): string {
  switch (n.tipo) {
    case 'bifurcacao':
      return `{"${rotulo}"}`;
    case 'inicio':
    case 'fim':
      return `(["${rotulo}"])`;
    case 'chamada':
      return `[["${rotulo}"]]`;
    default:
      return `["${rotulo}"]`;
  }
}

/** `swimlane-beta` of one lane: a band per role, the Nós in flow order, the transitions inside the lane. */
export function gerarPorPapel(doc: Item, demandaId: string, raiaId: string): string {
  const c = contexto(doc, demandaId);
  const nos = c.ordemNos.map((id) => c.nos.get(id) as Item).filter((n) => n.raia === raiaId);
  if (nos.length === 0) return '';
  const papelDe = papeisDosNos(nos);
  const ids = new Set(nos.map((n) => String(n.id)));
  const nomeDaRaia = (rid: unknown) => texto(c.todasRaias.get(String(rid))?.nome ?? rid);
  const rotulo = (n: Item) => (n.tipo === 'chamada' ? `→ ${nomeDaRaia(n.raia_chamada)}` : texto(n.rotulo ?? n.id));
  // The Subtarefas carry most of the hand-offs: each one sits in the band of its own role, tied to its task by a dashed arrow.
  const subtarefas = nos.flatMap((n) =>
    (Array.isArray(n.subtarefas) ? n.subtarefas.filter(isMap) : []).map((sub: Item) => ({
      id: String(sub.id),
      papel: typeof sub.papel === 'string' ? sub.papel : papelDe.get(String(n.id)) ?? '',
      rotulo: `${sub.quando ? '◆ ' : ''}${texto(sub.rotulo ?? sub.id)}`,
      tarefa: String(n.id),
    })),
  );
  const faixas = [...new Set([...nos.map((n) => papelDe.get(String(n.id)) ?? ''), ...subtarefas.map((x) => x.papel)])];
  const linhas = ['swimlane-beta'];
  for (const p of faixas) {
    linhas.push(`  subgraph ${sanitizarId(`papel_${p || 'fluxo'}`)}["${texto(c.papeis.get(p) ?? (p || 'Fluxo'))}"]`);
    for (const n of nos.filter((x) => (papelDe.get(String(x.id)) ?? '') === p)) linhas.push(`    ${sanitizarId(String(n.id))}${forma(n, rotulo(n))}`);
    for (const sub of subtarefas.filter((x) => x.papel === p)) linhas.push(`    ${sanitizarId(sub.id)}("${sub.rotulo}")`);
    linhas.push('  end');
  }
  for (const sub of subtarefas) linhas.push(`  ${sanitizarId(sub.tarefa)} -.-> ${sanitizarId(sub.id)}`);
  for (const n of nos)
    for (const prox of Array.isArray(n.proximo) ? n.proximo : []) {
      if (!isMap(prox) || !ids.has(String(prox.para))) continue;
      const cond = texto(prox.condicao);
      linhas.push(`  ${sanitizarId(String(n.id))} -->${cond ? `|"${cond}"|` : ''} ${sanitizarId(String(prox.para))}`);
    }
  return linhas.join('\n');
}

/** `timeline` of the demand: the working lanes (the orchestration lane only calls them) and the artifacts each delivers. */
export function gerarLinhaDaDemanda(doc: Item, demandaId: string): string {
  const c = contexto(doc, demandaId);
  const artefatos = new Map((Array.isArray(doc.artefatos) ? doc.artefatos : []).filter(isMap).map((a: Item) => [String(a.id), texto(a.nome ?? a.id)]));
  // ':' separates the events of a period in the timeline grammar.
  const semDoisPontos = (s: string) => s.replace(/:/g, ' -');
  const linhas = ['timeline', `  title ${semDoisPontos(texto(c.demanda.nome ?? demandaId))}`];
  for (const rid of c.ordemRaias) {
    const raia = c.raias.get(rid) as Item;
    if (raia.orquestradora === true || raia.demanda !== demandaId) continue;
    const nos = [...c.nos.values()].filter((n) => n.raia === rid);
    const saidas = [
      ...new Set(
        nos
          .flatMap((n) => [n, ...(Array.isArray(n.subtarefas) ? n.subtarefas.filter(isMap) : [])])
          .flatMap((i) => (Array.isArray(i.saidas) ? i.saidas.map(String) : []))
          .filter((id) => artefatos.has(id)),
      ),
    ];
    // Up to six artifacts per lane keep the line readable; the rest is counted.
    const nomes = saidas.map((id) => semDoisPontos(artefatos.get(id) as string));
    const eventos = nomes.length === 0 ? ['-'] : nomes.length > MAX_EVENTOS ? [...nomes.slice(0, MAX_EVENTOS - 1), `+ ${nomes.length - MAX_EVENTOS + 1}`] : nomes;
    linhas.push(`  ${semDoisPontos(texto(raia.nome ?? rid))} : ${eventos.join(' : ')}`);
  }
  return linhas.join('\n');
}

// SPDX-License-Identifier: MIT
// Extra views of a demand (spec fluxo-de-demanda, Requirement 4), generated from the guide like the flowchart:
//  - Linha da demanda (`timeline`): the working lanes in flow order, each with the artifacts it delivers;
//  - Estratégia de branch (`gitGraph`) of the demand and the own diagram of a task (ishikawa, cynefin, agentflow).
// Labels are quoted, so accents and punctuation never break the Mermaid grammar.
import { contexto, isMap } from '../flow-graph/contexto';
import type { Item } from './types';

const MAX_EVENTOS = 6;
const texto = (v: unknown): string =>
  String(v ?? '')
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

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
    const eventos =
      nomes.length === 0 ? ['-'] : nomes.length > MAX_EVENTOS ? [...nomes.slice(0, MAX_EVENTOS - 1), `+ ${nomes.length - MAX_EVENTOS + 1}`] : nomes;
    linhas.push(`  ${semDoisPontos(texto(raia.nome ?? rid))} : ${eventos.join(' : ')}`);
  }
  return linhas.join('\n');
}

/** `gitGraph` of the branch strategy of a demand (`estrategia_de_branch.passos`), or '' when the demand has none. */
export function gerarEstrategiaDeBranch(demanda: Item): string {
  const passos =
    isMap(demanda.estrategia_de_branch) && Array.isArray(demanda.estrategia_de_branch.passos) ? demanda.estrategia_de_branch.passos.filter(isMap) : [];
  if (passos.length === 0) return '';
  const linhas = ['gitGraph'];
  for (const p of passos) {
    const id = p.rotulo ? ` id: "${texto(p.rotulo)}"` : '';
    const tag = p.tag ? ` tag: "${texto(p.tag)}"` : '';
    if (p.acao === 'commit') linhas.push(`  commit${id}${tag}`);
    else if (p.acao === 'branch') linhas.push(`  branch ${p.ramo}`);
    else if (p.acao === 'checkout') linhas.push(`  checkout ${p.ramo}`);
    else if (p.acao === 'merge') linhas.push(`  merge ${p.ramo}${id}${tag}`);
    else if (p.acao === 'cherry-pick') linhas.push(`  cherry-pick${id}`);
  }
  return linhas.join('\n');
}

/** Own diagram of a task (`diagrama`): `ishikawa-beta`, `cynefin-beta` or `agentflow-beta`; '' when the task has none. */
export function gerarDiagramaDaTarefa(no: Item, nomeDoPapel: (id: string) => string = (id) => id): string {
  const d = no.diagrama;
  if (!isMap(d)) return '';
  if (d.tipo === 'ishikawa') {
    const linhas = ['ishikawa-beta', `    ${texto(d.problema)}`];
    for (const c of (Array.isArray(d.categorias) ? d.categorias : []).filter(isMap)) {
      linhas.push(`    ${texto(c.nome)}`);
      for (const causa of Array.isArray(c.causas) ? c.causas : []) linhas.push(`        ${texto(causa)}`);
    }
    return linhas.join('\n');
  }
  if (d.tipo === 'cynefin') {
    const linhas = ['cynefin-beta'];
    if (d.titulo) linhas.push(`  title ${texto(d.titulo)}`);
    const itens = (Array.isArray(d.itens) ? d.itens : []).filter(isMap);
    for (const dominio of ['complex', 'complicated', 'clear', 'chaotic']) {
      linhas.push(`  ${dominio}`);
      for (const i of itens.filter((x) => x.dominio === dominio)) linhas.push(`    "${texto(i.rotulo)}"`);
    }
    return linhas.join('\n');
  }
  if (d.tipo === 'agentflow') {
    const passos = (Array.isArray(d.passos) ? d.passos : []).filter(isMap);
    const linhas = ['agentflow-beta TB', `  flow agente["${texto(nomeDoPapel(String(d.agente)))}"]`];
    passos.forEach((p, i) => {
      linhas.push(`    p${i}["${texto(p.rotulo)}"]@{ shape: ${p.forma === 'output' ? 'task' : p.forma} }`);
    });
    if (passos.length > 1) linhas.push(`    ${passos.map((_p, i) => `p${i}`).join(' --> ')}`);
    linhas.push('  end');
    return linhas.join('\n');
  }
  return '';
}

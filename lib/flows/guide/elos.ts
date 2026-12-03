// SPDX-License-Identifier: MIT
// Links of a task (spec fluxo-de-demanda, Requirement 5): what the task map needs to read "pergunta -> técnica -> registro ->
// ferramenta" without gaps. Warnings only: a gap shows as "não mapeado" on the site, it never breaks the build.
//  - pergunta-sem-tecnica: a key question of the task playbook without `responde_com`;
//  - pergunta-sem-registro: a key question without `registra_em`;
//  - tecnica-fora-da-tarefa: `responde_com` names a technique that neither the task nor its Subtarefas use;
//  - passo-sem-ferramenta: a Subtarefa (or a task without Subtarefas) with no `categorias_ferramenta` and no `sem_ferramenta`;
//  - tecnica-sem-ferramenta: no step that uses the techniques answering a question says which tools help (or that none does),
//    so the Ferramentas column of the map would be empty.
import type { GuideDoc } from './index';

export type TipoDeElo = 'pergunta-sem-tecnica' | 'pergunta-sem-registro' | 'tecnica-fora-da-tarefa' | 'passo-sem-ferramenta' | 'tecnica-sem-ferramenta';
export interface AvisoDeElo {
  demanda: string;
  tarefa: string;
  tipo: TipoDeElo;
  /** Id of the key question or of the step (task or Subtarefa) the warning is about. */
  item: string;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => v !== null && typeof v === 'object' && !Array.isArray(v);
const lista = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(isObj) : []);
const ids = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => (isObj(x) ? String(x.tecnica ?? '') : String(x))).filter(Boolean) : []);
const temFerramenta = (passo: Obj): boolean => ids(passo.categorias_ferramenta).length > 0 || passo.sem_ferramenta === true;

export function elosDasTarefas(doc: GuideDoc): AvisoDeElo[] {
  const d = doc as Obj;
  const demandaDaRaia = new Map(lista(d.raias).map((r) => [String(r.id), String(r.demanda ?? '')]));
  const playbooks = new Map(lista(d.playbooks).map((p) => [String(p.id), p]));
  const perguntas = new Map(lista(d.perguntas).map((q) => [String(q.id), q]));
  const avisos: AvisoDeElo[] = [];
  for (const no of lista(d.decisoes)) {
    if (no.tipo !== 'tarefa') continue;
    const tarefa = String(no.id);
    const demanda = demandaDaRaia.get(String(no.raia)) ?? '';
    const aviso = (tipo: TipoDeElo, item: string) => avisos.push({ demanda, tarefa, tipo, item });
    const subs = lista(no.subtarefas);
    const tecnicas = new Set([...ids(no.tecnicas), ...subs.flatMap((s) => ids(s.tecnicas))]);
    const pb = playbooks.get(String(no.playbook ?? ''));
    for (const qid of Array.isArray(pb?.perguntas_chave) ? (pb.perguntas_chave as unknown[]).map(String) : []) {
      const q = perguntas.get(qid);
      if (!q) continue;
      const responde = ids(q.responde_com);
      if (responde.length === 0) aviso('pergunta-sem-tecnica', qid);
      else if (responde.some((t) => !tecnicas.has(t))) aviso('tecnica-fora-da-tarefa', qid);
      else {
        // The steps that use these techniques: the task itself when it lists one of them, and its Subtarefas.
        const passos = [
          ...(ids(no.tecnicas).some((t) => responde.includes(t)) ? [no] : []),
          ...subs.filter((s) => ids(s.tecnicas).some((t) => responde.includes(t))),
        ];
        const comFerramenta = (p: Obj) => ids(p.categorias_ferramenta).length > 0 || (p.sem_ferramenta === true && (p !== no || subs.length === 0));
        if (!passos.some(comFerramenta)) aviso('tecnica-sem-ferramenta', qid);
      }
      if (ids(q.registra_em).length === 0) aviso('pergunta-sem-registro', qid);
    }
    if (subs.length === 0) {
      if (!temFerramenta(no)) aviso('passo-sem-ferramenta', tarefa);
    } else for (const s of subs) if (!temFerramenta(s)) aviso('passo-sem-ferramenta', String(s.id));
  }
  return avisos;
}

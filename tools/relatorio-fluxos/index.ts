// SPDX-License-Identifier: MIT
// npm run relatorio:fluxos [-- --json]
// How complete the demand flows are, per demand: objective, questions per task, subtasks, RACI, artifacts, tool categories and gates (spec fluxos-e-casos-de-uso).
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGuideDoc } from '@lib/flows/guide/load';
import { medirFluxos, PERGUNTAS_MAX, PERGUNTAS_MIN, somarMedicao, type MedicaoDemanda } from '@lib/flows/medicao';

const root = fileURLToPath(new URL('../../', import.meta.url));
const linhas = medirFluxos(loadGuideDoc(join(root, 'content/guide')));
const total = somarMedicao(linhas);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ linhas, total }, null, 1));
} else {
  const col = (v: string | number, n: number) => String(v).padStart(n);
  const tabela = (titulo: string, campos: Array<[string, (m: MedicaoDemanda) => string | number]>) => {
    console.log(`\n${titulo}`);
    console.log(`  ${'demanda'.padEnd(16)} ${campos.map(([c]) => col(c, 9)).join(' ')}`);
    for (const m of [...linhas, total]) console.log(`  ${m.demanda.padEnd(16)} ${campos.map(([, f]) => col(f(m), 9)).join(' ')}`);
  };
  const de = (m: MedicaoDemanda, n: number) => `${n}/${m.tarefas}`;
  tabela('Tarefas: texto do playbook', [
    ['tarefas', (m) => m.tarefas],
    ['publicas', (m) => m.tarefasPublicas],
    ['resumo', (m) => de(m, m.comResumo)],
    ['objetivo', (m) => de(m, m.comObjetivo)],
    ['fazer', (m) => de(m, m.comFazer)],
    ['evitar', (m) => de(m, m.comEvitar)],
  ]);
  tabela(`Perguntas-chave (faixa ${PERGUNTAS_MIN} a ${PERGUNTAS_MAX} por tarefa)`, [
    ['perguntas', (m) => m.perguntas],
    ['sem perg.', (m) => m.tarefasSemPergunta],
    ['poucas', (m) => m.tarefasPoucasPerguntas],
    ['muitas', (m) => m.tarefasMuitasPerguntas],
    ['sem regis.', (m) => m.perguntasSemRegistro],
    ['regis.fora', (m) => m.perguntasRegistroForaDasSaidas],
  ]);
  tabela('Subtarefas, artefatos, técnicas e categorias de ferramenta (tarefas que têm)', [
    ['subtar.', (m) => m.subtarefas],
    ['c/subt.', (m) => de(m, m.tarefasComSubtarefas)],
    ['entrada', (m) => de(m, m.comEntrada)],
    ['saida', (m) => de(m, m.comSaida)],
    ['tecnica', (m) => de(m, m.comTecnica)],
    ['cat.ferr', (m) => de(m, m.comCategoriaDeFerramenta)],
  ]);
  tabela('RACI das tarefas (papel, apoio, consultado, informado) e gates', [
    ['papel', (m) => de(m, m.comPapel)],
    ['apoio', (m) => de(m, m.comApoio)],
    ['consult.', (m) => de(m, m.comConsultado)],
    ['inform.', (m) => de(m, m.comInformado)],
    ['gates', (m) => m.gates],
    ['g.apoio', (m) => `${m.gatesComApoio}/${m.gates}`],
    ['g.consul', (m) => `${m.gatesComConsultado}/${m.gates}`],
    ['g.entrada', (m) => `${m.gatesComEntrada}/${m.gates}`],
    ['g.saida', (m) => `${m.gatesComSaida}/${m.gates}`],
  ]);
}

// SPDX-License-Identifier: MIT
// npm run relatorio:nivel [-- --json | --ligar [--seco]]
// Lists references that break the level rule and names of notes written without a link (candidates, reviewed by hand).
import { fileURLToPath } from 'node:url';
import { createContext } from '../validate/context';
import { violacoesDeNivel } from '../validate/checks/nivel';
import { ligarNomes, nomesSemLink } from './nomes';

const root = fileURLToPath(new URL('../../', import.meta.url));
const entidades = createContext(root).source().entities;
const violacoes = violacoesDeNivel(entidades);
if (process.argv.includes('--ligar')) {
  const feitos = ligarNomes(entidades, !process.argv.includes('--seco'));
  console.log(`${feitos.reduce((a, f) => a + f.ligados, 0)} nome(s) ligados em ${feitos.length} nota(s)`);
  process.exit(0);
}
const nomes = nomesSemLink(entidades);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ violacoes, nomes }, null, 1));
} else {
  const contar = <T>(lista: T[], chave: (x: T) => string) => {
    const m = new Map<string, number>();
    for (const x of lista) m.set(chave(x), (m.get(chave(x)) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  };
  const tabela = (titulo: string, linhas: Array<[string, number]>) => {
    console.log(`\n${titulo}`);
    for (const [k, n] of linhas) console.log(`  ${String(n).padStart(6)}  ${k}`);
  };
  console.log(`Referências fora do nível: ${violacoes.length}`);
  tabela(
    'Por tipo de nota',
    contar(violacoes, (v) => `${v.tipo} (${v.onde})`),
  );
  console.log(`\nNomes sem link (candidatos): ${nomes.length}`);
  tabela('Por tipo de origem e destino permitido', contar(nomes, (n) => `${n.tipo} -> ${n.tipoAlvo}: ${n.permitido ? 'ligar' : 'reescrever'}`).slice(0, 30));
  tabela('Nomes mais citados', contar(nomes, (n) => n.nome).slice(0, 30));
}

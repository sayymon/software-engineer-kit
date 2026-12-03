// SPDX-License-Identifier: MIT
// npm run precos:relatorio-auto [-- --saida <arquivo>]
// Joins the weekly run (importer result, signals, queue and proposals) into the Markdown that becomes the draft PR body.
// Reads private/importar-precos.json, private/sinais-precos.json, private/fila-precos.json and private/propostas-precos/*.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Proposta } from '@lib/catalog/precos/propor-precos';
import type { Sinal } from '@lib/catalog/precos/sinais-precos';

const root = fileURLToPath(new URL('../../', import.meta.url));
const priv = (...p: string[]) => join(root, 'private', ...p);
const saida = process.argv.includes('--saida') ? process.argv[process.argv.indexOf('--saida') + 1]! : priv('relatorio-precos-auto.md');
const ler = <T>(arq: string, padrao: T): T => (existsSync(arq) ? (JSON.parse(readFileSync(arq, 'utf8')) as T) : padrao);

type Importacao = {
  data: string;
  atualizou: boolean;
  resultado: Array<{ produto: string; plano: string; estado: string; novo?: number; gravado?: number; motivo?: string }>;
};
const imp = ler<Importacao>(priv('importar-precos.json'), { data: '', atualizou: false, resultado: [] });
const sinais = ler<{ sinais: Sinal[]; falhas: Array<{ fonte: string; produto?: string; motivo: string }> }>(priv('sinais-precos.json'), {
  sinais: [],
  falhas: [],
});
const fila = ler<{ fila: Array<{ produto: string; prioridade: number; motivos: string[] }> }>(priv('fila-precos.json'), { fila: [] });
const pasta = priv('propostas-precos');
const propostas: Proposta[] = existsSync(pasta)
  ? readdirSync(pasta)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync(join(pasta, f), 'utf8')) as Proposta)
  : [];

const mudaram = imp.resultado.filter((r) => r.estado === 'diferente');
const erros = imp.resultado.filter((r) => r.estado === 'erro');
const novos = imp.resultado.filter((r) => r.estado === 'sem-gravado');
const comCandidatos = propostas.filter((p) => p.status === 'candidatos');
const semLeitura = propostas.filter((p) => p.status !== 'candidatos');
const usd = (n?: number) => (n === undefined ? '-' : `US$ ${n}`);

const linhas: string[] = [];
linhas.push('Rotina semanal de preços. PR em rascunho: nada aqui foi conferido por pessoa, e a conferência é o merge.', '');
linhas.push('## Resumo', '');
linhas.push(
  `- Planos de AWS e Azure conferidos pela API: ${imp.resultado.length} (diferentes: ${mudaram.length}, sem plano ainda: ${novos.length}, com erro: ${erros.length}).`,
);
linhas.push(`- Sinais de agregadores: ${sinais.sinais.length}.`);
linhas.push(
  `- Fila desta semana: ${fila.fila.length} produtos; propostas com candidatos em dólar: ${comCandidatos.length}; sem leitura útil: ${semLeitura.length}.`,
  '',
);

linhas.push('## Trilha oficial (AWS e Azure)', '');
if (mudaram.length) {
  linhas.push(
    imp.atualizou ? 'Planos com valor trocado neste PR (o diff mostra o antigo e o novo):' : 'Planos cujo valor difere da API (não alterados):',
    '',
    '| Produto | Plano | Gravado | API |',
    '|---|---|---|---|',
  );
  for (const m of mudaram) linhas.push(`| ${m.produto} | ${m.plano} | ${usd(m.gravado)} | ${usd(m.novo)} |`);
} else linhas.push('Nenhuma diferença de valor.');
linhas.push('');

linhas.push('## Fila e propostas (SaaS e outros, leitura da página oficial)', '');
if (fila.fila.length) {
  linhas.push('| Produto | Por que entrou | Resultado | Candidatos em dólar |', '|---|---|---|---|');
  for (const i of fila.fila) {
    const p = propostas.find((x) => x.produto === i.produto);
    linhas.push(`| ${i.produto} | ${i.motivos[0]?.replaceAll('|', '/').slice(0, 90) ?? ''} | ${p?.status ?? 'não lido'} | ${p ? p.candidatos.length : '-'} |`);
  }
  linhas.push(
    '',
    'Os candidatos ficam no artefato `propostas-precos` desta execução. Para gravar um plano: abra a `url` da proposta, confira valor, moeda, período e se há preço promocional, escreva o arquivo em `content/data/precos` e rode `npm run precos:organizar`.',
  );
} else linhas.push('Fila vazia.');
linhas.push('');

if (semLeitura.length) {
  linhas.push(
    '## Candidatos a leitura manual',
    '',
    'Páginas que o navegador não resolveu. Para a rotina deixar de tentar, adicione o id em `tools/precos/leitura-manual.json` com o motivo.',
    '',
  );
  for (const p of semLeitura)
    linhas.push(`- \`${p.produto}\`: ${p.status}${p.descartados.naoDolar ? `, ${p.descartados.naoDolar} valores em outra moeda` : ''}`);
  linhas.push('');
}

if (sinais.falhas.length || erros.length) {
  linhas.push('## Falhas', '');
  for (const f of sinais.falhas) linhas.push(`- ${f.fonte}${f.produto ? ` (${f.produto})` : ''}: ${f.motivo}`);
  for (const e of erros) linhas.push(`- importar ${e.produto} (${e.plano}): ${e.motivo}`);
  linhas.push('');
}
linhas.push('Fontes de agregadores (PricePulse e VerifiedPricing) são só sinal: nenhum valor deles foi gravado.');

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, `${linhas.join('\n')}\n`);
console.log(`Relatório em ${saida} (${linhas.length} linhas)`);

// SPDX-License-Identifier: MIT
// npm run relatorio:precos [-- --json]
// Price coverage by segment, the products to research first (most referenced without plans) and stale plans.
import { fileURLToPath } from 'node:url';
import { createContext } from '../validate/context';
import { IDS_SEM_PRECO, SEGMENTOS_SEM_PRECO, cobertura, planosDesatualizados } from '@lib/content/cobertura-precos';
import { planosPorProduto, tabelaRows } from '@lib/content/site';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ctx = createContext(root);
const planos = planosPorProduto(ctx.contentRoot);
const linhas = cobertura(ctx.source().entities, tabelaRows(ctx.contentRoot), planos);
const velhos = planosDesatualizados(planos, new Date());
const prioridade = linhas.filter((l) => l.estado !== 'com-plano').sort((a, b) => b.referencias - a.referencias || a.id.localeCompare(b.id));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ linhas, prioridade, desatualizados: velhos }, null, 1));
} else {
  const por = new Map<string, Record<string, number>>();
  for (const l of linhas) {
    const seg = por.get(l.segmento) ?? por.set(l.segmento, { 'com-plano': 0, 'nao-verificado': 0 }).get(l.segmento)!;
    seg[l.estado] = (seg[l.estado] ?? 0) + 1;
  }
  const total = (e: string) => linhas.filter((l) => l.estado === e).length;
  console.log(`Produtos: ${linhas.length} | com plano ${total('com-plano')} | não verificado ${total('nao-verificado')}`);
  console.log(`Fora da contagem: segmentos ${[...SEGMENTOS_SEM_PRECO].join(', ')}; ids ${[...IDS_SEM_PRECO].join(', ')}`);
  console.log('\nPor segmento (com plano / não verificado)');
  for (const [s, c] of [...por].sort((a, b) => a[0].localeCompare(b[0]))) console.log(`  ${s.padEnd(40)} ${c['com-plano']} / ${c['nao-verificado']}`);
  console.log('\nPrioridade: mais referenciados sem plano');
  for (const l of prioridade.slice(0, 40)) console.log(`  ${String(l.referencias).padStart(4)}  ${l.id} (${l.tipo}, ${l.estado})`);
  console.log(`\nPlanos com mais de 180 dias: ${velhos.length}`);
}

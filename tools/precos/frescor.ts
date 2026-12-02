// SPDX-License-Identifier: MIT
// npm run precos:frescor [-- --json]
// Plans older than 90, 180 and 365 days by segment, most referenced products first (spec precos-automatizados, R4.1).
import { fileURLToPath } from 'node:url';
import { createContext } from '../validate/context';
import { cobertura, frescorPorSegmento } from '@lib/content/cobertura-precos';
import { planosPorProduto, tabelaRows } from '@lib/content/site';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ctx = createContext(root);
const planos = planosPorProduto(ctx.contentRoot);
const linhas = cobertura(ctx.source().entities, tabelaRows(ctx.contentRoot), planos);
const segmentos = frescorPorSegmento(linhas, planos, new Date());

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(segmentos, null, 1));
} else if (segmentos.length === 0) {
  console.log('Nenhum plano com mais de 90 dias.');
} else {
  console.log('Segmento                                   >90  >180  >365');
  for (const s of segmentos) {
    console.log(`${s.segmento.padEnd(40)} ${String(s.acima90).padStart(5)} ${String(s.acima180).padStart(5)} ${String(s.acima365).padStart(5)}`);
    for (const p of s.produtos.slice(0, 5)) console.log(`    ${String(p.referencias).padStart(3)}  ${p.produto} (${p.data})`);
  }
}

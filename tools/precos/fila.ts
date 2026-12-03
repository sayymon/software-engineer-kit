// SPDX-License-Identifier: MIT
// npm run precos:fila [-- --limite 15] [--dias 365] [--sinais <arquivo>] [--saida <arquivo>]
// Builds the weekly queue of products to read on the official page (stale plans, signals, most referenced without a plan).
// The last line prints `ids: a b c` so a workflow can pass them to precos:propor. Writes nothing in `content/`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cobertura, planosDesatualizados } from '@lib/catalog/precos/cobertura-precos';
import { montarFila } from '@lib/catalog/precos/fila-precos';
import type { Sinal } from '@lib/catalog/precos/sinais-precos';
import { planosPorProduto, tabelaRows } from '@lib/kit';
import { createContext } from '../validate/context';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const valorDe = (flag: string) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const limite = Number(valorDe('--limite') ?? 15);
const dias = Number(valorDe('--dias') ?? 365);
const arquivoSinais = valorDe('--sinais') ?? join(root, 'private/sinais-precos.json');
const saida = valorDe('--saida') ?? join(root, 'private/fila-precos.json');

const ctx = createContext(root);
const planos = planosPorProduto(ctx.contentRoot);
const SEM_PRECO_PROPRIO = new Set(['servidores-mcp', 'skills', 'repositorios-github', 'sites-uteis']);
const estado = cobertura(ctx.source().entities, tabelaRows(ctx.contentRoot), planos).filter((l) => l.tipo !== 'modelo' && !SEM_PRECO_PROPRIO.has(l.segmento));
const permitidos = new Set(estado.map((l) => l.id));
const sinais = existsSync(arquivoSinais) ? (JSON.parse(readFileSync(arquivoSinais, 'utf8')) as { sinais: Sinal[] }).sinais : [];
const manual = Object.keys((JSON.parse(readFileSync(join(root, 'tools/precos/leitura-manual.json'), 'utf8')) as { ids: Record<string, string> }).ids);

const fila = montarFila({
  sinais: sinais.filter((s) => permitidos.has(s.produto)),
  vencidos: planosDesatualizados(planos, new Date(), dias).filter((v) => permitidos.has(v.produto)),
  semPlano: estado.filter((l) => l.estado === 'nao-verificado').map((l) => ({ id: l.id, referencias: l.referencias })),
  leituraManual: manual,
  limite,
});

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, `${JSON.stringify({ gerado: new Date().toISOString().slice(0, 10), limite, fila }, null, 2)}\n`);
for (const i of fila) console.log(`${i.prioridade} ${i.produto.padEnd(30)} ${i.motivos[0]?.slice(0, 80)}`);
console.log(`\nids: ${fila.map((i) => i.produto).join(' ')}`);

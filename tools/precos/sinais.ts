// SPDX-License-Identifier: MIT
// npm run precos:sinais [-- --limite N] [--sem-vp] [--saida <arquivo>]
// Reads price aggregators as SIGNALS (spec precos-automatizados, R6): PricePulse (changed prices) and VerifiedPricing (USD amounts).
// It writes a list of products worth reading on the official page; it never writes in `content/`.
// VerifiedPricing needs VERIFIEDPRICING_KEY (CI secret) or ~/.config/kit/verifiedpricing.env; without it only PricePulse runs.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cobertura } from '@lib/catalog/precos/cobertura-precos';
import {
  casarPricePulse,
  sinalDoVerifiedPricing,
  valoresEmDolar,
  type EmpresaPricePulse,
  type ObservacaoVp,
  type Sinal,
} from '@lib/catalog/precos/sinais-precos';
import { planosPorProduto, tabelaRows } from '@lib/kit';
import { createContext } from '../validate/context';
import { siteDoProduto } from './sites';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const valorDe = (flag: string) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const limite = Number(valorDe('--limite') ?? 150);
const saida = valorDe('--saida') ?? join(root, 'private/sinais-precos.json');
const semVp = args.includes('--sem-vp');
const hoje = new Date().toISOString().slice(0, 10);

const ctx = createContext(root);
const linhas = tabelaRows(ctx.contentRoot);
const planos = planosPorProduto(ctx.contentRoot);
// MCP servers and skills share the vendor's domain but have no price of their own: matching them by host would be a false hit.
const SEM_PRECO_PROPRIO = new Set(['servidores-mcp', 'skills', 'repositorios-github', 'sites-uteis']);
const estado = cobertura(ctx.source().entities, linhas, planos).filter((l) => l.tipo !== 'modelo' && !SEM_PRECO_PROPRIO.has(l.segmento));
const produtos = estado.map((l) => ({ id: l.id, site: siteDoProduto(l.id, linhas, ctx.source().entities) }));

const sinais: Sinal[] = [];
const falhas: Array<{ fonte: string; produto?: string; motivo: string }> = [];
const pausa = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

// ---- PricePulse: no key, one request ----
try {
  const r = await fetch('https://getpricepulse.com/api/companies?changed=true', { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`status ${r.status}`);
  const corpo = (await r.json()) as { companies?: EmpresaPricePulse[] };
  sinais.push(...casarPricePulse(corpo.companies ?? [], produtos, planos, hoje));
  console.log(`pricepulse   ${corpo.companies?.length ?? 0} empresas com mudança, ${sinais.length} casam com o catálogo`);
} catch (e) {
  falhas.push({ fonte: 'pricepulse', motivo: (e as Error).message });
}

// ---- VerifiedPricing: key, serial, capped ----
function chave(): string | undefined {
  if (process.env.VERIFIEDPRICING_KEY) return process.env.VERIFIEDPRICING_KEY;
  const arq = join(homedir(), '.config/kit/verifiedpricing.env');
  if (!existsSync(arq)) return undefined;
  return /^VERIFIEDPRICING_KEY=(.*)$/m
    .exec(readFileSync(arq, 'utf8'))?.[1]
    ?.trim()
    .replace(/^["']|["']$/g, '');
}

type Cache = Record<string, { productId: string | null; data: string }>;
const arquivoCache = join(root, 'tools/precos/vp-produtos.json');
const cache: Cache = existsSync(arquivoCache) ? (JSON.parse(readFileSync(arquivoCache, 'utf8')) as Cache) : {};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
let consultas = 0;

async function vp<T>(caminho: string, q: Record<string, string>, token: string): Promise<T | null> {
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    if (consultas >= limite) return null;
    consultas++;
    try {
      const r = await fetch(`https://verifiedpricing.com/api/v1${caminho}?${new URLSearchParams(q)}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(30000),
      });
      if (r.status === 429) {
        await pausa(15000 * tentativa);
        continue;
      }
      if (!r.ok) throw new Error(`status ${r.status}`);
      await pausa(1500);
      return (await r.json()) as T;
    } catch (e) {
      if (tentativa === 4) throw e;
      await pausa(3000 * tentativa);
    }
  }
  return null;
}

const token = semVp ? undefined : chave();
if (!token) console.log(`verifiedpricing  ${semVp ? 'desligado por --sem-vp' : 'sem chave, etapa pulada'}`);
else {
  // First the products with no plan that more notes point to, then the oldest plans.
  const semPlano = estado.filter((l) => l.estado === 'nao-verificado').sort((a, b) => b.referencias - a.referencias);
  const velhos = estado
    .filter((l) => l.estado === 'com-plano')
    .map((l) => ({ l, data: [...(planos.get(l.id) ?? [])].map((p) => p.data).sort()[0] ?? '' }))
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((x) => x.l);
  for (const l of [...semPlano, ...velhos]) {
    if (consultas >= limite) break;
    try {
      let em = cache[l.id];
      const vencido = em && em.productId === null && Date.parse(hoje) - Date.parse(em.data) > 90 * 86_400_000;
      if (!em || vencido) {
        const busca = await vp<{ data: { products: Array<{ name: string; domain: string; product_id: string }> } }>(
          '/products',
          { q: l.id.replace(/[_-]/g, ' '), limit: '5' },
          token,
        );
        if (!busca) break;
        const achou = busca.data.products.find((p) => norm(p.name) === norm(l.id) || norm(p.domain.split('.')[0] ?? '') === norm(l.id));
        em = cache[l.id] = { productId: achou?.product_id ?? null, data: hoje };
      }
      if (!em.productId) continue;
      const precos = await vp<{ data: { observations: ObservacaoVp[] } }>('/prices', { product_id: em.productId }, token);
      if (!precos) break;
      const s = sinalDoVerifiedPricing(l.id, planos.get(l.id), valoresEmDolar(precos.data.observations), hoje);
      if (s) sinais.push(s);
    } catch (e) {
      falhas.push({ fonte: 'verifiedpricing', produto: l.id, motivo: (e as Error).message });
    }
  }
  writeFileSync(arquivoCache, `${JSON.stringify(Object.fromEntries(Object.entries(cache).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);
  console.log(`verifiedpricing  ${consultas} consultas de ${limite}, ${sinais.filter((s) => s.fonte === 'verifiedpricing').length} sinais`);
}

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, `${JSON.stringify({ gerado: hoje, consultasVerifiedPricing: consultas, sinais, falhas }, null, 2)}\n`);
const porTipo = new Map<string, number>();
for (const s of sinais) porTipo.set(`${s.fonte}:${s.tipo}`, (porTipo.get(`${s.fonte}:${s.tipo}`) ?? 0) + 1);
console.log(
  `\n${[...porTipo].map(([k, v]) => `${k} ${v}`).join(' | ') || 'nenhum sinal'}${falhas.length ? ` | falhas ${falhas.length}` : ''}\nSinais em ${saida}. Nada em content/ foi alterado.`,
);

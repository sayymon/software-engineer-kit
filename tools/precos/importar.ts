// SPDX-License-Identifier: MIT
// npm run precos:importar [-- <produto>... | --explorar aws <oferta> <termos> | --explorar azure <servico> [<termos>] | --explorar gcp <servico> <termos> [<regiao>] | --gravar | --atualizar | --json <arquivo>]
// Reads the official AWS Price List and Azure Retail Prices APIs (no key), applies tools/precos/mapeamento.yaml and compares with the stored plans.
// `--gravar` only creates the file of a product that has none. `--atualizar` rewrites the value, date and source of the plan of the same name
// when the API differs, and renews the date of a plan the API confirms after 30 days (freshness means confirmed, not only changed); it is meant for a draft PR, where the merge is the review (spec precos-automatizados, R4.2).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { parse } from 'yaml';
import { arquivosDePrecos, tabelaRows } from '@lib/kit';
import { caminhosEsperados, produtosDoCatalogo } from '@lib/catalog/precos/precos-layout';
import {
  comparar,
  montarPlano,
  trocarPlano,
  selecionarAws,
  selecionarAzure,
  selecionarGcp,
  type Entrada,
  type ItemAzure,
  type OfertaAws,
  type Preco,
  type SkuGcp,
} from '@lib/catalog/precos/importar-precos';
import { createContext } from '../validate/context';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const gravar = args.includes('--gravar');
const atualizar = args.includes('--atualizar');
const arquivoJson = args.includes('--json') ? args[args.indexOf('--json') + 1] : undefined;
const resultado: Array<{ produto: string; plano: string; estado: string; novo?: number; gravado?: number; motivo?: string }> = [];
const iExp = args.indexOf('--explorar');
const AWS = 'https://pricing.us-east-1.amazonaws.com';

const json = async <T>(url: string): Promise<T> => {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return (await r.json()) as T;
    } catch (e) {
      if (tentativa >= 3) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * tentativa));
    }
  }
};

const cacheAws = new Map<string, OfertaAws>();
async function ofertaAws(codigo: string, regiao: string): Promise<OfertaAws> {
  const chave = `${codigo}|${regiao}`;
  const guardada = cacheAws.get(chave);
  if (guardada) return guardada;
  const indice = await json<{ offers: Record<string, { currentRegionIndexUrl: string }> }>(`${AWS}/offers/v1.0/aws/index.json`);
  const oferta = indice.offers[codigo];
  if (!oferta) throw new Error(`oferta AWS desconhecida: ${codigo}`);
  const regioes = await json<{ regions: Record<string, { currentVersionUrl: string }> }>(`${AWS}${oferta.currentRegionIndexUrl}`);
  const regional = regioes.regions[regiao];
  if (!regional) throw new Error(`${codigo} não tem a região ${regiao}`);
  const dados = await json<OfertaAws>(`${AWS}${regional.currentVersionUrl}`);
  cacheAws.set(chave, dados);
  return dados;
}

// GCP Cloud Billing Catalog needs an API key: GCP_BILLING_API_KEY (CI secret) or ~/.config/kit/gcp.env. The key is never written to a plan.
function chaveGcp(): string {
  const env = process.env.GCP_BILLING_API_KEY;
  if (env) return env;
  const arq = join(homedir(), '.config/kit/gcp.env');
  const lida = existsSync(arq) ? /^GCP_BILLING_API_KEY=(.*)$/m.exec(readFileSync(arq, 'utf8'))?.[1]?.trim() : undefined;
  if (!lida) throw new Error('sem GCP_BILLING_API_KEY (ambiente ou ~/.config/kit/gcp.env)');
  return lida;
}
const GCP = 'https://cloudbilling.googleapis.com/v1';
let servicosGcp: Map<string, string> | undefined;
async function idDoServicoGcp(nome: string): Promise<string> {
  if (!servicosGcp) {
    servicosGcp = new Map();
    let token = '';
    do {
      const q = new URLSearchParams({ pageSize: '5000', key: chaveGcp(), ...(token ? { pageToken: token } : {}) });
      const r = await json<{ services: Array<{ name: string; displayName: string }>; nextPageToken?: string }>(`${GCP}/services?${q}`);
      for (const s of r.services) servicosGcp.set(s.displayName, s.name.replace('services/', ''));
      token = r.nextPageToken ?? '';
    } while (token);
  }
  const id = servicosGcp.get(nome);
  if (!id) throw new Error(`serviço GCP desconhecido: ${nome}`);
  return id;
}
const cacheGcp = new Map<string, SkuGcp[]>();
async function skusGcp(nome: string): Promise<{ id: string; skus: SkuGcp[] }> {
  const id = await idDoServicoGcp(nome);
  const guardado = cacheGcp.get(id);
  if (guardado) return { id, skus: guardado };
  const skus: SkuGcp[] = [];
  let token = '';
  do {
    const q = new URLSearchParams({ currencyCode: 'USD', pageSize: '5000', key: chaveGcp(), ...(token ? { pageToken: token } : {}) });
    const r = await json<{ skus: SkuGcp[]; nextPageToken?: string }>(`${GCP}/services/${id}/skus?${q}`);
    skus.push(...(r.skus ?? []));
    token = r.nextPageToken ?? '';
  } while (token);
  cacheGcp.set(id, skus);
  return { id, skus };
}

async function itensAzure(servico: string, regiao: string): Promise<ItemAzure[]> {
  const filtro = `serviceName eq '${servico}' and armRegionName eq '${regiao}' and priceType eq 'Consumption'`;
  let url: string | null = `https://prices.azure.com/api/retail/prices?${new URLSearchParams({ $filter: filtro })}`;
  const itens: ItemAzure[] = [];
  while (url) {
    const pagina: { Items: ItemAzure[]; NextPageLink: string | null } = await json(url);
    itens.push(...pagina.Items);
    url = pagina.NextPageLink;
  }
  return itens;
}

// The explorer takes literal terms separated by `|` (case-insensitive; `.` matches everything). It never builds a regex from the command line.
const achaTermo = (texto: string, termos: string[]) => termos.length === 0 || termos.some((t) => t === '.' || texto.toLowerCase().includes(t.toLowerCase()));

if (iExp >= 0) {
  const [provedor, oferta, regex] = args.slice(iExp + 1);
  const termos = regex ? regex.split('|').filter(Boolean) : [];
  if (provedor === 'aws') {
    const dados = await ofertaAws(oferta!, 'us-east-1');
    for (const [sku, p] of Object.entries(dados.products)) {
      const texto = Object.values(p.attributes).join(' ');
      if (!achaTermo(texto, termos)) continue;
      for (const t of Object.values(dados.terms.OnDemand?.[sku] ?? {})) {
        for (const d of Object.values(t.priceDimensions)) {
          if (Number(d.pricePerUnit.USD))
            console.log(`${d.pricePerUnit.USD} ${d.unit} faixa ${d.beginRange} | usagetype=${p.attributes.usagetype} | ${d.description.slice(0, 90)}`);
        }
      }
    }
  } else if (provedor === 'gcp') {
    const { skus } = await skusGcp(oferta!);
    const regiao = args[iExp + 4] ?? 'us-central1';
    for (const s of skus) {
      if (!(s.serviceRegions ?? []).includes(regiao)) continue;
      if (!achaTermo(`${s.description} ${s.category?.resourceGroup ?? ''}`, termos)) continue;
      const e = s.pricingInfo?.[0]?.pricingExpression;
      const faixas = (e?.tieredRates ?? [])
        .map((f) => `${f.startUsageAmount ?? 0}:${Number(f.unitPrice.units ?? 0) + (f.unitPrice.nanos ?? 0) / 1e9}`)
        .join(' ');
      console.log(`${e?.usageUnit} | ${faixas} | ${s.category?.resourceGroup} | ${s.description.slice(0, 100)}`);
    }
  } else {
    for (const i of await itensAzure(oferta!, 'eastus')) {
      if (!achaTermo(`${i.skuName} ${i.meterName}`, termos)) continue;
      console.log(`${i.retailPrice} ${i.unitOfMeasure} faixa ${i.tierMinimumUnits} | sku=${i.skuName} | meter=${i.meterName}`);
    }
  }
  process.exit(0);
}

const entradas = parse(readFileSync(join(root, 'tools/precos/mapeamento.yaml'), 'utf8')) as Entrada[];
const pedidos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--json');
const alvos = pedidos.length ? entradas.filter((e) => pedidos.includes(e.produto)) : entradas;

const ctx = createContext(root);
const base = join(ctx.contentRoot, 'data/precos');
const gravados = new Map<string, { rel: string; planos: Parameters<typeof comparar>[0] }>();
for (const rel of arquivosDePrecos(ctx.contentRoot)) {
  const arq = JSON.parse(readFileSync(join(base, rel), 'utf8')) as { produto: string; planos: Parameters<typeof comparar>[0] };
  gravados.set(arq.produto, { rel, planos: arq.planos });
}
const data = new Date().toISOString().slice(0, 10);
const contagem = { igual: 0, diferente: 0, 'sem-gravado': 0, erro: 0, pulado: 0, criado: 0, atualizado: 0 };
const novosPorProduto = new Map<string, ReturnType<typeof montarPlano>[]>();
const mudancas = new Map<string, ReturnType<typeof montarPlano>[]>();

for (const e of alvos) {
  try {
    let fonte = 'https://prices.azure.com/api/retail/prices';
    let preco: Preco;
    if (e.provedor === 'aws') {
      preco = selecionarAws(await ofertaAws(e.oferta, e.regiao), e);
      fonte = `${AWS}/offers/v1.0/aws/${e.oferta}/current/index.json`;
    } else if (e.provedor === 'gcp') {
      const { id, skus } = await skusGcp(e.oferta);
      preco = selecionarGcp(skus, e);
      fonte = `${GCP}/services/${id}/skus`;
    } else preco = selecionarAzure(await itensAzure(e.oferta, e.regiao), e);
    const plano = montarPlano(e, preco, data, fonte);
    const c = comparar(gravados.get(e.produto)?.planos, plano);
    contagem[c.estado]++;
    resultado.push({ produto: e.produto, plano: e.plano.nome, estado: c.estado, novo: plano.valorUSD, gravado: c.gravado });
    console.log(
      `${c.estado.padEnd(12)} ${e.produto.padEnd(28)} ${e.plano.nome.padEnd(30)} novo ${plano.valorUSD}${c.gravado !== undefined ? ` | gravado ${c.gravado}` : ''}`,
    );
    const gravado = gravados.get(e.produto)?.planos?.find((p) => p.nome === e.plano.nome);
    const confirmadoVelho = c.estado === 'igual' && gravado !== undefined && (Date.parse(data) - Date.parse(gravado.data)) / 86_400_000 > 30;
    if (c.estado === 'diferente' || confirmadoVelho) mudancas.set(e.produto, [...(mudancas.get(e.produto) ?? []), plano]);
    if (c.estado === 'sem-gravado') novosPorProduto.set(e.produto, [...(novosPorProduto.get(e.produto) ?? []), plano]);
  } catch (erro) {
    if ((erro as Error).message.startsWith('sem GCP_BILLING_API_KEY')) {
      contagem.pulado++;
      resultado.push({ produto: e.produto, plano: e.plano.nome, estado: 'pulado', motivo: (erro as Error).message });
      continue;
    }
    contagem.erro++;
    resultado.push({ produto: e.produto, plano: e.plano.nome, estado: 'erro', motivo: (erro as Error).message });
    console.log(`erro         ${e.produto.padEnd(28)} ${(erro as Error).message}`);
  }
}

if (gravar) {
  const catalogo = produtosDoCatalogo(ctx.source().entities, tabelaRows(ctx.contentRoot));
  for (const [produto, planos] of novosPorProduto) {
    const existente = gravados.get(produto);
    if (existente) {
      // A product that already has a file only gains the plans whose name is missing; existing plans are never touched.
      const faltando = planos.filter((p) => !existente.planos?.some((g) => g.nome === p.nome));
      if (faltando.length) {
        writeFileSync(join(base, existente.rel), `${JSON.stringify({ produto, planos: [...(existente.planos ?? []), ...faltando] }, null, 2)}\n`);
        contagem.criado += faltando.length;
      }
      continue;
    }
    const rel = caminhosEsperados(catalogo, [produto]).get(produto) ?? `${produto}.json`;
    const alvo = join(base, rel);
    mkdirSync(dirname(alvo), { recursive: true });
    if (existsSync(alvo)) continue;
    writeFileSync(alvo, `${JSON.stringify({ produto, planos }, null, 2)}\n`);
    contagem.criado++;
  }
}
if (atualizar) {
  for (const [produto, planos] of mudancas) {
    const atual = gravados.get(produto);
    if (!atual?.planos) continue;
    let lista = atual.planos;
    for (const plano of planos) lista = trocarPlano(lista, plano);
    writeFileSync(join(base, atual.rel), `${JSON.stringify({ produto, planos: lista }, null, 2)}\n`);
    contagem.atualizado++;
  }
}
if (arquivoJson) {
  mkdirSync(dirname(arquivoJson), { recursive: true });
  writeFileSync(arquivoJson, `${JSON.stringify({ data, atualizou: atualizar, resultado }, null, 2)}\n`);
}
console.log(
  `\n${Object.entries(contagem)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' | ')}`,
);

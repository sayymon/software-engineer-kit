// SPDX-License-Identifier: MIT
// Picks one price from the official AWS Price List and Azure Retail Prices APIs and builds a plan (spec precos-automatizados, R1).
// Pure: the download lives in tools/precos/importar.ts. Choosing the dimension is editorial, so it comes from tools/precos/mapeamento.yaml.
import { Plano } from '../schema/planos';

export type Entrada = {
  produto: string;
  provedor: 'aws' | 'azure' | 'gcp';
  /** AWS offer code (for example `AWSQueueService`) or Azure `serviceName`. */
  oferta: string;
  regiao: string;
  /** Regex per attribute: AWS `products[].attributes`, Azure item fields (`skuName`, `meterName`, `productName`). */
  filtro: Record<string, string>;
  /** AWS and GCP: regex over the price dimension description. AWS takes the tier that starts at `faixaInicial` (default 0); GCP takes the first paid tier unless `faixaInicial` is set. */
  descricao?: string;
  faixaInicial?: number;
  /** Azure only: `unitOfMeasure` the meter must have. */
  unidadeApi?: string;
  /** The API price times `escala` is the plan price (per million requests, for example). Default 1. */
  escala?: number;
  plano: Pick<Plano, 'cobranca' | 'unidade'> & { nome: string; aPartirDe?: boolean };
  observacao: string;
};

export type Preco = { valor: number; unidadeApi: string; descricao: string };

type Dimensao = { unit: string; description: string; beginRange?: string; endRange?: string; pricePerUnit: { USD?: string } };
export type OfertaAws = {
  products: Record<string, { attributes: Record<string, string> }>;
  terms: { OnDemand?: Record<string, Record<string, { priceDimensions: Record<string, Dimensao> }>> };
};
export type SkuGcp = {
  description: string;
  category?: { resourceFamily?: string; resourceGroup?: string; usageType?: string };
  serviceRegions?: string[];
  pricingInfo?: Array<{
    pricingExpression: { usageUnit: string; tieredRates: Array<{ startUsageAmount?: number; unitPrice: { units?: string; nanos?: number } }> };
  }>;
};
export type ItemAzure = {
  retailPrice: number;
  unitOfMeasure: string;
  productName: string;
  skuName: string;
  meterName: string;
  tierMinimumUnits?: number;
  type?: string;
};

const casa = (valor: string | undefined, regex: string) => valor !== undefined && new RegExp(regex, 'i').test(valor);

/** Paid dimension of the first matching product, in the given tier. Throws when none or when several products tie, so a vague filter never picks silently. */
export function selecionarAws(oferta: OfertaAws, e: Entrada): Preco {
  const achados: Preco[] = [];
  for (const [sku, p] of Object.entries(oferta.products)) {
    if (!Object.entries(e.filtro).every(([chave, regex]) => casa(p.attributes[chave], regex))) continue;
    for (const termo of Object.values(oferta.terms.OnDemand?.[sku] ?? {})) {
      for (const d of Object.values(termo.priceDimensions)) {
        const usd = Number(d.pricePerUnit.USD);
        if (!usd || Number(d.beginRange ?? 0) !== (e.faixaInicial ?? 0)) continue;
        if (e.descricao && !casa(d.description, e.descricao)) continue;
        achados.push({ valor: usd, unidadeApi: d.unit, descricao: d.description });
      }
    }
  }
  return unico(achados, e);
}

export function selecionarAzure(itens: ItemAzure[], e: Entrada): Preco {
  const achados = itens
    .filter((i) => i.retailPrice > 0 && (e.unidadeApi ? i.unitOfMeasure === e.unidadeApi : true))
    .filter((i) => Object.entries(e.filtro).every(([chave, regex]) => casa((i as unknown as Record<string, string>)[chave], regex)))
    .filter((i) => (i.tierMinimumUnits ?? 0) === (e.faixaInicial ?? 0))
    .map((i) => ({ valor: i.retailPrice, unidadeApi: i.unitOfMeasure, descricao: `${i.productName} | ${i.skuName} | ${i.meterName}` }));
  return unico(achados, e);
}

/** GCP Cloud Billing Catalog: a SKU of the region, filtered by regex on `description` and on the `category` fields; the first paid tier unless `faixaInicial`. */
export function selecionarGcp(skus: SkuGcp[], e: Entrada): Preco {
  const achados: Preco[] = [];
  for (const s of skus) {
    if (e.regiao && !(s.serviceRegions ?? []).includes(e.regiao)) continue;
    const campos: Record<string, string | undefined> = { description: s.description, ...s.category };
    if (!Object.entries(e.filtro).every(([chave, regex]) => casa(campos[chave], regex))) continue;
    const expr = s.pricingInfo?.[0]?.pricingExpression;
    if (!expr) continue;
    const faixas = [...expr.tieredRates].sort((a, b) => (a.startUsageAmount ?? 0) - (b.startUsageAmount ?? 0));
    const faixa = faixas.find(
      (f) =>
        (e.faixaInicial === undefined ? true : (f.startUsageAmount ?? 0) === e.faixaInicial) &&
        Number(f.unitPrice.units ?? 0) + (f.unitPrice.nanos ?? 0) / 1e9 > 0,
    );
    if (!faixa) continue;
    achados.push({ valor: Number(faixa.unitPrice.units ?? 0) + (faixa.unitPrice.nanos ?? 0) / 1e9, unidadeApi: expr.usageUnit, descricao: s.description });
  }
  return unico(achados, e);
}

function unico(achados: Preco[], e: Entrada): Preco {
  const distintos = new Map(achados.map((a) => [`${a.valor}|${a.unidadeApi}`, a]));
  if (distintos.size === 0) throw new Error(`${e.produto}: o filtro não achou nenhuma dimensão paga`);
  if (distintos.size > 1)
    throw new Error(
      `${e.produto}: o filtro achou ${distintos.size} preços diferentes, aperte o filtro (${[...distintos.values()].map((a) => `${a.valor} ${a.unidadeApi}`).join('; ')})`,
    );
  return [...distintos.values()][0]!;
}

const arredonda = (n: number) => Number(n.toPrecision(10));

export function montarPlano(e: Entrada, preco: Preco, data: string, fonte: string): Plano {
  const marca = {
    aws: 'API de preços oficial da AWS',
    azure: 'API de preços de varejo oficial da Azure',
    gcp: 'API Cloud Billing Catalog oficial do Google Cloud',
  }[e.provedor];
  const regiao = e.provedor === 'aws' ? `tabela sob demanda da região ${e.regiao}` : `região ${e.regiao}`;
  return Plano.parse({
    nome: e.plano.nome,
    cobranca: e.plano.cobranca,
    valorUSD: arredonda(preco.valor * (e.escala ?? 1)),
    unidade: e.plano.unidade,
    ...(e.plano.aPartirDe ? { aPartirDe: true } : {}),
    observacao: `${e.observacao}; ${marca}; ${regiao}, uma dimensão representativa; outras regiões e dimensões diferem`,
    fonte,
    data,
  });
}

export type Comparacao = { estado: 'igual' | 'diferente' | 'sem-gravado'; gravado?: number; novo: number };

/** Looks for the plan of the same name; never overwrites (R4.2): a difference is only reported. */
export function comparar(gravados: Plano[] | undefined, novo: Plano): Comparacao {
  const antigo = gravados?.find((p) => p.nome === novo.nome);
  if (!antigo) return { estado: 'sem-gravado', novo: novo.valorUSD };
  const mesmo = Math.abs(antigo.valorUSD - novo.valorUSD) <= Math.max(1e-9, Math.abs(novo.valorUSD) * 0.005);
  return { estado: mesmo ? 'igual' : 'diferente', gravado: antigo.valorUSD, novo: novo.valorUSD };
}

/** The stored plans with the one of the same name replaced by `novo`; the other plans and their order are kept. Throws when the name is missing. */
export function trocarPlano(gravados: Plano[], novo: Plano): Plano[] {
  if (!gravados.some((p) => p.nome === novo.nome)) throw new Error(`não há plano "${novo.nome}" para trocar`);
  return gravados.map((p) => (p.nome === novo.nome ? novo : p));
}

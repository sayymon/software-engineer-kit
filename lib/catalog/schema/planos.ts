// SPDX-License-Identifier: MIT
import { z } from 'zod';
import { httpsUrl, isoDate } from '../../common/schema/common';

/**
 * Structured price of a tool: one entry per plan, with a closed list of billing types and units,
 * so the catalog only compares values of the same unit (spec revisao-editorial-agnostica, D5).
 */
export const COBRANCAS = ['gratuito', 'assinatura', 'por-uso', 'pagamento-unico'] as const;
export const UNIDADES_DE_PRECO = [
  'mes',
  'ano',
  'usuario-mes',
  'usuario-ano',
  'hora',
  'gb',
  'tb',
  '1m-tokens',
  'licenca',
  // Units added for prices that do not fit the ones above (spec precos-refinados, D3). Each compares only with itself.
  'vcpu-hora',
  '30-dias',
  'zona-mes',
  'segredo-mes',
  '100k-comandos',
  '1m-requisicoes',
  'credito',
  'workspace-mes',
  'minuto',
  // Added 2026-12-03 (spec precos-automatizados, unidades novas): storage billed per GB-hour, and the Databricks unit. Each compares only with itself.
  'gb-hora',
  'dbu',
] as const;

export const Cobranca = z.enum(COBRANCAS);
export const UnidadeDePreco = z.enum(UNIDADES_DE_PRECO);

/** What a plan includes, as filterable pairs such as `{ chave: 'requisicoes', valor: '50 por mês' }`. Never compared automatically. */
export const Inclui = z.strictObject({ chave: z.string().min(1), valor: z.string().min(1) });
export type Inclui = z.infer<typeof Inclui>;

export const Plano = z
  .strictObject({
    nome: z.string().min(1).optional(),
    /** Id of the model note this price applies to. Omitted when the plan covers the whole product. */
    modelo: z
      .string()
      .regex(/^[a-z0-9][a-z0-9_.-]*$/, 'id must be lowercase ascii')
      .optional(),
    cobranca: Cobranca,
    /** USD per `unidade`. Always 0 for `gratuito`. */
    valorUSD: z.number().min(0),
    unidade: UnidadeDePreco.optional(),
    /** The published price is the lowest tier ("a partir de"). */
    aPartirDe: z.boolean().optional(),
    /** Qualifier the closed fields cannot carry, such as "cobrança anual". */
    observacao: z.string().min(1).optional(),
    inclui: z.array(Inclui).min(1).optional(),
    fonte: httpsUrl,
    data: isoDate,
  })
  .superRefine((p, ctx) => {
    if (p.cobranca === 'gratuito') {
      if (p.valorUSD !== 0) ctx.addIssue({ code: 'custom', path: ['valorUSD'], message: 'plano gratuito tem valor 0' });
      if (p.unidade) ctx.addIssue({ code: 'custom', path: ['unidade'], message: 'plano gratuito não tem unidade' });
    } else if (!p.unidade) {
      ctx.addIssue({ code: 'custom', path: ['unidade'], message: 'plano pago declara a unidade' });
    }
  });
export type Plano = z.infer<typeof Plano>;
export const Planos = z.array(Plano);

/**
 * Content of `content/data/precos/<empresa>/<produto>.json`: the plans of one product (a tool note or a table row),
 * so the same model can have a different price per product that sells it.
 */
export const PrecosProduto = z.strictObject({
  produto: z.string().regex(/^[a-z0-9][a-z0-9_.-]*$/, 'id must be lowercase ascii'),
  planos: Planos.min(1),
});
export type PrecosProduto = z.infer<typeof PrecosProduto>;

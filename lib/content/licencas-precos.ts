// SPDX-License-Identifier: MIT
// Builds a "gratuito" plan from the license that GitHub or Hugging Face declare for a repository or a model (spec precos-automatizados, R5).
// Pure: the download lives in tools/precos/licencas.ts. Only free software licenses count; custom, missing or "other" licenses return null,
// so the product stays "não verificado".
import { Plano } from '../schema/planos';

const LIVRES = new Set([
  'mit',
  'apache-2.0',
  'bsd-2-clause',
  'bsd-3-clause',
  'isc',
  'mpl-2.0',
  'gpl-2.0',
  'gpl-3.0',
  'lgpl-2.1',
  'lgpl-3.0',
  'agpl-3.0',
  'unlicense',
  'cc0-1.0',
]);

export type Licenca = { origem: 'github' | 'hf'; id: string; licenca: string | null | undefined };

export const licencaLivre = (licenca: string | null | undefined): string | null => {
  const l = licenca?.trim().toLowerCase();
  return l && LIVRES.has(l) ? l : null;
};

export function planoDeLicenca(l: Licenca, data: string): Plano | null {
  const livre = licencaLivre(l.licenca);
  if (!livre) return null;
  const github = l.origem === 'github';
  const spdx = l.licenca?.trim() ?? livre;
  return Plano.parse({
    cobranca: 'gratuito',
    valorUSD: 0,
    observacao: github
      ? `Fonte de apoio: licença ${spdx} declarada no repositório; vale para o código aberto, e serviço hospedado, suporte ou camada comercial não entram`
      : `Fonte de apoio: licença ${spdx} declarada no Hugging Face; vale para baixar e usar os pesos, e rodar o modelo custa infraestrutura própria (o preço por token existe só em provedores que o hospedam)`,
    fonte: github ? `https://github.com/${l.id}` : `https://huggingface.co/${l.id}`,
    data,
  });
}

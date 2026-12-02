// SPDX-License-Identifier: MIT
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ARQUIVO_DO_INDICE, gerarIndice, lerSpecs, PASTA_DAS_SPECS, problemasDasSpecs } from '../../specs/indice';
import { fail, na, ok, type Check } from '../types';

export const specs: Check = {
  name: 'specs',
  description: 'every spec declares its state and .kiro/specs/README.md matches the generated index (npm run specs)',
  run(ctx) {
    if (!existsSync(join(ctx.root, PASTA_DAS_SPECS))) return na(`${PASTA_DAS_SPECS} does not exist`);
    const lidas = lerSpecs(ctx.root);
    const problemas = problemasDasSpecs(lidas, ctx.root);
    const arquivo = join(ctx.root, PASTA_DAS_SPECS, ARQUIVO_DO_INDICE);
    const atual = existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : '';
    if (atual !== gerarIndice(lidas)) problemas.push(`${PASTA_DAS_SPECS}/${ARQUIVO_DO_INDICE} desatualizado: rode npm run specs`);
    return problemas.length ? fail(problemas) : ok(`${lidas.length} specs`);
  },
};

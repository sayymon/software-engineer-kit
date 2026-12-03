// SPDX-License-Identifier: MIT
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { arquivosDePrecos, tabelaRows } from '@lib/kit';
import { cobertura, planosDesatualizados } from '@lib/catalog/precos/cobertura-precos';
import { caminhosEsperados, produtosDoCatalogo } from '@lib/catalog/precos/precos-layout';
import { PrecosProduto, type Plano } from '@lib/catalog/schema/planos';
import { fail, na, ok, type Check } from '../types';

export const precos: Check = {
  name: 'precos',
  description:
    'content/data/precos: schema, file named after its product, one file per product, the product is a tool note or table row, each plan model is a model note, and the file sits where the layout says',
  run(ctx) {
    const dir = join(ctx.contentRoot, 'data/precos');
    if (!existsSync(dir)) return na('no price files yet');
    const { entities } = ctx.source();
    const linhas = tabelaRows(ctx.contentRoot);
    const catalogo = produtosDoCatalogo(entities, linhas);
    const modelos = new Set(entities.filter((e) => e.tipo === 'modelo').map((e) => e.id));
    const problems: string[] = [];
    const lidos = new Map<string, string>();
    for (const rel of arquivosDePrecos(ctx.contentRoot)) {
      const where = `content/data/precos/${rel}`;
      const parsed = PrecosProduto.safeParse(JSON.parse(readFileSync(join(dir, rel), 'utf8')));
      if (!parsed.success) {
        for (const i of parsed.error.issues) problems.push(`${where}: ${i.path.join('.')}: ${i.message}`);
        continue;
      }
      const { produto, planos } = parsed.data;
      if (!rel.endsWith(`/${produto}.json`)) problems.push(`${where}: file name must be ${produto}.json`);
      if (lidos.has(produto)) problems.push(`${where}: product ${produto} repeats ${lidos.get(produto)}`);
      else lidos.set(produto, rel);
      if (!catalogo.has(produto)) problems.push(`${where}: product ${produto} is not a tool note or a table row`);
      for (const p of planos) {
        if (p.modelo && !modelos.has(p.modelo)) problems.push(`${where}: plan model ${p.modelo} is not a model note`);
      }
    }
    const esperados = caminhosEsperados(catalogo, [...lidos.keys()]);
    for (const [produto, rel] of lidos) {
      const certo = esperados.get(produto);
      if (certo && certo !== rel) problems.push(`content/data/precos/${rel}: move to ${certo} (npm run precos:organizar)`);
    }
    if (problems.length) return fail(problems);
    // A new tool or row must come with a plan or a registered reason (spec precos-automatizados, R3.2). The list keeps the legacy.
    const semPlano = join(ctx.root, 'tools/precos/sem-plano.json');
    if (existsSync(semPlano)) {
      const registro = (JSON.parse(readFileSync(semPlano, 'utf8')) as { ids: Record<string, string> }).ids;
      const planosLidos = new Map<string, Plano[]>();
      for (const rel of arquivosDePrecos(ctx.contentRoot)) {
        const e = JSON.parse(readFileSync(join(dir, rel), 'utf8')) as PrecosProduto;
        planosLidos.set(e.produto, e.planos);
      }
      const abertos = new Set(
        cobertura(entities, linhas, planosLidos)
          .filter((l) => l.estado === 'nao-verificado')
          .map((l) => l.id),
      );
      for (const id of abertos)
        if (!(id in registro))
          problems.push(`${id}: sem plano e sem motivo; crie content/data/precos/**/${id}.json ou registre o motivo em tools/precos/sem-plano.json`);
      for (const id of Object.keys(registro))
        if (!abertos.has(id)) problems.push(`tools/precos/sem-plano.json: ${id} já tem plano ou saiu da contagem; remova da lista`);
      if (problems.length) return fail(problems);
    }
    // Stale prices warn without failing: they ask for a review, not a block (spec precos-refinados, D5).
    const planos = new Map<string, Plano[]>();
    for (const rel of arquivosDePrecos(ctx.contentRoot)) {
      const e = JSON.parse(readFileSync(join(dir, rel), 'utf8')) as PrecosProduto;
      planos.set(e.produto, e.planos);
    }
    const velhos = planosDesatualizados(planos, new Date());
    return ok(
      `${lidos.size} products with structured prices${velhos.length ? `; aviso: ${velhos.length} com plano de mais de 180 dias (npm run relatorio:precos)` : ''}`,
    );
  },
};

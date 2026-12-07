// SPDX-License-Identifier: MIT
// Baseline of spec experiencia-por-papel (Requirement 10): how far a person is from the ordered list of their steps in a demand.
// Runs only with KIT_MEDIR=1 (list MEDICAO in tests/areas.ts). Output: docs/registros/spikes/papel/<KIT_MEDIDA>.json.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const CASOS = [
  { papel: 'dev', demanda: 'bug' },
  { papel: 'qa', demanda: 'feature' },
  { papel: 'sre', demanda: 'incidente' },
  { papel: 'pm', demanda: 'feature' },
] as const;

test('medição: da Home até os passos de um papel numa demanda', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const casos = [];
  for (const { papel, demanda } of CASOS) {
    // Shortest path that exists today: Home -> flows listing -> roles index -> role page.
    let interacoes = 0;
    await page.goto('/pt-BR/');
    for (const destino of ['/pt-BR/flows/', '/pt-BR/flows/papeis/', `/pt-BR/flows/papeis/${papel}/`]) {
      await page.locator(`a[href="${destino}"]`).first().click();
      await expect(page).toHaveURL(new RegExp(`${destino}$`));
      interacoes++;
    }
    const linksDaPagina = await page.locator('main a[href*="/pt-BR/flows/"]').count();
    await page.goto(`/pt-BR/flows/${demanda}/`);
    const nos = page.locator('[data-flow-stage] [data-id][role="button"]');
    await expect(nos.first()).toBeVisible();
    casos.push({
      papel,
      demanda,
      interacoesAteAPaginaDoPapel: interacoes,
      listaOrdenadaDosPassosNaDemanda: false,
      linksDeFluxoNaPaginaDoPapel: linksDaPagina,
      nosNoPalcoDaDemanda: await nos.count(),
    });
  }
  const medida = process.env.KIT_MEDIDA ?? 'baseline';
  mkdirSync('docs/registros/spikes/papel', { recursive: true });
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  writeFileSync(`docs/registros/spikes/papel/${medida}.json`, `${JSON.stringify({ data: new Date().toISOString().slice(0, 10), commit, casos }, null, 2)}\n`);
});

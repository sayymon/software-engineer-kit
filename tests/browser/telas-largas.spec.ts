// SPDX-License-Identifier: MIT
// spec telas-largas no navegador: fonte fluida acima de 1920 px, nota com índice lateral e listas em colunas, título único.
import { expect, test, type Page } from '@playwright/test';

const NOTA = '/pt-BR/hubs/hub_seguranca/';
const fonteDaRaiz = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
const semRolagemX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('a fonte da raiz fica em 16 px até 1920 px e chega a 22 px em 3440 px', async ({ page }) => {
  for (const [largura, px] of [[1440, 16], [1920, 16], [3440, 22]] as const) {
    await page.setViewportSize({ width: largura, height: 1000 });
    await page.goto(NOTA);
    expect(await fonteDaRaiz(page)).toBeCloseTo(px, 0);
    expect(await semRolagemX(page)).toBe(true);
  }
});

test('a nota mostra o título uma vez', async ({ page }) => {
  await page.goto(NOTA);
  await expect(page.locator('main h1')).toHaveCount(1);
  await expect(page.locator('main h1')).toHaveText('Mapa de Segurança');
});

test('em tela larga a nota tem índice lateral fixo e listas longas em colunas', async ({ page }) => {
  await page.setViewportSize({ width: 3440, height: 1440 });
  await page.goto(NOTA);
  const indice = page.getByRole('navigation', { name: 'Nesta página' });
  await expect(indice).toBeVisible();
  await expect(indice.locator('a').first()).toHaveAttribute('href', '#descricao');
  const corpo = (await page.locator('.entity-body').boundingBox())!;
  const caixa = (await indice.boundingBox())!;
  expect(caixa.x).toBeGreaterThan(corpo.x + corpo.width - 1); // beside the body, not over it
  await page.mouse.wheel(0, 1500);
  await expect.poll(async () => (await indice.boundingBox())!.y).toBeLessThan(200); // sticks while the body scrolls
  const colunas = await page.locator('.prose ul.lista-longa').first().evaluate((e) => getComputedStyle(e).columnCount);
  expect(Number(colunas)).toBeGreaterThanOrEqual(2);
});

test('em tela comum o índice some e as listas seguem em uma coluna', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(NOTA);
  await expect(page.locator('.nota-indice')).toBeHidden();
  expect(await page.locator('.prose ul.lista-longa').first().evaluate((e) => getComputedStyle(e).columnCount)).toBe('auto');
});

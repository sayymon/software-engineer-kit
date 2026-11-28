// SPDX-License-Identifier: MIT
// Jornadas de engenharia no navegador.
// Requisito 8.9: ilha das jornadas e da base de conhecimento.
// Verifica que a ilha das jornadas monta, que a busca por linguagem/tecnica
// funciona e que o estado fica no hash da URL.
import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, url = '/pt-BR/journeys/') {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await page.goto(url);
  await page.locator('[data-jornadas-controls]').waitFor();
  return erros;
}

const visiveis = (page: Page) => page.locator('[data-jornadas-item]:not([hidden])');

test('abre a jornada e carrega a ilha', async ({ page }) => {
  const erros = await abrir(page);
  await expect(page.locator('[data-island="jornadas"]')).toBeVisible();
  await expect(page.locator('#jornadas-busca')).toBeVisible();
  expect(erros).toEqual([]);
});

test('busca por substring filtra as jornadas', async ({ page }) => {
  const erros = await abrir(page);
  const total = await visiveis(page).count();
  await page.locator('#jornadas-busca').fill('teste');
  await expect.poll(() => visiveis(page).count()).toBeLessThan(total);
  expect(await visiveis(page).count()).toBeGreaterThan(0);
  expect(erros).toEqual([]);
});

test('filtro por emissor reduz os resultados', async ({ page }) => {
  const erros = await abrir(page);
  const total = await visiveis(page).count();
  await page.locator('[data-jornadas-select="emissor"]').selectOption({ index: 1 });
  await expect.poll(() => visiveis(page).count()).toBeLessThan(total);
  await expect(page).toHaveURL(/#emissor=/);
  expect(erros).toEqual([]);
});

test('estado no hash: abrir URL com busca preserva o filtro', async ({ page }) => {
  const erros = await abrir(page, '/pt-BR/journeys/#q=teste');
  await expect(page.locator('#jornadas-busca')).toHaveValue('teste');
  expect(erros).toEqual([]);
});

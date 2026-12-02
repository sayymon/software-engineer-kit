// SPDX-License-Identifier: MIT
// Catálogo de ferramentas no navegador.
// Requisito 8.8: ilha do catálogo — busca por substring, facetas, "N de M", "Limpar filtros", estado no hash.
import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, url = '/pt-BR/catalog/') {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text());
  });
  await page.goto(url);
  await page.locator('[data-catalog-count]').waitFor();
  return erros;
}

const itens = (page: Page) => page.locator('li[data-item-id]');
const contagem = (page: Page) => page.locator('[data-catalog-count]');

test('abre o catálogo e carrega a ilha', async ({ page }) => {
  const erros = await abrir(page);
  await expect(page.locator('[data-island="catalog"]')).toBeVisible();
  await expect(page.locator('#catalog-busca')).toBeVisible();
  expect(erros).toEqual([]);
});

test('busca por substring filtra os itens', async ({ page }) => {
  const erros = await abrir(page);
  const antes = await contagem(page).textContent();
  await page.locator('#catalog-busca').fill('Spring');
  await expect(contagem(page)).not.toHaveText(antes ?? '');
  await expect(itens(page).first()).toContainText(/spring/i);
  expect(erros).toEqual([]);
});

test('filtro por tipo reduz o resultado e vai para o hash', async ({ page }) => {
  const erros = await abrir(page);
  await page.locator('[data-catalog-filter-toggle]').click();
  await page.locator('[data-catalog-filter-field="tipo"]').check();
  await page.locator('details[data-campo="tipo"] summary').click();
  await page.locator('input[data-campo="tipo"][data-valor="skill"]').check();
  await expect(page).toHaveURL(/#tipo=skill/);
  await expect(page.locator('li[data-item-id="tdd"]')).toBeVisible();
  expect(erros).toEqual([]);
});

test('estado no hash: abrir URL com busca preserva o filtro', async ({ page }) => {
  const erros = await abrir(page, '/pt-BR/catalog/#q=Spring');
  await expect(page.locator('#catalog-busca')).toHaveValue('Spring');
  await expect(itens(page).first()).toContainText(/spring/i);
  expect(erros).toEqual([]);
});

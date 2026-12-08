// SPDX-License-Identifier: MIT
// Spec atalhos-do-catalogo: the "Categorias" shortcut opens the Catalogo filtered and does not load the whole catalog.
import { expect, test } from '@playwright/test';

test('o atalho de uma ferramenta mostra as categorias dela e abre o Catálogo filtrado', async ({ page }) => {
  const pedidos: string[] = [];
  page.on('request', (r) => pedidos.push(r.url()));
  await page.goto('/pt-BR/tools/catalog/vertx/');
  const botao = page.locator('[data-atalho-categorias] [data-botao="categorias"]');
  await botao.click();
  const painel = page.locator('[data-atalho-categorias] [data-painel="categorias"]');
  await expect(painel.locator('[data-todas] details').first()).toBeVisible();
  expect(pedidos.filter((u) => u.endsWith('/api/catalog.json'))).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(painel).toBeHidden();
  await expect(botao).toBeFocused();
  await botao.click();
  await painel.locator('[data-nesta] a').first().click();
  await expect(page).toHaveURL(/\/pt-BR\/catalog\/#categorias=/);
  await expect(page.locator('[data-catalog-category-detail]')).toBeVisible();
});

test('a busca do painel filtra e as páginas sem contexto não têm o atalho', async ({ page }) => {
  await page.goto('/pt-BR/tools/categories/');
  await page.locator('[data-atalho-categorias] [data-botao="categorias"]').click();
  const itens = page.locator('[data-atalho-categorias] [data-todas] li:visible');
  await page.locator('[data-atalho-categorias] input').fill('backend');
  await expect(itens.first()).toContainText(/backend/i);
  await page.locator('[data-atalho-categorias] input').fill('zzzz-nada');
  await expect(itens).toHaveCount(0);
  await page.goto('/pt-BR/flows/papeis/qa/');
  await expect(page.locator('[data-atalho-categorias]')).toHaveCount(0);
});

test('os filtros prometem a contagem que o Catálogo mostra', async ({ page }) => {
  await page.goto('/pt-BR/tools/categories/frameworks_backend/');
  await page.locator('[data-botao="filtros"]').click();
  const recorte = page.locator('[data-painel="filtros"] li a').first();
  await expect(recorte).toContainText('Ferramentas desta categoria');
  const total = Number(await recorte.locator('.count').textContent());
  await recorte.click();
  await expect(page).toHaveURL(/#tipo=ferramenta&categorias=frameworks_backend$/);
  await expect(page.locator('.catalog-controls > .count')).toContainText(String(total));
});

test('no celular, "Explorar" abre as duas abas', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto('/pt-BR/tools/catalog/vertx/');
  await expect(page.locator('[data-botao="filtros"]')).toBeHidden();
  await page.getByRole('button', { name: 'Explorar' }).click();
  await expect(page.locator('[data-painel="categorias"]')).toBeVisible();
  await page.locator('[data-painel="categorias"] [data-aba="filtros"]').click();
  await expect(page.locator('[data-painel="filtros"]')).toBeVisible();
  await expect(page.locator('[data-painel="categorias"]')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

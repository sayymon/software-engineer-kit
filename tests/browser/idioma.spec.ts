// SPDX-License-Identifier: MIT
// Idioma (correcoes-da-avaliacao, lote i18n). D14: conteúdo em fallback marcado como português. D15: rótulos do guia nas
// páginas en marcados como português. D16: a troca de idioma leva o estado do fragmento.
import { expect, test, type Page } from '@playwright/test';

/** The language links sit in the globe menu (details.idioma) of the stage header. */
async function trocarParaEn(page: Page) {
  await page.locator('details.idioma > summary').click();
  await page.locator('details.idioma .lang-switch a[hreflang="en"]').click();
}

test('página en em fallback marca o conteúdo como pt-BR e o aviso como en (D14)', async ({ page }) => {
  await page.goto('/en/fundamentals/patterns/cqrs/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main')).toHaveAttribute('data-fallback', 'true');
  await expect(page.locator('main')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('main .banner')).toHaveAttribute('lang', 'en');
});

test('página pt-BR não ganha lang no main', async ({ page }) => {
  await page.goto('/pt-BR/fundamentals/patterns/cqrs/');
  expect(await page.locator('main').getAttribute('lang')).toBeNull();
});

test('fluxo em en marca as raias e o diagrama como pt-BR, e deixa a interface em en (D15)', async ({ page }) => {
  await page.goto('/en/flows/bug/');
  await expect(page.locator('[data-flow-tabs] .flow-tab--raia span[lang="pt-BR"]').first()).toBeVisible();
  await expect(page.locator('[data-flow-tabs] .flow-tab--raia span[lang="pt-BR"]').first()).toContainText('Orquestração');
  await expect(page.locator('#flow-panel')).toHaveAttribute('lang', 'pt-BR');
  expect(await page.locator('[data-view="geral"]').getAttribute('lang')).toBeNull();
});

test('trocar de idioma num fluxo leva a raia expandida (D16)', async ({ page }) => {
  await page.goto('/pt-BR/flows/teste_qa/#no=tqa_est_t1&exp=tqa_est');
  await page.locator('[data-flow-stage] svg').first().waitFor();
  expect(await page.evaluate(() => location.hash)).toContain('no=tqa_est_t1');
  // Closing the node panel keeps the expanded lane in the fragment; that state must cross to the other language.
  await page.keyboard.press('Escape');
  const hash = await page.evaluate(() => location.hash);
  expect(hash).toContain('exp=tqa_est');
  await trocarParaEn(page);
  await expect(page).toHaveURL(/\/en\/flows\/teste_qa\/#/);
  expect(new URL(page.url()).hash).toBe(hash);
});

test('trocar de idioma no Catálogo leva a busca (D16)', async ({ page }) => {
  await page.goto('/pt-BR/catalog/#q=jest');
  await page.locator('[data-catalog-count]').waitFor();
  await trocarParaEn(page);
  await expect(page).toHaveURL(/\/en\/catalog\/#q=jest/);
});

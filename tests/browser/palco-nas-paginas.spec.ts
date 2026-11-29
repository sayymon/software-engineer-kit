// SPDX-License-Identifier: MIT
// spec palco-nas-paginas no navegador: listagens no palco com filtro local, índice de mapas, 404 e Jornadas.
import { expect, test, type Page } from '@playwright/test';

function errosDe(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push(m.text()); });
  return erros;
}
const semRolagemX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('listagem usa o palco, filtra localmente e volta ao todo', async ({ page }) => {
  const erros = errosDe(page);
  await page.goto('/pt-BR/ai/skills/');
  await expect(page.locator('body')).toHaveClass(/palco-escuro palco-lista/);
  const cartoes = page.locator('main ul.cards > li');
  const total = await cartoes.count();
  expect(total).toBeGreaterThan(10);
  const busca = page.locator('[data-lista-busca] input');
  await expect(busca).toBeVisible();
  await busca.fill('grilling');
  await expect(page.locator('main ul.cards > li:visible')).not.toHaveCount(total);
  await expect(page.locator('main ul.cards > li:visible').first()).toContainText(/grilling/i);
  await busca.fill('zzzz-nada');
  await expect(page.locator('[data-lista-vazia]')).toBeVisible();
  await busca.fill('');
  await expect(page.locator('main ul.cards > li:visible')).toHaveCount(total);
  await expect(page.getByRole('link', { name: 'Abrir no Catálogo' })).toHaveAttribute('href', /catalog\/#tipo=skill$/);
  expect(erros).toEqual([]);
});

test('o cartão inteiro leva à nota', async ({ page }) => {
  await page.goto('/pt-BR/ai/skills/');
  const cartao = page.locator('main ul.cards > li').first();
  const href = await cartao.locator('a').getAttribute('href');
  const caixa = (await cartao.boundingBox())!;
  await page.mouse.click(caixa.x + caixa.width - 8, caixa.y + caixa.height - 8);
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test('índice de mapas existe e lista os mapas no palco', async ({ page }) => {
  const resposta = await page.goto('/pt-BR/hubs/');
  expect(resposta?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Mapas');
  await expect(page.locator('body')).toHaveClass(/palco-lista/);
  await expect(page.locator('main ul.cards > li')).not.toHaveCount(0);
});

test('rota inexistente mostra a 404 com o título e o link para o índice', async ({ page }) => {
  const resposta = await page.goto('/pt-BR/nao-existe/');
  expect(resposta?.status()).toBe(404);
  await expect(page.locator('[data-hero-title]')).toContainText('Software Engineer Kit');
  await expect(page.getByRole('link', { name: 'Ir para o índice' })).toHaveAttribute('href', '/pt-BR/');
});

test('a 404 em inglês pelo endereço', async ({ page }) => {
  await page.goto('/en/missing/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Go to the index' })).toHaveAttribute('href', '/en/');
});

test('com movimento reduzido a 404 fica estática e sem canvas de partículas', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/pt-BR/nao-existe/');
  await expect(page.getByRole('link', { name: 'Ir para o índice' })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('#palco-erro')).toHaveCount(0);
  await ctx.close();
});

test('Jornadas no palco: cartões, etapas recolhidas e filtros funcionando', async ({ page }) => {
  const erros = errosDe(page);
  await page.goto('/pt-BR/journeys/');
  await expect(page.locator('body')).toHaveClass(/palco-jornadas/);
  await expect(page.locator('.site-nav li[data-satelite="catalog"]')).toBeVisible();
  const card = page.locator('.jornada-card').first();
  await expect(card.locator('ol.steps')).toBeHidden();
  await card.locator('summary').click();
  await expect(card.locator('ol.steps')).toBeVisible();
  const busca = page.locator('[data-jornadas-search]');
  await busca.fill('kubernetes');
  await expect(page.locator('[data-jornadas-item]:visible').first()).toContainText(/kubernetes/i);
  expect(erros).toEqual([]);
});

for (const url of ['/pt-BR/ai/skills/', '/pt-BR/hubs/', '/pt-BR/journeys/', '/pt-BR/nao-existe/']) {
  test(`sem rolagem horizontal em 360 px: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(url);
    expect(await semRolagemX(page)).toBe(true);
  });
}

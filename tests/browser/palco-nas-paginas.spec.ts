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

test('Fluxos com a cena da home: menu do palco, ícone no foco do chip e termos da estrutura', async ({ page }) => {
  const erros = errosDe(page);
  await page.goto('/pt-BR/flows/');
  await expect(page.locator('body')).toHaveClass(/palco-escuro palco-fluxos/);
  await expect(page.locator('.site-header.palco-topo')).toBeVisible();
  await expect(page.locator('.site-nav li[data-satelite="flows"]')).toBeHidden();
  await expect(page.locator('#palco-fluxos')).toHaveCount(1, { timeout: 10_000 });
  const chip = page.locator('[data-demanda="bug"]');
  await chip.hover();
  await expect(chip).toHaveClass(/em-foco/);
  await expect(page.locator('.flow-legenda .flow-nome')).toHaveText('Bug');
  await page.locator('[data-demanda="feature"]').focus();
  await expect(page.locator('.flow-legenda .flow-nome')).toHaveText('Feature');
  const termos = page.locator('#termos a');
  await expect(termos.first()).toBeAttached({ timeout: 10_000 });
  const tipos = await termos.evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
  for (const href of tipos) expect(href).toMatch(/\/pt-BR\/flows\//);
  await expect(page.locator('.flow-dica')).toHaveCount(0);
  // The flying links spread over the screen and take the click (main lets the pointer through outside its content).
  await page.mouse.move(5, 995);
  await page.waitForTimeout(1200);
  const estado = await page.evaluate(() => {
    const vis = [...document.querySelectorAll<HTMLAnchorElement>('#termos a')].filter((a) => parseFloat(getComputedStyle(a).opacity) > 0.05);
    const clicaveis = vis.filter((a) => {
      const q = a.getBoundingClientRect();
      return document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) === a;
    });
    const lados = new Set(vis.map((a) => (a.getBoundingClientRect().left > innerWidth / 2 ? 'direita' : 'esquerda')));
    return { visiveis: vis.length, clicaveis: clicaveis.length, lados: lados.size };
  });
  expect(estado.visiveis).toBeGreaterThan(10);
  expect(estado.clicaveis).toBeGreaterThanOrEqual(estado.visiveis - 2);
  expect(estado.lados).toBe(2);
  // Checked before navigating: an aborted cross-document view transition is logged by Chromium, not by the page.
  expect(erros).toEqual([]);
  await chip.click();
  await expect(page).toHaveURL(/\/pt-BR\/flows\/bug\/$/);
});

test('com movimento reduzido os Fluxos ficam sem animação e os chips são links', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/pt-BR/flows/');
  await page.waitForTimeout(800);
  await expect(page.locator('#palco-fluxos')).toHaveCount(0);
  await expect(page.locator('[data-demanda="bug"]')).toHaveAttribute('href', '/pt-BR/flows/bug/');
  await ctx.close();
});

for (const url of ['/pt-BR/ai/skills/', '/pt-BR/hubs/', '/pt-BR/journeys/', '/pt-BR/nao-existe/', '/pt-BR/flows/']) {
  test(`sem rolagem horizontal em 360 px: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(url);
    expect(await semRolagemX(page)).toBe(true);
  });
}

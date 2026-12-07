// SPDX-License-Identifier: MIT
// spec palco-nas-paginas no navegador, Requisito 6: a Área Fluxos abre com a cena de fluxos da home.
import { expect, test, type Page } from '@playwright/test';

function errosDe(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/404/.test(m.text())) erros.push(m.text());
  });
  return erros;
}
const semRolagemX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('Fluxos com a cena da home: menu do palco, ícone no foco do chip e termos da estrutura', async ({ page }) => {
  const erros = errosDe(page);
  await page.goto('/pt-BR/flows/');
  await expect(page.locator('body')).toHaveClass(/palco-escuro palco-fluxos/);
  await expect(page.locator('.site-header.palco-topo')).toBeVisible();
  await expect(page.locator('.site-nav li[data-satelite="flows"] a')).toHaveAttribute('aria-current', 'page'); // D07: shown and marked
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
  // Under load the first animation frames come late and the terms have not spread yet, so the layout is measured until
  // it settles instead of once after a fixed wait (DT-12).
  await expect(async () => {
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
    // Terms land at random spots and a few may overlap: the claim is that main does not swallow the clicks, which would
    // leave almost none clickable, so a share is checked instead of a fixed margin (21 of 24 on a 1280x720 runner).
    expect(estado.clicaveis).toBeGreaterThanOrEqual(Math.ceil(estado.visiveis * 0.8));
    expect(estado.lados).toBe(2);
  }).toPass({ timeout: 20_000 });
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

for (const url of ['/pt-BR/flows/']) {
  test(`sem rolagem horizontal em 360 px: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(url);
    expect(await semRolagemX(page)).toBe(true);
  });
}

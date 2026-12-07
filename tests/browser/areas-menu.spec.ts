// SPDX-License-Identifier: MIT
// Mapa de ferramentas no navegador.
// Requisito 8.9: as três áreas abrem e o cabeçalho marca a área ativa.
import { expect, test, type Page } from '@playwright/test';

async function abrirFluxos(page: Page) {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text());
  });
  await page.goto('/pt-BR/flows/');
  await page.locator('header.site-header').first().waitFor();
  return erros;
}

test('as três áreas abrem e o cabeçalho marca a área ativa', async ({ page }) => {
  const erros = await abrirFluxos(page);
  await expect(page.locator('header.site-header')).toBeVisible();
  // O link ativo deve estar marcado.
  await expect(page.locator('header.site-header .site-nav a[href$="/pt-BR/flows/"]')).toHaveAttribute('aria-current', 'page');
  // As demandas aparecem na ordem.
  await expect(page.locator('.area-group .cards li a').first()).toBeVisible();
  expect(erros).toEqual([]);
});

test('catálogo abre e carrega a ilha', async ({ page }) => {
  const erros = await abrirFluxos(page);
  await page.goto('/pt-BR/catalog/');
  await expect(page.locator('[data-island="catalog"]')).toBeVisible();
  await expect(page.locator('#catalog-busca')).toBeVisible();
  expect(erros).toEqual([]);
});

test('jornadas abre e carrega a ilha', async ({ page }) => {
  const erros = await abrirFluxos(page);
  await page.goto('/pt-BR/journeys/');
  await expect(page.locator('[data-island="jornadas"]')).toBeVisible();
  await expect(page.locator('#jornadas-busca')).toBeVisible();
  expect(erros).toEqual([]);
});

test('rotas antigas ainda resolvem', async ({ page }) => {
  const erros = await abrirFluxos(page);
  await page.goto('/pt-BR/certifications');
  await expect(page.locator('h1')).toContainText(/certif/i);
  expect(erros).toEqual([]);
});

// Spec correcoes-da-avaliacao, D07: on an Area home its own item was hidden (width 0). The owner chose to show it, marked as
// the current page and still, while the other two Areas orbit.
for (const [rota, area] of [
  ['/pt-BR/catalog/', 'catalog'],
  ['/pt-BR/flows/', 'flows'],
  ['/pt-BR/journeys/', 'journeys'],
] as const) {
  test(`o item da área atual aparece marcado e parado: ${area} (D07)`, async ({ page }) => {
    await page.goto(rota);
    const item = page.locator(`.palco-topo .site-nav li[data-satelite="${area}"]`);
    await expect(item).toBeVisible();
    expect((await item.boundingBox())?.width ?? 0).toBeGreaterThan(0);
    await expect(item.locator('a')).toHaveAttribute('aria-current', 'page');
    expect(await item.evaluate((li) => getComputedStyle(li).animationName)).toBe('none');
    expect(
      await page
        .locator('.palco-topo .site-nav li:not([data-satelite="' + area + '"])')
        .first()
        .evaluate((li) => getComputedStyle(li).animationName),
    ).toBe('orbitar');
  });
}

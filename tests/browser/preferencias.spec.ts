// SPDX-License-Identifier: MIT
// First-visit popup, preferences gear and "Comece por aqui" (spec experiencia-por-papel, Requirements 12 and 13).
import { expect, test } from '@playwright/test';

test('o popup aparece depois de cerca de 10 s, não rouba o foco e não volta depois de fechado', async ({ page }) => {
  await page.clock.install();
  await page.goto('/pt-BR/');
  const caixa = page.locator('[data-prefs]');
  await expect(page.locator('.home-lang [data-prefs-abrir]')).toBeVisible();
  await page.locator('#hero-q').focus();
  await expect(caixa).toBeHidden();
  await page.clock.fastForward(11_000);
  await expect(caixa).toBeVisible();
  await expect(page.locator('#hero-q')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(caixa).toBeHidden();
  await page.reload();
  await expect(page.locator('.home-lang [data-prefs-abrir]')).toBeVisible();
  await page.clock.fastForward(11_000);
  await expect(caixa).toBeHidden();
});

test('a engrenagem guarda o papel e leva à página dele, também nas páginas internas', async ({ page }) => {
  await page.goto('/pt-BR/flows/');
  await page.locator('[data-prefs-abrir]').click();
  await page.locator('[data-prefs] input[value="seguranca"]').check();
  await expect(page.locator('[data-prefs-pagina]')).toHaveAttribute('href', '/pt-BR/flows/papeis/seguranca_papel/');
  await page.reload();
  await page.locator('[data-prefs-abrir]').click();
  await expect(page.locator('[data-prefs] input[value="seguranca"]')).toBeChecked();
});

test('sem armazenamento o kit segue funcionando', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('bloqueado');
      },
    }),
  );
  await page.goto('/pt-BR/flows/');
  await page.locator('[data-prefs-abrir]').click();
  await page.locator('[data-prefs] input[value="qa"]').check();
  await page.locator('[data-prefs-fechar]').click();
  await expect(page.locator('[data-prefs]')).toBeHidden();
  expect(erros).toEqual([]);
});

test('Comece por aqui está nos mapas e todos os links da página existem', async ({ page, request }) => {
  await page.goto('/pt-BR/hubs/');
  await page.locator('main a[href="/pt-BR/comece/"]').click();
  await expect(page.locator('h1')).toHaveText('Comece por aqui');
  const links = await page.locator('main a[href^="/pt-BR/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
  expect(links.length).toBeGreaterThan(10);
  for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
});

test('no celular a engrenagem das páginas internas não fica sob outro controle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/pt-BR/comece/');
  await page.locator('[data-prefs-abrir]').click();
  await expect(page.locator('[data-prefs]')).toBeVisible();
});

test('a área marca os papéis de metade dos cargos, e a pessoa ajusta', async ({ page }) => {
  await page.goto('/pt-BR/flows/');
  await page.locator('[data-prefs-abrir]').click();
  await page.locator('#prefs-atalho').selectOption({ label: 'Infraestrutura, plataforma e SRE' });
  await expect(page.locator('[data-prefs] input:checked')).toHaveCount(2);
  await page.locator('[data-prefs] input[value="dev"]').check();
  await expect(page.locator('[data-prefs] input:checked')).toHaveCount(3);
});

// SPDX-License-Identifier: MIT
// spec telas-largas no navegador: fonte fluida acima de 1920 px, nota com índice lateral e listas em colunas, título único.
import { expect, test, type Page } from '@playwright/test';

const NOTA = '/pt-BR/hubs/hub_seguranca/';
const fonteDaRaiz = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
const semRolagemX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('a fonte da raiz fica em 16 px até 1920 px e chega a 22 px em 3440 px', async ({ page }) => {
  for (const [largura, px] of [
    [1440, 16],
    [1920, 16],
    [3440, 22],
  ] as const) {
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
  const colunas = await page
    .locator('.prose ul.lista-longa')
    .first()
    .evaluate((e) => getComputedStyle(e).columnCount);
  expect(Number(colunas)).toBeGreaterThanOrEqual(2);
});

test('em tela comum o índice some e as listas seguem em uma coluna', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(NOTA);
  await expect(page.locator('.nota-indice')).toBeHidden();
  expect(
    await page
      .locator('.prose ul.lista-longa')
      .first()
      .evaluate((e) => getComputedStyle(e).columnCount),
  ).toBe('auto');
});

test('o botão Som não chama o YouTube antes do clique e o ambiente gerado move o fundo', async ({ page }) => {
  const youtube: string[] = [];
  page.on('request', (r) => {
    if (/youtube/.test(r.url())) youtube.push(r.url());
  });
  await page.goto('/pt-BR/');
  const botao = page.locator('[data-som-botao]');
  await expect(botao).toHaveText('Som');
  await page.waitForTimeout(500);
  expect(youtube).toEqual([]);

  await page.evaluate(() => {
    (window as unknown as { energias: number[] }).energias = [];
    addEventListener('kit:som', (e) => (window as unknown as { energias: number[] }).energias.push((e as CustomEvent<number>).detail));
  });
  await botao.click();
  await page.getByRole('button', { name: 'Ambiente gerado' }).click();
  await expect(page.locator('[data-som]')).toHaveAttribute('data-tocando', 'ambiente');
  await expect(page.getByRole('button', { name: 'Ambiente gerado' })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => (window as unknown as { energias: number[] }).energias.length)).toBeGreaterThan(3);
  // Switching to the radio is immediate: the player appears and the button never reads "Continuar o som" meanwhile.
  await page.route(/youtube/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
  await page.getByRole('button', { name: 'Rádio Claude' }).click();
  await expect(page.locator('[data-som]')).toHaveAttribute('data-tocando', 'radio:tRsQsTMvPNg');
  await expect(page.locator('[data-som-player] iframe')).toHaveCount(1);
  await expect(botao).toHaveText('Som');
  await page.getByRole('button', { name: 'Parar o som' }).click();
  await expect(page.locator('[data-som]')).toHaveAttribute('data-tocando', '');
  await expect(page.locator('[data-som-player] iframe')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-som-painel]')).toBeHidden();
  expect(youtube.every((u) => u.startsWith('https://www.youtube-nocookie.com/embed/'))).toBe(true); // only after the click
});

test('a rádio abre um player visível do youtube-nocookie e a página seguinte oferece continuar', async ({ page }) => {
  await page.route(/youtube/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
  await page.goto('/pt-BR/hubs/hub_seguranca/');
  await page.locator('[data-som-botao]').click();
  await page.getByRole('button', { name: 'Rádio Claude' }).click();
  const quadro = page.locator('[data-som-player] iframe');
  await expect(quadro).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/tRsQsTMvPNg\?/);
  await page.keyboard.press('Escape'); // the panel closes, the player stays on screen
  const caixa = (await quadro.boundingBox())!;
  expect(caixa.width).toBeGreaterThanOrEqual(200);
  expect(caixa.height).toBeGreaterThanOrEqual(200);

  await page.goto('/pt-BR/');
  await expect(page.locator('[data-som-botao]')).toHaveText('Continuar o som');
  await expect(page.locator('[data-som-player] iframe')).toHaveCount(0);
});

test('no Catálogo o Som fica ao lado do Filtros, sem cobrir', async ({ page }) => {
  for (const largura of [1280, 390]) {
    await page.setViewportSize({ width: largura, height: 720 });
    await page.goto('/pt-BR/catalog/');
    const filtros = (await page.locator('[data-catalog-filter-toggle]').boundingBox())!;
    const som = (await page.locator('[data-som-botao]').boundingBox())!;
    expect(som.x + som.width).toBeLessThanOrEqual(filtros.x);
  }
});

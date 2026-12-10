// SPDX-License-Identifier: MIT
// Spec experiencia-por-papel, Requirement 7: the Jornadas page seen as a role.
import { expect, test } from '@playwright/test';

test('ver como papel mostra o que é do papel primeiro e o que vale para todos', async ({ page }) => {
  await page.goto('/pt-BR/journeys/');
  const certs = page.locator('[data-jornadas-secao="certificacoes"] [data-jornadas-item]:visible');
  const total = await certs.count();
  await page.getByRole('button', { name: 'Filtros', exact: true }).click();
  await page.getByLabel('Ver como papel').selectOption('qa');
  await expect(page).toHaveURL(/#papel=qa$/);
  expect(await certs.count()).toBeLessThan(total);
  await expect(certs.first().locator('[data-jornadas-papel="seu"]')).toBeVisible();
  await expect(certs.last().locator('[data-jornadas-papel="geral"]')).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(certs).toHaveCount(total);
});

test('a preferência guardada vale na página e pode ser desligada', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('software-engineering-kit:papel', 'qa'));
  await page.goto('/pt-BR/journeys/');
  await page.getByRole('button', { name: 'Filtros', exact: true }).click();
  const seletor = page.getByLabel('Ver como papel');
  await expect(seletor).toHaveValue('qa');
  await seletor.selectOption('');
  await expect(page).toHaveURL(/#papel=todos$/);
  await expect(page.locator('[data-jornadas-papel]')).toHaveCount(0);
});

test('o topo tem só a busca; categorias mostram um grupo de cada vez; sem autoavaliação', async ({ page }) => {
  await page.goto('/pt-BR/journeys/');
  await expect(page.locator('.area-group')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Autoavaliação' })).toHaveCount(0);
  await expect(page.locator('[data-jornadas-controls] select')).toHaveCount(0);
  await page.getByRole('button', { name: 'Categorias', exact: true }).click();
  await page.locator('[data-grupo="certificacoes"]').click();
  await expect(page).toHaveURL(/#grupo=certificacoes$/);
  await expect(page.locator('[data-jornadas-secao]:visible')).toHaveCount(1);
});

test('os botões flutuantes ficam na janela e os campos cabem no painel', async ({ page }) => {
  await page.goto('/pt-BR/journeys/');
  const filtros = page.getByRole('button', { name: 'Filtros', exact: true });
  await expect(filtros).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Categorias', exact: true })).toBeInViewport();
  await filtros.click();
  const painel = page.locator('[data-painel="filtros"]');
  expect(await painel.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
});

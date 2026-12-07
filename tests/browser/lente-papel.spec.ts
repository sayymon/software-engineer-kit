// SPDX-License-Identifier: MIT
// Role lens on a demand diagram (spec experiencia-por-papel, Requirements 3 and 14).
import { expect, test } from '@playwright/test';

const pronto = '[data-flow-stage][data-rendered="true"]';

test('a lente marca os nós do papel, explica na legenda e "Ver tudo" desliga', async ({ page }) => {
  await page.goto('/pt-BR/flows/bug/#papel=dev');
  await expect(page.locator(pronto)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('.flow-lente__status')).toContainText('Vendo como Dev');
  await expect(page.locator('.flow-lente__legenda')).toContainText('você faz');
  await expect(page.locator('[data-flow-stage] [data-papel-letra="R"]').first()).toBeVisible();
  await expect(page.locator('[data-flow-stage] .flow-selo').first()).toBeVisible();
  await expect(page.locator('[data-flow-stage] [data-papel-letra="R"]').first()).toHaveAttribute('aria-label', /você faz$/);
  await expect(page).toHaveURL(/papel=dev/);
  await page.getByRole('button', { name: 'Ver tudo' }).click();
  await expect(page.locator('.flow-lente')).toBeHidden();
  await expect(page.locator('[data-flow-stage] .flow-selo')).toHaveCount(0);
  await expect(page).not.toHaveURL(/papel=/);
});

test('o papel guardado vale sem URL, muda pela caixa de preferências e segue na troca de demanda', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('software-engineer-kit:papel', 'qa'));
  await page.goto('/pt-BR/flows/bug/');
  await expect(page.locator(pronto)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('.flow-lente__status')).toContainText('QA');
  await expect(page).toHaveURL(/papel=qa/);
  await page.getByRole('button', { name: 'Escolher papéis' }).click();
  await page.locator('[data-prefs] input[value="dev"]').check();
  await expect(page.locator('.flow-lente__status')).toContainText('Dev, QA');
  await page.locator('[data-prefs-fechar]').click();
  await page.locator('[data-flow-select]').selectOption({ label: 'Incidente' });
  await expect(page).toHaveURL(/incidente\/.*papel=dev,qa/);
  await expect(page.locator('.flow-lente__status')).toContainText('Dev, QA');
});

// SPDX-License-Identifier: MIT
// spec fluxo-de-demanda no navegador: palco, rótulos sem id, resumo da raia, mapa da tarefa e as vistas extras.
import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, url: string): Promise<string[]> {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(url);
  await page.locator('[data-flow-stage][data-rendered="true"]').waitFor({ timeout: 60_000 });
  return erros;
}
const dialogo = (page: Page) => page.locator('dialog.flow-modal[open]');
const secao = (page: Page, chave: string) => dialogo(page).locator(`[data-flow-secao="${chave}"]`);

test('a página de demanda está no palco e o nó mostra só o rótulo', async ({ page }) => {
  const erros = await abrir(page, '/pt-BR/flows/feature/#view=raia:feat_lev');
  await expect(page.locator('body')).toHaveClass(/palco-escuro palco-demanda/);
  const no = page.locator('[data-flow-stage] g.node[data-id="feat_lev_t1"]');
  await expect(no).toContainText('Elicitar com as técnicas');
  await expect(no).not.toContainText('feat_lev_t1');
  expect(erros).toEqual([]);
});

test('o resumo da raia acompanha a aba', async ({ page }) => {
  await abrir(page, '/pt-BR/flows/feature/#view=raia:feat_lev');
  const visivel = page.locator('[data-raia-resumo]:not([hidden])');
  await expect(visivel).toHaveCount(1);
  await expect(visivel).toHaveAttribute('data-raia-resumo', 'feat_lev');
  await expect(visivel).toContainText('Quem faz');
  await expect(visivel.locator('a', { hasText: 'Requisitos levantados' })).toBeVisible();
  await page.locator('[role=tab][data-view="geral"]').click();
  await expect(page.locator('[data-raia-resumo]:not([hidden])')).toHaveCount(0);
});

test('o mapa da tarefa liga pergunta, técnica, registro e ferramentas, e as subtarefas viram cartões', async ({ page }) => {
  await abrir(page, '/pt-BR/flows/feature/#view=raia:feat_lev');
  await page.locator('[data-flow-stage] g.node[data-id="feat_lev_t1"]').click();
  const linha = secao(page, 'mapa').locator('tr[data-pergunta="pq_feat_lev_t1_2"]');
  await expect(linha.locator('button[data-flow-item="tecnica"]')).toHaveText('Event Storming');
  await expect(linha.locator('button[data-flow-item="artefato"]')).toHaveText('Requisitos levantados');
  await expect(linha.locator('.flow-mapa__categoria').first()).toBeVisible();
  const cartao = secao(page, 'subtarefas').locator('[data-subtarefa="feat_lev_t1_st7"]');
  await expect(cartao).toContainText('Há dados disponíveis');
  await expect(cartao.locator('a', { hasText: 'PostHog' })).toHaveAttribute('href', /\/tools\/catalog\/posthog\/$/);
  await expect(secao(page, 'subtarefas').locator('[data-subtarefa="feat_lev_t1_st5"]')).toContainText('nenhuma ferramenta');
});

test('Por papel na aba da raia e Linha da demanda na visão geral', async ({ page }) => {
  await abrir(page, '/pt-BR/flows/bug/');
  const vista = page.locator('[data-flow-vista]');
  await expect(vista.locator('h3')).toHaveText('Por papel');
  await expect(vista.locator('[data-flow-vista-desenho] svg')).toHaveCount(1, { timeout: 30_000 });
  await page.locator('[role=tab][data-view="geral"]').click();
  await expect(vista.locator('h3')).toHaveText(['Linha da demanda', 'Estratégia de branch']);
  await expect(vista.locator('[data-flow-vista-desenho] svg')).toHaveCount(2, { timeout: 30_000 });
  await expect(vista.locator('figure').nth(1)).toContainText('fix/boleto-vencido');
  await page.locator('[role=tab][data-view="completo"]').click();
  await expect(vista).toBeHidden();
});

test('sem rolagem horizontal em 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await abrir(page, '/pt-BR/flows/feature/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('as tarefas com diagrama próprio o desenham no painel', async ({ page }) => {
  for (const [url, id, tipo, titulo] of [
    ['/pt-BR/flows/bug/#view=raia:bug_cor', 'bug_cor_t1', 'ishikawa', 'Causa raiz (espinha de peixe)'],
    ['/pt-BR/flows/feature/#view=raia:feat_lev', 'feat_lev_t1', 'cynefin', 'Contexto (Cynefin)'],
  ]) {
    await abrir(page, url);
    await page.locator(`[data-flow-stage] g.node[data-id="${id}"]`).click();
    await expect(secao(page, 'diagrama').locator('h3')).toHaveText(titulo);
    await expect(secao(page, 'diagrama').locator(`[data-flow-diagrama-tarefa="${tipo}"][data-rendered="true"] svg`)).toHaveCount(1, { timeout: 30_000 });
    await page.keyboard.press('Escape');
  }
});

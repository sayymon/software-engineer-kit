// SPDX-License-Identifier: MIT
// Busca do kit (correcoes-da-avaliacao, lote busca). D09: consulta sem palavra correspondente não traz resultado.
// D10: a palavra inteira vem antes do prefixo, e só prefixo vira aviso. As 20 consultas de referência ficam aqui.
import { expect, test, type Page } from '@playwright/test';

async function buscar(page: Page, q: string) {
  await page.goto(`/pt-BR/search/?q=${encodeURIComponent(q)}`);
  const status = page.locator('#search-status');
  await expect(status).toHaveAttribute('data-casamento', /.+/);
  return {
    casamento: await status.getAttribute('data-casamento'),
    texto: (await status.textContent()) ?? '',
    titulos: await page.locator('#search-results li > a').evaluateAll((as) => as.map((a) => a.textContent ?? '')),
  };
}

const SEM_RESPOSTA = ['xyzzyqwe', 'qwrtzplk', 'zzkvbnmq', 'plokijuhzz', 'vvbnxcqw', 'jjqqwwee', 'kxzqpv', 'wqzxkj', 'bnmzxcqwer', 'qqzzhhkk'];

const COM_RESPOSTA: Array<[string, string]> = [
  ['Kubernetes', 'Kubernetes'],
  ['Stryker', 'Stryker'],
  ['Fila', 'Fila'],
  ['Grok', 'Grok'],
  ['ReAct', 'ReAct'],
  ['teste de mutação', 'Teste de mutação'],
  ['post-mortem', 'Post-mortem blameless'],
  ['PI Planning', 'PI Planning'],
  ['Raciocínio', 'Raciocínio'],
  ['contract testing', 'Contract testing'],
];

test('consultas sem palavra correspondente dizem "Nenhum resultado" (D09)', async ({ page }) => {
  for (const q of SEM_RESPOSTA) {
    const r = await buscar(page, q);
    expect(r, q).toMatchObject({ casamento: 'nenhum', titulos: [] });
    expect(r.texto).toBe('Nenhum resultado.');
  }
});

test('consultas com resposta trazem a página esperada entre as 3 primeiras', async ({ page }) => {
  for (const [q, titulo] of COM_RESPOSTA) {
    const r = await buscar(page, q);
    expect(r.casamento, q).toBe('inteiro');
    expect(r.titulos.slice(0, 3), q).toContain(titulo);
  }
});

test('só prefixo vira aviso, e a palavra inteira vem antes do prefixo (D10)', async ({ page }) => {
  const raci = await buscar(page, 'RACI');
  expect(raci.casamento).toBe('prefixo');
  expect(raci.texto).toContain('Nenhuma página tem a palavra "RACI" inteira');
  const gate = await buscar(page, 'gate');
  expect(gate.casamento).toBe('inteiro');
  expect(gate.titulos[0]).not.toMatch(/gateway/i);
});

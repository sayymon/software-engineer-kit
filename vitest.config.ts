// SPDX-License-Identifier: MIT
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Vários testes leem o repositório real e rodam a CLI em subprocesso.
// Com a suíte inteira em paralelo, o padrão de 5s estoura sem defeito real.
// KIT_TEST_TIMEOUT (ms) estende o limite numa máquina lenta; a CI fica no padrão.
const limite = Number(process.env.KIT_TEST_TIMEOUT) || 30_000;

export default defineConfig({
  resolve: {
    alias: {
      '@lib': fileURLToPath(new URL('./lib', import.meta.url)),
    },
  },
  test: {
    include: ['tests/**/*.test.ts', 'private/tests/**/*.test.ts'],
    exclude: ['node_modules/**', 'tests/browser/**'],
    environment: 'node',
    // Warms the parse cache of the content once before the workers (spec cache-de-conteudo).
    globalSetup: ['tests/setup/aquecer-conteudo.ts'],
    testTimeout: limite,
    hookTimeout: limite,
  },
});

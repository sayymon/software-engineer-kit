// SPDX-License-Identifier: MIT
// Browser tests against the static build (site/dist). Not part of `npm test` (vitest); run with `npm run test:browser`.
import { createHash } from 'node:crypto';
import { defineConfig } from '@playwright/test';

// Worktrees isolate files, not ports: each checkout gets its own port (4400-5399, from its folder) and never reuses a
// server it did not start, so a run can not silently test the site/dist of another checkout. KIT_TEST_PORT overrides it.
const folder = createHash('sha256').update(import.meta.dirname).digest().readUInt16BE(0);
const port = Number(process.env.KIT_TEST_PORT) || 4400 + (folder % 1000);
export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '**/*.spec.ts',
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${port}`, browserName: 'chromium' },
  webServer: {
    command: `npx tsx tests/browser/serve.ts ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
  },
});

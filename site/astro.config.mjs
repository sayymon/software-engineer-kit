// SPDX-License-Identifier: MIT
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
process.env.KIT_ROOT ??= repoRoot.replace(/\/$/, '');

const base = process.env.SITE_BASE && process.env.SITE_BASE !== '/' ? process.env.SITE_BASE.replace(/\/$/, '') : '/';
// The published URL comes from SITE_URL (the repository variable in pr.yml and release.yml). A local build without it
// uses the preview address, so no build carries an old host as default.
const site = process.env.SITE_URL || 'http://localhost:4321';
const outDir = process.env.KIT_OUT_DIR ? fileURLToPath(new URL(process.env.KIT_OUT_DIR, import.meta.url)) : fileURLToPath(new URL('./dist', import.meta.url));

export default defineConfig({
  output: 'static',
  site,
  base,
  outDir,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  i18n: {
    locales: ['pt-BR', 'en'],
    defaultLocale: 'pt-BR',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  vite: {
    resolve: { alias: { '@lib': fileURLToPath(new URL('../lib', import.meta.url)) } },
    logLevel: 'warn',
  },
});

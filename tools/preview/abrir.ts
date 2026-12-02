// SPDX-License-Identifier: MIT
// npm run preview [-- --port <n> --host <h>] and npm run preview:stop.
// Astro 7 runs the preview server in a background process that resolves a relative --root from another folder and
// exits before becoming ready (DT-03). Passing the absolute site root fixes it on every platform.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const comando = args[0] === 'stop' ? ['preview', 'stop'] : ['preview', ...args];
const r = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), ...comando, '--root', join(root, 'site')], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, KIT_ROOT: process.env.KIT_ROOT ?? root.replace(/\/$/, '') },
});
process.exit(r.status ?? 1);

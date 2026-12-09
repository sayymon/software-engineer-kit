// SPDX-License-Identifier: MIT
// Shared fixture: the real content, loaded once per test file.
import { fileURLToPath } from 'node:url';
import { loadContent } from '@lib/kit';
import { SiteIndex } from '@lib/kit';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const index = new SiteIndex('pt-BR', loadContent(`${root}content`, 'pt-BR').entities);

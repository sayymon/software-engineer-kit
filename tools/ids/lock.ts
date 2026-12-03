// SPDX-License-Identifier: MIT
// npm run ids:lock: appends to content/ids.lock.json every entity id and guide step id that is not frozen yet (spec
// arquitetura-e-organizacao, task 1.6). It never removes an id; the ids-lock check of `npm run validate` fails until
// new ids are locked, so a new note and its lock entry land in the same change.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appendToLock, type IdLock, unlockedIds } from '@lib/common/ids';
import { idsAtuais } from '../validate/checks/ids-lock';
import { createContext } from '../validate/context';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ctx = createContext(root);
const arquivo = join(ctx.contentRoot, 'ids.lock.json');
const lock = JSON.parse(readFileSync(arquivo, 'utf8')) as IdLock;
const atuais = idsAtuais(ctx.source().entities);
const novos = unlockedIds(lock, atuais);
const proximo = appendToLock(lock, atuais);
const texto = `${JSON.stringify(proximo, null, 2)}\n`;
if (texto === readFileSync(arquivo, 'utf8')) {
  console.log('ids:lock: nada a acrescentar');
} else {
  writeFileSync(arquivo, texto);
  for (const p of novos) console.log(`+ ${p.id}`);
  console.log(`ids:lock: ${novos.length} id(s) acrescentado(s)${novos.length === 0 ? ' (só a ordem mudou)' : ''}`);
}

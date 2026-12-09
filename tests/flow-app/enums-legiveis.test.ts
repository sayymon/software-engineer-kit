// SPDX-License-Identifier: MIT
// Spec correcoes-da-avaliacao, D23: enum values show their label, in both languages, never the raw value.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import en from '../../site/src/common/i18n/en.json';
import pt from '../../site/src/common/i18n/pt-BR.json';
import { ROTULOS_TIPO, TIPOS, TIPOS_LEGADOS } from '@lib/flows/guide';
import { guideDir, loadGuideDoc } from '@lib/flows/guide';

const root = fileURLToPath(new URL('../../', import.meta.url));
const doc = loadGuideDoc(guideDir(`${root}content`));
const tem = (campo: string, valor: string) => `v.${campo}.${valor}` in pt && `v.${campo}.${valor}` in en;

describe('rótulos dos enums (D23)', () => {
  it('every artifact tipo and subtipo used by the guide has a label in pt-BR and en', () => {
    const faltam: string[] = [];
    for (const a of doc.artefatos ?? []) {
      if (!tem('artefato_tipo', a.tipo)) faltam.push(`tipo ${a.tipo}`);
      if (a.subtipo && !tem('subtipo', a.subtipo)) faltam.push(`subtipo ${a.subtipo}`);
    }
    expect([...new Set(faltam)]).toEqual([]);
  });

  it('every role, variable and tipo label exists', () => {
    for (const p of doc.papeis ?? []) if (p.atuacao_de_agente) expect(tem('atuacao_de_agente', p.atuacao_de_agente), p.id).toBe(true);
    for (const v of doc.variaveis ?? []) expect(tem('variavel_tipo', v.tipo), v.id).toBe(true);
    for (const t of [...TIPOS, ...TIPOS_LEGADOS]) {
      expect(tem('artefato_tipo', t), t).toBe(true);
      expect(ROTULOS_TIPO[t], t).toBeTruthy();
    }
  });
});

// correcoes-da-avaliacao D02: the familia of a pattern and of a data structure shows its label, never the raw value.
import { EstruturaDeDados, Padrao } from '@lib/catalog/schema/fundamentals';

describe('rótulos de família (D02)', () => {
  it('every familia value of a pattern and of a data structure has a label in pt-BR and en', () => {
    const valores = [...Padrao.shape.familia.options, ...EstruturaDeDados.shape.familia.options];
    expect(valores.filter((v) => !tem('familia', v))).toEqual([]);
  });
});

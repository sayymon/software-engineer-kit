// SPDX-License-Identifier: MIT
// correcoes-da-avaliacao D05: o texto do guia cita o rótulo do nó entre «», nunca o id nem o valor de retorno.
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadGuideDoc, type GuideDoc } from '@lib/flows/guide';
import { citacoesDeId } from '../../tools/validate/checks/flows';

const doc = (v: unknown) => v as GuideDoc;

describe('citacoesDeId', () => {
  it('acha id de nó, valor de retorno e palavra com sublinhado entre «»', () => {
    const d = doc({
      decisoes: [
        { id: 'bug_rep_e1', retorno: 'reproduzido', rotulo: 'Reproduzido' },
        { id: 'bug_orq_c1', rotulo: 'Reproduzir' },
      ],
      playbooks: [{ id: 'pb_bug_orq_c1', exemplo: '«reproduzido» leva a «bug_orq_c1»; «nao_reproduzido» fecha.' }],
    });
    expect(citacoesDeId(d)).toEqual(['playbooks[0].exemplo: «reproduzido»', 'playbooks[0].exemplo: «bug_orq_c1»', 'playbooks[0].exemplo: «nao_reproduzido»']);
  });
  it('aceita rótulos e palavras comuns entre «»', () => {
    const d = doc({ decisoes: [{ id: 'x_e1', retorno: 'aprovado' }], playbooks: [{ exemplo: '«Aprovado» leva a «sim»; classifique como «agente».' }] });
    expect(citacoesDeId(d)).toEqual([]);
  });
  it('o guia real não cita id cru', () => {
    expect(citacoesDeId(loadGuideDoc(join(__dirname, '../../content/guide')))).toEqual([]);
  });
});

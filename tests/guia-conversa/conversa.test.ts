// SPDX-License-Identifier: MIT
// Acceptance criteria of spec autoavaliacao-com-ia-local, from the owner's own conversations. Hand-written fixture.
import { describe, expect, it } from 'vitest';
import type { ItemDoGuia } from '@lib/common/guia/busca';
import { type Estado, type Parte, responder } from '@lib/common/guia/conversa';
import { type Intencao, ordenarIntencoes, perguntaCerta } from '@lib/common/guia/entender';
import { lerPerfil } from '@lib/common/guia/perfil';

const item = (id: string, tipo: string, nome: string, resto: Partial<ItemDoGuia> = {}): ItemDoGuia => ({
  id,
  tipo,
  nome,
  url: `/pt-BR/${id}/`,
  resumo: '',
  categorias: [],
  papeis: [],
  grupos: [],
  ref: 0,
  ...resto,
});
const indice = [
  item('chore', 'demanda', 'Tarefa operacional (chore)', { resumo: 'Manutenção de rotina.' }),
  item('projeto', 'demanda', 'Projeto', { resumo: 'Um esforço com começo e fim.' }),
  item('jornada_ciclo_ia', 'jornada', 'Ciclo de desenvolvimento com IA'),
  item('jornada_staff', 'jornada', 'De executor a referência'),
  item('competencia_era_ia', 'competencia', 'Era IA'),
  item('criar_agente', 'guia-pratico', 'Como criar um agente', { ref: 3 }),
  item('claude_code', 'ferramenta', 'Claude Code', { categorias: ['agente_codigo'], ref: 9 }),
  item('strategy', 'padrao', 'Strategy', { grupos: ['gof'] }),
  item('saga', 'padrao', 'Saga'),
];

const ids = (partes: Parte[]): string[] => partes.flatMap((p) => (p.parte === 'itens' ? p.itens.map((i) => i.id) : []));
const chaves = (partes: Parte[]): string[] => partes.flatMap((p) => (p.parte === 'texto' ? [p.chave] : []));
const falar = (fala: string, estado: Estado = { perfil: {} }, classificar?: () => Promise<{ ordem: Intencao[]; folga: number }>) =>
  responder(fala, estado, { indice, classificar });

describe('perguntas com resposta certa', () => {
  it.each([
    ['o que vc sabe fazer ?', 'guia.ajuda'],
    ['Olá o que vc sabe fazer ?', 'guia.ajuda'],
    ['quem criou o Kit aqui esse cara deve manjar muito em ? qual o nome ?', 'guia.autoria'],
    ['Vlw !!! vc salva algo meu em algum lugar ?', 'guia.privacidade'],
    ['o kit tem MCP?', 'guia.mcp'],
    ['catalogo', 'guia.catalogo'],
  ])('%s', async (fala, chave) => {
    expect(chaves((await falar(fala)).partes)).toEqual([chave]);
  });

  it('uma frase comum não é pergunta certa', () => {
    expect(perguntaCerta('salvamos os arquivos no repositório do time')).toBeUndefined();
  });
});

describe('critérios das conversas do dono', () => {
  it('quem está perdido recebe um caminho em ordem: jornada, guias e só depois ferramentas', async () => {
    const r = await falar('Sou Staff Engineer estou estudando AI mas ainda me sinto perdido, o que recomenda eu estudar ?');
    expect(chaves(r.partes)).toEqual(['guia.acolhe']);
    expect(ids(r.partes)).toEqual(['jornada_ciclo_ia', 'criar_agente', 'claude_code']);
    expect(r.estado.perfil).toEqual({ role: 'dev', level: 'staff' });
  });

  it('tocar um projeto mostra o fluxo e, com IA, a jornada', async () => {
    expect(ids((await falar('como eu toco um projeto usando AI ?')).partes)).toEqual(['projeto', 'jornada_ciclo_ia']);
  });

  it('não repete a mesma lista duas vezes seguidas', async () => {
    const primeira = await falar('como eu toco um projeto?');
    const segunda = await falar('e como eu toco um projeto?', primeira.estado);
    expect(chaves(segunda.partes)).toEqual(['guia.ja_mostrei']);
  });

  it('"o que é um chore?" mostra a nota com a descrição', async () => {
    expect(ids((await falar('o que é um chore ?')).partes)).toEqual(['chore']);
  });

  it('medo de demissão não recebe promessa e ganha um caminho', async () => {
    const r = await falar('como me manter relevante e não ser demitido?');
    expect(chaves(r.partes)).toEqual(['guia.carreira']);
    expect(ids(r.partes)).toContain('jornada_staff');
  });

  it('GoF traz só os padrões do GoF', async () => {
    expect(ids((await falar('queria saber dos Design Patters tipo do GOf sabe')).partes)).toEqual(['strategy']);
  });

  it('"tem de IA?" continua o tipo pedido antes', async () => {
    const guias = await falar('guias práticos');
    expect(ids((await falar('Tem de IA ?', { ...guias.estado, ultima: '' })).partes)).toEqual(['criar_agente']);
  });

  it('pede novidades: avisa que a área não existe', async () => {
    expect(chaves((await falar('o que há de novo em ferramentas de IA?')).partes)).toEqual(['guia.sem_novidades']);
  });

  it('em dúvida pergunta; seguro e fora do kit diz que não sabe; sem classificador oferece o menu', async () => {
    const duvida = await falar('hum', undefined, async () => ({ ordem: ['catalogo', 'ajuda', 'responder'], folga: 0.001 }));
    expect(chaves(duvida.partes)).toEqual(['guia.confirmar']);
    const fora = await falar('me passa uma receita', undefined, async () => ({ ordem: ['fora_do_escopo', 'ajuda'], folga: 0.2 }));
    expect(chaves(fora.partes)).toEqual(['guia.fora']);
    expect(chaves((await falar('hum')).partes)).toEqual(['guia.nao_entendi']);
  });
});

describe('peças', () => {
  it('o perfil só muda quando a pessoa fala de si', () => {
    expect(lerPerfil('quero aprender testes')).toEqual({});
    expect(lerPerfil('sou QA pleno', { level: 'senior' })).toEqual({ role: 'qa', level: 'senior' });
  });

  it('ordena as intenções pela semelhança com os exemplos', () => {
    expect(ordenarIntencoes([1, 0], { ajuda: [[1, 0]], catalogo: [[0, 1]] })).toEqual({ ordem: ['ajuda', 'catalogo'], folga: 1 });
  });
});

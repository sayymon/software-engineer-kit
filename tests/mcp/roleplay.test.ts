// SPDX-License-Identifier: MIT
// Ferramenta roleplay e prompts do sek-mcp (spec servidor-mcp, tarefa 11) pelo protocolo, contra o GitHub falso: rito com
// pauta, papéis e armadilha; conversa com as perguntas do papel ordenadas pelo tema e o degrau de carreira; entrevista no
// formato de seleção do cargo, em empresa fictícia e estável por segmento e porte; prompts que levam o modelo à ferramenta.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Cache } from '../../mcp/src/cache';
import { fictitiousCompany, SEGMENTS } from '../../mcp/src/roleplay';
import { createServer } from '../../mcp/src/server';
import { GUIA_MINIMO, GithubFalso } from './github-falso';

const RETRO = {
  id: 'rito_retrospectiva',
  name: 'Retrospectiva',
  level: 'time',
  goal: 'Escolher poucas ações de melhoria.',
  cadence: 'Fim da iteração',
  duration: 'Até 1 hora',
  facilitator: 'gerente_de_engenharia',
  support: ['tech_lead'],
  consulted: ['dev', 'qa'],
  informed: [],
  premises: ['Ambiente seguro'],
  expected: ['No máximo três ações, cada uma com dono'],
  avoid: ['Lista longa de ações que ninguém faz'],
  outputs: ['acoes_de_melhoria'],
  techniques: ['tec_retrospectiva'],
  questions: ['A ação anterior funcionou?'],
  example: 'Ação: testes de contrato no pipeline.',
};

const STAR = {
  id: 'entrevista_comportamental',
  name: 'Entrevista comportamental',
  description: 'Histórias STAR',
  mode: 'conversa',
  format: 'Conte uma vez em que',
  duration: '45 minutos',
  assesses: ['Como resolve conflitos', 'Resultados medidos'],
  prepare: ['Monte seis histórias'],
  examples: [],
  pitfalls: ['Histórias genéricas'],
};
const TECNICA = { ...STAR, id: 'entrevista_tecnica', name: 'Entrevista técnica', examples: ['Explique um índice de banco'], assesses: ['Fundamentos'] };

const FLUXO_BUG = {
  id: 'bug',
  nome: 'Bug',
  nos: [{ id: 'bug_rep_t1', raci: { R: ['qa'], A: [] } }],
  perguntas: {
    pq_bug_rep_t1_1: { texto: 'Quais passos levam à falha?' },
    pq_bug_rep_t1_2: { texto: 'O bug voltou depois da correção anterior?' },
  },
};
const FLUXO_UNIDADE = {
  id: 'criacao_de_unidade',
  nome: 'Criação de unidade',
  nos: [{ id: 'cun_t1', raci: { R: ['gerente_de_engenharia'], A: [] } }],
  perguntas: { pq_cun_t1_1: { texto: 'Que tipo de unidade, e com quanta autonomia?' } },
};

let raiz: string;
let github: GithubFalso;
let cliente: Client;

async function jogar(args: Record<string, unknown>) {
  const r = await cliente.callTool({ name: 'roleplay', arguments: { locale: 'pt-BR', ...args } });
  return (r.content as { text: string }[])[0].text;
}

beforeAll(async () => {
  raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
  github = new GithubFalso([
    {
      tag: 'v1.0.0',
      notas: [],
      fluxos: { bug: FLUXO_BUG, criacao_de_unidade: FLUXO_UNIDADE },
      itens: [
        { id: 'acoes_de_melhoria', type: 'artefato', name: 'Ações de melhoria', url: '/flows/artefatos/acoes_de_melhoria/' },
        { id: 'engenheiro_de_software', type: 'cargo', name: 'Engenheiro de software', url: '/journeys/cargos/engenheiro_de_software/' },
      ],
      guia: {
        roles: [
          ...GUIA_MINIMO.roles,
          { id: 'tech_lead', name: 'Tech Lead', description: 'Lidera o técnico', responsibilities: [], agent: 'execucao' },
          {
            id: 'gerente_de_engenharia',
            name: 'Gerente de engenharia',
            description: 'Cuida das pessoas.',
            responsibilities: ['Equilibrar capacidade'],
            agent: 'nao',
          },
        ],
        rites: [RETRO],
        selectionStages: [STAR, TECNICA],
        positions: [{ ...GUIA_MINIMO.positions[0], selection: ['entrevista_tecnica', 'entrevista_comportamental'] }],
        techniques: [
          {
            id: 'tec_retrospectiva',
            name: 'Retrospectiva estruturada',
            description: '',
            whenToUse: [],
            whenToAvoid: [],
            example: '',
            howToApply: [],
            expectedResult: '',
          },
        ],
      },
    },
  ]);
  const servidor = createServer(new Cache(raiz), { noStarHint: true }, await github.iniciar());
  const [a, b] = InMemoryTransport.createLinkedPair();
  cliente = new Client({ name: 'teste', version: '0.0.0' });
  await Promise.all([servidor.connect(b), cliente.connect(a)]);
});
afterAll(async () => {
  await cliente.close();
  await github.parar();
  rmSync(raiz, { recursive: true, force: true });
});

describe('rito', () => {
  it('pauta, quem o modelo faz, perguntas, saídas, armadilha e critérios, por id ou nome', async () => {
    const r = await jogar({ mode: 'rite', rite: 'retrospectiva', user_role: 'dev' });
    expect(r).toMatch(/^# Rite: Retrospectiva \(time, Fim da iteração, Até 1 hora\)/);
    expect(r).toContain('You play Gerente de engenharia, Tech Lead, QA; the user plays Dev.');
    expect(r).toContain('2. Bring this question into the meeting through the persona: A ação anterior funcionou?');
    expect(r).toContain('3. Close with the outputs: [Ações de melhoria](https://exemplo.dev/kit/pt-BR/flows/artefatos/acoes_de_melhoria/).');
    expect(r).toContain('Slip in, once, one of the traps of this rite and see if the user notices: Lista longa de ações que ninguém faz.');
    expect(r).toContain('## Feedback criteria\n- No máximo três ações, cada uma com dono\n- Techniques: Retrospectiva estruturada');
    expect(await jogar({ mode: 'rite', rite: 'rito_retrospectiva' })).toContain('the user plays their own role (ask which one first)');
    expect(await jogar({ mode: 'rite', rite: 'daily' })).toContain('The kit has no rite "daily". Rites: rito_retrospectiva (Retrospectiva).');
  });
});

describe('conversa', () => {
  it('perguntas do papel no kit, só as do tema sem demanda; com demanda, todas da demanda', async () => {
    const tema = await jogar({ mode: 'conversation', role: 'qa', topic: 'o bug voltou em produção' });
    expect(tema).toContain('   - O bug voltou depois da correção anterior?');
    expect(tema).not.toContain('Quais passos levam à falha?');
    const demanda = await jogar({ mode: 'conversation', role: 'qa', topic: 'o bug voltou em produção', demand: 'bug' });
    expect(demanda).toContain('   - O bug voltou depois da correção anterior?\n   - Quais passos levam à falha?');
  });

  it('gerente sobre promoção: sem pergunta fora do tema, com o degrau do perfil e o próximo nível', async () => {
    await cliente.callTool({ name: 'profile', arguments: { action: 'set', position: 'engenheiro_de_software', level: 'pleno' } });
    const r = await jogar({ mode: 'conversation', role: 'gerente_de_engenharia', topic: 'quero pedir promoção para sênior' });
    expect(r).not.toContain('unidade');
    expect(r).toContain('2. Ask what this role needs to decide or to do its part, from the responsibilities above.');
    expect(r).toContain('The user is Engenheiro de software, pleno in the kit: Ponta a ponta');
    expect(r).toContain('Next step in the kit: Engenheiro de software, senior: Decide pela área. Ask for evidence of that scope, not of effort.');
    await cliente.callTool({ name: 'profile', arguments: { action: 'clear' } });
  });

  it('papel que não existe lista os papéis', async () => {
    expect(await jogar({ mode: 'conversation', role: 'cto', topic: 'orçamento' })).toContain('The kit has no role "cto".');
  });
});

describe('entrevista', () => {
  it('etapa do cargo, nível, empresa fictícia por segmento e porte, armadilhas e critérios', async () => {
    const r = await jogar({
      mode: 'interview',
      position: 'engenheiro_de_software',
      level: 'senior',
      stage: 'entrevista_tecnica',
      segment: 'saude',
      size: 'grande',
    });
    const empresa = fictitiousCompany('engenheiro_de_software/saude/grande', 'saude', 'pt-BR');
    expect(empresa).toMatch(/ Saúde$/);
    expect(r).toContain(`You interview for ${empresa}, a fictitious company in health care: a large company`);
    expect(r).toContain('If the name matches a real company, it is a coincidence; rename it.');
    expect(r).toContain('The level expects: Decide pela área (scope: area; competence: avancado).');
    expect(r).toContain('2. Use or adapt to the company: Explique um índice de banco');
    expect(r).toContain('- Other stages for this position: entrevista_comportamental; offer one at the end.');
    expect(r).toContain('## Feedback criteria (what this stage assesses)\n- Fundamentos');
    expect(
      await jogar({ mode: 'interview', position: 'engenheiro_de_software', level: 'senior', stage: 'entrevista_tecnica', segment: 'saude', size: 'grande' }),
    ).toBe(r);
  });

  it('etapa sem exemplos usa o que ela avalia; etapa fora do cargo e nível inexistente são recusados', async () => {
    const r = await jogar({ mode: 'interview', position: 'engenheiro_de_software', stage: 'entrevista_comportamental' });
    expect(r).toContain('2. Ask a question about: Como resolve conflitos\n3. Ask a question about: Resultados medidos\n4. Follow up');
    expect(await jogar({ mode: 'interview', position: 'engenheiro_de_software', stage: 'system_design' })).toContain(
      'is not selected with "system_design" in the kit; stages: entrevista_tecnica, entrevista_comportamental.',
    );
    expect(await jogar({ mode: 'interview', position: 'engenheiro_de_software', level: 'staff' })).toContain(
      'has no level "staff"; levels: junior, pleno, senior.',
    );
  });

  it('nome da empresa vem de raízes inventadas mais a palavra do segmento, estável e diferente por segmento', () => {
    for (const s of Object.keys(SEGMENTS) as (keyof typeof SEGMENTS)[]) {
      const a = fictitiousCompany(`x/${s}`, s, 'en');
      expect(a).toBe(fictitiousCompany(`x/${s}`, s, 'en'));
      expect(a.endsWith(SEGMENTS[s].en)).toBe(true);
    }
  });
});

describe('prompts', () => {
  it('os três prompts aparecem e pedem ao modelo que chame a ferramenta com os argumentos', async () => {
    const { prompts } = await cliente.listPrompts();
    expect(prompts.map((p) => p.name).sort()).toEqual(['mock_interview', 'simulate_conversation', 'simulate_rite']);
    const p = await cliente.getPrompt({ name: 'simulate_conversation', arguments: { role: 'qa', topic: 'bug em produção' } });
    expect((p.messages[0].content as { text: string }).text).toContain(
      'Call the sek-mcp tool roleplay with mode conversation, role "qa", topic "bug em produção"',
    );
    const e = await cliente.getPrompt({ name: 'mock_interview', arguments: { stage: 'system_design' } });
    expect((e.messages[0].content as { text: string }).text).toContain('mode interview, stage "system_design"');
  });
});

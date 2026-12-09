// SPDX-License-Identifier: MIT
// Ferramenta assess do sek-mcp (spec servidor-mcp, tarefa 12) pelo protocolo, contra o GitHub falso: perguntas por nível
// tiradas da nota (front matter, seções técnicas, casos de uso), da técnica do guia ou da área de competência; fluxo que sobe
// de nível com 75% e para no primeiro nível não alcançado; revisão depois de erro; resultado comparado com o esperado do
// cargo e nível do perfil; só os veredictos ficam no assessments.json local.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Cache } from '../../mcp/src/cache';
import { createServer } from '../../mcp/src/server';
import { dataOf } from '../../mcp/src/tools/result';
import { GUIA_MINIMO, GithubFalso } from './github-falso';

const CQRS = `---
id: cqrs
tipo: padrao
nome: CQRS
exemplo: Comandos gravam pedidos e uma projeção alimenta a busca.
quando_usar:
  - Leituras muito mais frequentes que escritas
  - Telas de consulta agregadas
quando_evitar:
  - CRUD simples
---
# CQRS

## Trade-offs
Consistência eventual entre o modelo de escrita e o de leitura, em troca de escala independente.

## Relacionamentos
- [[saga]]
`;

const KUBE = `---
id: kubernetes
tipo: ferramenta
nome: Kubernetes
---
# Kubernetes
## Descrição
Orquestrador de containers em produção.
## Quando Utilizar
- Referência da faixa melhor custo-benefício em [[containers|Containers]].
- Escolha para o melhor equilíbrio entre custo, capacidade e esforço de adoção.
### Quando NÃO utilizar
- Quando o orçamento precisa ser zero ou o requisito é o máximo de recursos corporativos.
## Alternativas
- [[podman|Podman]]
- K3s
## Custo e Contratação
- Gratuito
`;

let raiz: string;
let github: GithubFalso;
let cliente: Client;

type Resposta = {
  erro: boolean;
  texto: string;
  dados: Record<string, unknown> & { session?: string; question?: { id: string; prompt: string; expected: string[] } };
};
async function assess(args: Record<string, unknown>): Promise<Resposta> {
  // Sem mode, o start dos testes recomeça; os testes de retomada passam o mode.
  const padrao = args.action === 'start' ? { mode: 'restart' } : {};
  const r = await cliente.callTool({ name: 'assess', arguments: { locale: 'pt-BR', ...padrao, ...args } });
  return {
    erro: r.isError === true,
    texto: (r.content as { text: string }[]).map((c) => c.text).join('\n'),
    dados: dataOf(r) as Resposta['dados'],
  };
}

/** Responde a avaliação inteira com os veredictos dados, na ordem; devolve as perguntas feitas e a última resposta. */
async function responder(subject: string, veredictos: string[]) {
  let r = await assess({ action: 'start', subject });
  const session = r.dados.session as string;
  const perguntas: string[] = [];
  for (const verdict of veredictos) {
    const q = r.dados.question;
    if (!q) break;
    perguntas.push(q.id);
    r = await assess({ action: 'answer', session, question: q.id, verdict });
  }
  return { session, perguntas, ultima: r };
}

beforeAll(async () => {
  raiz = mkdtempSync(join(tmpdir(), 'sek-mcp-'));
  github = new GithubFalso([
    {
      tag: 'v1.0.0',
      notas: [
        {
          id: 'cqrs',
          source: 'content/pt-BR/fundamentals/patterns/cqrs.md',
          local: 'fundamentals/patterns/cqrs.md',
          texto: CQRS,
          nome: 'CQRS',
          descricao: 'Separa o modelo de escrita do modelo de leitura.',
        },
        { id: 'kubernetes', source: 'content/pt-BR/tools/catalog/kubernetes.md', local: 'tools/catalog/kubernetes.md', texto: KUBE, nome: 'Kubernetes' },
      ],
      itens: [
        {
          id: 'entregar_b2b',
          type: 'caso-de-uso',
          name: 'Entregar produto B2B',
          description: 'Pipeline, containers e feature flags',
          url: '/tools/use-cases/entregar_b2b/',
        },
        {
          id: 'telemetria',
          type: 'caso-de-uso',
          name: 'Telemetria em escala',
          description: 'Eventos de rede em tempo real',
          url: '/tools/use-cases/telemetria/',
        },
        { id: 'tec_runbook', type: 'tecnica', name: 'Runbook', description: 'Passo a passo testado', url: '/fundamentals/techniques/tec_runbook/' },
        { id: 'competencia_fundamentos', type: 'competencia', name: 'Fundamentos', url: '/journeys/competencia_fundamentos/' },
      ],
      relacoes: [
        { source: 'kubernetes', target: 'entregar_b2b', kind: 'casosDeUso' },
        { source: 'kubernetes', target: 'telemetria', kind: 'casosDeUso' },
      ],
      guia: {
        techniques: [
          {
            id: 'tec_runbook',
            name: 'Runbook',
            description: 'Passo a passo curto e testado para um sintoma conhecido.',
            whenToUse: ['Sintomas que se repetem'],
            whenToAvoid: ['Problemas inéditos'],
            example: 'Runbook do checkout.',
            howToApply: ['Escrever o diagnóstico', 'Testar num ensaio'],
            expectedResult: 'Plantão resolve sem depender de quem sabe de cabeça.',
          },
          {
            id: 'tec_sem_avancado',
            name: 'Sem avançado',
            description: 'Técnica que o kit só descreve até o intermediário.',
            whenToUse: ['Quando há regressão'],
            whenToAvoid: ['Protótipo descartável'],
            example: 'Suíte de regressão do checkout.',
            howToApply: [],
            expectedResult: '',
          },
        ],
        competencies: [
          {
            id: 'competencia_fundamentos',
            name: 'Fundamentos',
            halfLife: '10+ anos',
            study: 'Estude devagar e fundo.',
            items: [
              { name: 'Git', detail: 'Rebase, bisect' },
              { name: 'Testes', detail: 'Unidade, integração' },
              { name: 'CQRS', detail: 'Separar leitura e escrita' },
            ],
          },
        ],
        selfAssessment: [{ area: 'Fundamentos', items: ['Uso Git com confiança'] }],
        checklist: [{ id: 'amb.um_comando', domain: 'ambiente local', title: 'Um comando', check: 'Roda do clone limpo', level: 'essencial' }],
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

describe('o que chega ao modelo', () => {
  // Regressão de 2026-12-08: com structuredContent na resposta, o Claude Code mostrou ao modelo só os dados e perdeu o texto.
  it('nenhuma ferramenta manda structuredContent; o texto leva sessão, id da pergunta e a pergunta', async () => {
    const chamadas: [string, Record<string, unknown>][] = [
      ['search', { query: 'cqrs' }],
      ['read_note', { id: 'cqrs' }],
      ['get_relations', { id: 'kubernetes' }],
      ['profile', { action: 'get' }],
      ['suggest', { kind: 'fix', title: 'Ajuste no CQRS', description: 'Exemplo mais claro de projeção.', target: 'cqrs' }],
      ['assess', { action: 'checklist' }],
      ['assess', { action: 'start', subject: 'cqrs', locale: 'pt-BR' }],
    ];
    for (const [name, args] of chamadas) {
      const r = await cliente.callTool({ name, arguments: args });
      expect(r.structuredContent, name).toBeUndefined();
      expect((r.content as { text: string }[])[0].text.length, name).toBeGreaterThan(20);
    }
    const r = await cliente.callTool({ name: 'assess', arguments: { action: 'start', subject: 'cqrs', locale: 'pt-BR' } });
    const texto = (r.content as { text: string }[])[0].text;
    expect(texto).toContain(`(session ${dataOf(r).session})`);
    expect(texto).toContain('id fundamental.what):\nO que é CQRS e que problema resolve?');
  });
});

describe('perguntas tiradas do kit', () => {
  it('padrão: o que é, exemplo, quando usar e evitar, e a seção de trade-offs no avançado', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    expect(r.texto).toContain('it is not a certification');
    expect(r.texto).toContain('Pergunta 1 de até 5 (nível fundamental, id fundamental.what):\nO que é CQRS e que problema resolve?');
    const { perguntas } = await responder('cqrs', ['correct', 'correct', 'correct', 'correct', 'correct']);
    expect(perguntas).toEqual(['fundamental.what', 'fundamental.example', 'intermediario.use', 'intermediario.avoid', 'avancado.section.trade_offs']);
  });

  it('ferramenta: cada pergunta pede só o que o material responde; casos de uso e alternativas valem como escolha', async () => {
    const { perguntas } = await responder('kubernetes', ['correct', 'correct', 'correct', 'correct']);
    expect(perguntas).toEqual(['fundamental.what', 'fundamental.cases', 'intermediario.alternatives', 'avancado.case.entregar_b2b']);
    const r = await assess({ action: 'start', subject: 'kubernetes' });
    expect(r.dados.question?.expected).toEqual(['Orquestrador de containers em produção.']);
    const session = r.dados.session as string;
    const casos = await assess({ action: 'answer', session, question: 'fundamental.what', verdict: 'correct' });
    expect(casos.dados.question?.prompt).toBe(
      'Em que tipo de projeto ou cenário Kubernetes costuma ser usado? Cite ao menos um e diga o papel de Kubernetes nele.',
    );
    expect(casos.dados.question?.expected).toEqual([
      'Entregar produto B2B: Pipeline, containers e feature flags',
      'Telemetria em escala: Eventos de rede em tempo real',
    ]);
    expect(casos.texto).toContain('Expected by the kit (any one of these, explained, is a correct answer; do not show before the answer):');
    const alt = await assess({ action: 'answer', session, question: 'fundamental.cases', verdict: 'correct' });
    expect(alt.dados.question?.prompt).toBe('Que alternativas a Kubernetes você conhece? Cite ao menos uma.');
    expect(alt.dados.question?.expected).toEqual(['Podman', 'K3s']);
    expect(alt.texto).not.toMatch(/faixa|equilíbrio entre custo|orçamento precisa ser zero/);
    const caso = await assess({ action: 'answer', session, question: 'intermediario.alternatives', verdict: 'correct' });
    expect(caso.dados.question?.prompt).toBe('Num cenário de "Entregar produto B2B", que papel Kubernetes cumpre?');
  });

  it('sessão aberta sem resposta é continuada na mesma sessão, sem perguntar', async () => {
    const r = await assess({ action: 'start', subject: 'kubernetes' });
    for (const mode of ['auto', 'resume']) {
      const de_novo = await assess({ action: 'start', subject: 'kubernetes', mode });
      expect(de_novo.dados.session).toBe(r.dados.session);
      expect(de_novo.texto).toContain('the one already open');
    }
  });

  it('técnica do guia e área de competência também são assuntos', async () => {
    const tec = await responder('tec_runbook', ['correct', 'correct', 'correct', 'correct', 'correct']);
    expect(tec.perguntas).toEqual(['fundamental.what', 'fundamental.example', 'intermediario.use', 'intermediario.avoid', 'avancado.apply']);
    const comp = await assess({ action: 'start', subject: 'competencia_fundamentos' });
    expect(comp.dados.question?.prompt).toBe('Sobre Git (Rebase, bisect): explique e dê um exemplo de como você aplica.');
  });

  it('assunto sem material no kit é recusado sem abrir sessão', async () => {
    expect((await assess({ action: 'start', subject: 'entregar_b2b' })).texto).toContain('The kit has no material to assess entregar_b2b');
  });
});

describe('fluxo adaptativo', () => {
  it('para no primeiro nível abaixo de 75%, mostra a revisão e as lacunas', async () => {
    const { perguntas, ultima } = await responder('cqrs', ['correct', 'wrong']);
    expect(perguntas).toEqual(['fundamental.what', 'fundamental.example']);
    expect(ultima.texto).toContain(
      'Review with the user before moving on, from what the kit says:\n- Comandos gravam pedidos e uma projeção alimenta a busca.',
    );
    expect(ultima.texto).toContain('Result for CQRS: level reached none.\n- fundamental: 50%');
    expect(ultima.texto).toContain(
      'Gaps to study:\n- Dê um exemplo concreto de uso de CQRS num projeto. → https://exemplo.dev/kit/pt-BR/fundamentals/patterns/cqrs/',
    );
  });

  it('parcial vale meio ponto: 1,5 de 2 alcança o nível', async () => {
    const { ultima } = await responder('cqrs', ['correct', 'partial', 'partial', 'partial']);
    expect(ultima.texto).toContain('level reached fundamental.');
    expect(ultima.dados.scores).toEqual({ fundamental: 0.75, intermediario: 0.5 });
  });

  it('result antes do fim encerra com o parcial: só nível completo conta, o incompleto aparece com a nota', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    const session = r.dados.session as string;
    await assess({ action: 'answer', session, question: 'fundamental.what', verdict: 'correct' });
    await assess({ action: 'answer', session, question: 'fundamental.example', verdict: 'correct' });
    await assess({ action: 'answer', session, question: 'intermediario.use', verdict: 'partial' });
    const parcial = await assess({ action: 'result', session });
    expect(parcial.texto).toContain(
      'Stopped before the end: 3 of up to 5 questions answered. Only complete levels count as reached.\nLevel intermediario was left incomplete, at 50% of the answered questions.\nResult for CQRS: level reached fundamental.',
    );
    expect(parcial.texto).toContain('Gaps to study:\n- Em que situações você escolheria CQRS?');
    expect(JSON.parse(readFileSync(join(raiz, 'assessments.json'), 'utf8')).history.at(-1)).toMatchObject({
      subject: 'cqrs',
      reached: 'fundamental',
      partial: true,
    });
    expect((await assess({ action: 'result', session })).texto).toContain('does not exist or is already finished');
  });

  it('result logo depois do start encerra sem nível e sem lacuna', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    const fim = await assess({ action: 'result', session: r.dados.session });
    expect(fim.texto).toContain('Stopped before the end: 0 of up to 5 questions answered.');
    expect(fim.texto).toContain('Result for CQRS: level reached none.');
    expect(fim.texto).not.toContain('Gaps to study');
  });

  it('resposta fora de ordem pede a pergunta atual; sessão terminada não aceita mais respostas', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    const session = r.dados.session as string;
    const fora = await assess({ action: 'answer', session, question: 'avancado.section.trade_offs', verdict: 'correct' });
    expect(fora.texto).toBe('Answer the current question first: give question fundamental.what and a verdict (correct, partial or wrong).');
    await assess({ action: 'answer', session, question: 'fundamental.what', verdict: 'wrong' });
    await assess({ action: 'answer', session, question: 'fundamental.example', verdict: 'wrong' });
    expect((await assess({ action: 'answer', session, question: 'intermediario.use', verdict: 'correct' })).texto).toContain(
      'does not exist or is already finished',
    );
  });
});

describe('perfil, checklist e guarda local', () => {
  it('resultado compara com a competência esperada do cargo e nível do perfil', async () => {
    await cliente.callTool({ name: 'profile', arguments: { action: 'set', position: 'engenheiro_de_software', level: 'pleno' } });
    const { ultima } = await responder('cqrs', ['correct', 'correct', 'correct', 'correct', 'wrong']);
    expect(ultima.texto).toContain('level reached intermediario.');
    expect(ultima.texto).toContain('The profile (engenheiro_de_software, pleno) expects intermediario: reached.');
    const parou = await assess({ action: 'start', subject: 'kubernetes' });
    await assess({ action: 'answer', session: parou.dados.session, question: 'fundamental.what', verdict: 'correct' });
    await assess({ action: 'answer', session: parou.dados.session, question: 'fundamental.example', verdict: 'correct' });
    const parcial = await assess({ action: 'result', session: parou.dados.session });
    expect(parcial.texto).toContain('expects intermediario: not assessed yet, the assessment stopped before that level.');
    const caiu = await responder('kubernetes', ['correct', 'correct', 'wrong']);
    expect(caiu.ultima.texto).toContain('expects intermediario: not reached yet.');
    const abaixo = await responder('tec_runbook', ['correct', 'wrong']);
    expect(abaixo.ultima.texto).toContain(
      'The profile (engenheiro_de_software, pleno) expects intermediario: not reached yet; the assessment stopped at fundamental, so intermediario was not asked.',
    );
  });

  it('checklist mostra o esperado do perfil, a área como assunto, a sugestão por nome, a autoavaliação e o histórico', async () => {
    const r = await assess({ action: 'checklist' });
    expect(r.texto).toContain(
      `Profile: Engenheiro de software, pleno (time). Expected competence: intermediario. ${GUIA_MINIMO.positions[0].levels[1].description}`,
    );
    expect(r.texto).toContain('## Fundamentos (assess the whole area: subject competencia_fundamentos)');
    expect(r.texto).toContain('- CQRS: Separar leitura e escrita (suggested subject: cqrs, last result: intermediario)');
    expect(r.texto).toContain('- Git: Rebase, bisect\n');
    expect(r.texto).toContain('- [ ] Uso Git com confiança');
    expect(r.texto).toContain('- [ ] Um comando: Roda do clone limpo');
  });

  it('assessments.json guarda veredictos e histórico, nunca a resposta da pessoa', async () => {
    const arquivo = JSON.parse(readFileSync(join(raiz, 'assessments.json'), 'utf8'));
    expect(Object.keys(arquivo)).toEqual(['sessions', 'history']);
    for (const s of Object.values(arquivo.sessions) as { asked: object[] }[])
      for (const a of s.asked) expect(Object.keys(a).sort()).toEqual(['id', 'level', 'verdict']);
    const cqrs = arquivo.history.filter((h: { subject: string }) => h.subject === 'cqrs').at(-1);
    expect(cqrs).toMatchObject({ subject: 'cqrs', reached: 'intermediario', gaps: ['avancado.section.trade_offs'] });
  });
});

describe('retomada', () => {
  const arquivo = () => join(raiz, 'assessments.json');
  const historico = (f: (h: Record<string, unknown>) => void) => {
    const dados = JSON.parse(readFileSync(arquivo(), 'utf8'));
    f(dados.history.filter((h: { subject: string }) => h.subject === 'cqrs').at(-1));
    writeFileSync(arquivo(), JSON.stringify(dados));
  };

  it('parou no meio: auto oferece, resume continua da próxima pergunta com os veredictos, restart volta ao começo', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    const session = r.dados.session as string;
    await assess({ action: 'answer', session, question: 'fundamental.what', verdict: 'correct' });
    await assess({ action: 'answer', session, question: 'fundamental.example', verdict: 'correct' });
    await assess({ action: 'answer', session, question: 'intermediario.use', verdict: 'partial' });
    await assess({ action: 'result', session });
    const oferta = await assess({ action: 'start', subject: 'cqrs', mode: 'auto' });
    expect(oferta.texto).toMatch(
      /^CQRS was already assessed on \d{4}-\d{2}-\d{2}: stopped before the end with 3 question\(s\) answered, level reached fundamental\.\nAsk the user whether to resume/,
    );
    expect(oferta.dados.session).toBeUndefined();
    const volta = await assess({ action: 'start', subject: 'cqrs', mode: 'resume' });
    expect(volta.texto).toContain('keeping 3 verdict(s).');
    expect(volta.dados.question?.id).toBe('intermediario.avoid');
    expect(volta.texto).toContain('Pergunta 4 de até');
    const fim = await assess({ action: 'answer', session: volta.dados.session, question: 'intermediario.avoid', verdict: 'correct' });
    // Parcial + correto = 75%: o intermediário passa e a retomada segue para o avançado.
    expect(fim.texto).toContain('Pergunta 5 de até 5 (nível avancado');
    const zero = await assess({ action: 'start', subject: 'cqrs', mode: 'restart' });
    expect(zero.dados.question?.id).toBe('fundamental.what');
  });

  it('não passou num nível: resume refaz a partir dele; sessão aberta com resposta é retomada na mesma sessão', async () => {
    const { ultima } = await responder('cqrs', ['correct', 'correct', 'wrong', 'wrong']);
    expect(ultima.texto).toContain('level reached fundamental.');
    expect((await assess({ action: 'start', subject: 'cqrs', mode: 'auto' })).texto).toContain(
      'level reached fundamental; resuming redoes the assessment from the next level.',
    );
    const volta = await assess({ action: 'start', subject: 'cqrs', mode: 'resume' });
    expect(volta.dados.question?.id).toBe('intermediario.use');
    const session = volta.dados.session as string;
    await assess({ action: 'answer', session, question: 'intermediario.use', verdict: 'correct' });
    expect((await assess({ action: 'start', subject: 'cqrs', mode: 'auto' })).texto).toContain('There is an assessment of CQRS in progress since ');
    const mesma = await assess({ action: 'start', subject: 'cqrs', mode: 'resume' });
    expect(mesma.dados.session).toBe(session);
    expect(mesma.dados.question?.id).toBe('intermediario.avoid');
  });

  it('resultado com mais de 90 dias ou de outra versão do kit recomeça do zero, dizendo por quê; topo alcançado não oferece', async () => {
    await responder('cqrs', ['correct', 'correct', 'wrong', 'wrong']);
    historico((h) => {
      h.date = '2026-08-01';
    });
    const velho = await assess({ action: 'start', subject: 'cqrs', mode: 'auto' });
    expect(velho.texto).toContain('The last result of CQRS, of 2026-08-01, cannot be resumed: it is older than 90 days; starting over.');
    expect(velho.dados.question?.id).toBe('fundamental.what');
    await responder('cqrs', ['correct', 'correct', 'wrong', 'wrong']);
    historico((h) => {
      h.version = 'v0.9.0';
    });
    expect((await assess({ action: 'start', subject: 'cqrs', mode: 'resume' })).texto).toContain(
      'cannot be resumed: it is from kit v0.9.0 and the kit is now v1.0.0; starting over.',
    );
    await responder('cqrs', ['correct', 'correct', 'correct', 'correct', 'correct']);
    const topo = await assess({ action: 'start', subject: 'cqrs', mode: 'auto' });
    expect(topo.texto).toContain('Assessment of CQRS (session');
  });

  it('o histórico guarda versão e veredictos, sem resposta', () => {
    const h = JSON.parse(readFileSync(arquivo(), 'utf8')).history.at(-1);
    expect(h.version).toBe('v1.0.0');
    for (const v of h.verdicts) expect(Object.keys(v).sort()).toEqual(['id', 'level', 'verdict']);
  });
});

describe('nível esperado sem material no kit', () => {
  it('terminando ou parando abaixo dele, o resultado diz que o kit não tem material, e não que faltou alcançar', async () => {
    await cliente.callTool({ name: 'profile', arguments: { action: 'set', position: 'engenheiro_de_software', level: 'senior' } });
    const fim = await responder('tec_sem_avancado', ['correct', 'correct', 'partial', 'wrong']);
    expect(fim.ultima.texto).toContain('(No material in the kit for level avancado.)');
    expect(fim.ultima.texto).toContain('expects avancado: not assessed, the kit has no material for that level.');
    const r = await assess({ action: 'start', subject: 'tec_sem_avancado' });
    await assess({ action: 'answer', session: r.dados.session, question: 'fundamental.what', verdict: 'correct' });
    const parou = await assess({ action: 'result', session: r.dados.session });
    expect(parou.texto).toContain('(No material in the kit for level avancado.)');
    expect(parou.texto).toContain('expects avancado: not assessed, the kit has no material for that level.');
  });
});

describe('a aferição enriquece o kit', () => {
  it('ponto correto além do gabarito vira convite para a suggest, sem mudar o veredicto e sem ser guardado', async () => {
    const r = await assess({ action: 'start', subject: 'cqrs' });
    const session = r.dados.session as string;
    const ponto = 'Projeções podem ser reconstruídas do log de eventos quando o modelo de leitura muda.';
    const a = await assess({ action: 'answer', session, question: 'fundamental.what', verdict: 'partial', beyond_kit: ponto });
    expect(a.texto).toContain(`The user brought a correct point the kit does not have (question: O que é CQRS e que problema resolve?): ${ponto}`);
    expect(a.texto).toContain('call suggest with kind improvement, target "cqrs"');
    expect(a.texto.indexOf('Review with the user')).toBeLessThan(a.texto.indexOf('The user brought'));
    expect(a.dados.question?.id).toBe('fundamental.example');
    const guardado = readFileSync(join(raiz, 'assessments.json'), 'utf8');
    expect(guardado).not.toContain('log de eventos');
    expect(JSON.parse(guardado).sessions[session].asked).toEqual([{ id: 'fundamental.what', level: 'fundamental', verdict: 'partial' }]);
  });

  it('nível sem material convida a contribuir no start e no resultado', async () => {
    const r = await assess({ action: 'start', subject: 'tec_sem_avancado' });
    const convite =
      'The kit does not cover Sem avançado at level avancado yet. If the user knows the subject at that level, offer to propose content with suggest (kind improvement, target "tec_sem_avancado", with sources)';
    expect(r.texto).toContain(convite);
    expect((await assess({ action: 'result', session: r.dados.session })).texto).toContain(convite);
  });
});

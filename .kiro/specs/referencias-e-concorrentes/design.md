# Design: referências e concorrentes

## Estado atual (2026-12-04)

| Peça | Onde | O que faz |
|---|---|---|
| Catálogo de fontes | `content/guide/catalogos/fontes.yaml` | `fontes: []`, vazio |
| Tipo `fonte-guia` | `lib/flows/schema/guide.ts` | `fonte_tipo: livro, artigo, curso`, `titulo`, `link`, `status_revisao`, `proxima_revisao`, `itens` |
| Fonte inline | `Fonte` em `lib/common/schema/common.ts` | Mesmo formato, no front matter `fontes:` de cada nota |
| `fonte_ids` | notas e técnicas | Nas notas, resolve contra o `fontes:` inline da própria nota (check `licenses`). No guia, `checarFontes` resolve contra o catálogo, hoje vazio |
| Página | `site/src/flows/render/notas.ts` | Mostra fatos de `fonte-guia`; nenhuma existe |

Medido em 2026-12-04: 331 notas com `fontes:`, 241 do tipo artigo e 81 livro. Os ids mais repetidos: `clrs` (67 notas), `mit6006` (38), `taocp` (27), `book_gof` (23), `anthropic_agents` (18).

## Decisão de modelo

Três opções:

| Opção | Como | Prós | Contras |
|---|---|---|---|
| A. Estender `fonte-guia` | Registros no `fontes.yaml`, página gerada pelo `entities.ts` | Já existe tipo, página e check de referência. Um lugar só | YAML longo com 100 ou mais fontes |
| B. Tipo novo `fonte` em notas Markdown | `content/pt-BR/sources/<id>.md` | Corpo livre para análise longa | Segundo tipo para o mesmo conceito; quebra "um conceito, um tipo" |
| C. A e migrar o inline | Opção A e, depois, as fontes inline repetidas viram registro | Fim da duplicação; correção de link em um lugar | Migração toca cerca de 330 notas |

Recomendação: **C**, em duas fases. Primeiro o tipo e as 50 referências (sem mexer nas notas), depois a migração. A fase 1 não depende da 2.

Se o dono preferir arquivos menores, o `fontes.yaml` pode virar a pasta `content/guide/catalogos/fontes/` com um arquivo por grupo (livros, normas, sites), lida pelo mesmo `load.ts`. Pergunta para o dono.

## 1. Schema

`lib/flows/schema/guide.ts`:

```ts
export const FONTE_TIPOS = ['livro', 'artigo', 'curso', 'site', 'guia', 'framework', 'norma', 'newsletter', 'ferramenta', 'comparador'] as const;

export const FonteGuia = z.strictObject({
  ...derived,
  tipo: z.literal('fonte-guia'),
  fonte_tipo: z.enum(FONTE_TIPOS),
  titulo: text,
  publicador: text,
  link: httpsUrl,
  consultado_em: isoDate,
  edicao: z.string().optional(),
  acesso: z.union([z.enum(['livre', 'pago', 'misto']), z.literal(NAO_VERIFICADO)]),
  licenca: z.string(),
  papel_no_kit: z.enum(['citada', 'comparacao']),
  papeis: ids.optional(),
  ferramenta: wikilink.optional(),
  descricao: z.string().optional(),
  diferencial: z.string().optional(),
  uso_no_kit: z.string().optional(),
  status_revisao: z.enum(['pendente', 'em_revisao', 'revisada']),
  proxima_revisao: isoDate,
});
```

- `Fonte` (inline, em `common.ts`) passa a aceitar os mesmos `fonte_tipo`, para a fase 2 não exigir dois enums.
- `GUIDE_TRANSLATABLE` ganha `descricao`, `diferencial` e `uso_no_kit` para `fonte-guia`.
- `itens` sai. A relação inversa é calculada (seção 3).
- Regra extra no `superRefine`: `edicao` obrigatória para `livro` e `norma`; `diferencial` obrigatório quando `papel_no_kit` é `comparacao`.
- O contrato JSON em `schema/` é regenerado e o `docs/arquitetura/contrato-de-conteudo.md` registra os campos.

`publicador` é o nome de quem publica. Dentro do registro de fonte ele é aceito pela exceção `fontes` da regra agnóstica.

## 2. Exemplo de registro

```yaml
fontes:
  - id: eng_practices_code_review
    fonte_tipo: guia
    titulo: Engineering Practices, Code Review Developer Guide
    publicador: Google
    link: https://google.github.io/eng-practices/
    consultado_em: 2026-12-04
    acesso: livre
    licenca: CC BY 3.0
    papel_no_kit: citada
    papeis: [dev, tech_lead]
    descricao: Guia de revisão de código em duas partes, de quem revisa e de quem envia a mudança.
    diferencial: Critério claro de aprovação e profundidade por situação.
    uso_no_kit: Base do como aplicar e do checklist da técnica de revisão de código.
    status_revisao: revisada
    proxima_revisao: 2027-06-04
```

Os ids dos papéis acima são ilustrativos; a tarefa confere em `papeis.yaml`.

## 3. Ligações

| Quem cita | Campo | Resolve contra |
|---|---|---|
| Nota de `content/pt-BR/**` | `fonte_ids` | catálogo e, na transição, `fontes:` inline da própria nota |
| Técnica, padrão, abordagem, estratégia do guia | `fonte_ids` | catálogo (já é assim em `checarFontes`) |
| Nó e subtarefa do fluxo | `fonte_ids` (novo) | catálogo |
| Ritos e artefatos do guia | `fonte_ids` (novo) | catálogo |

- `COM_FONTE_IDS` em `lib/flows/guide/validate/dados.ts` ganha `nos`, `ritos` e `artefatos`.
- O check `licenses` passa a aceitar `fonte_ids` resolvido no catálogo, além do inline.
- "Referenciado por" na página da fonte usa o grafo de relações que o site já monta. A fonte entra como alvo de aresta `cita`.
- Visão por papel: `papeis` deixa a spec `experiencia-por-papel` filtrar fontes por papel sem regra nova.

## 4. Regra agnóstica e o check `nivel`

- `fonte-guia` entra na lista de tipos concretos do check `nivel`.
- Abstrato para fonte: permitido só por `fonte_ids`. Wikilink no corpo de nota abstrata para uma fonte continua proibido, porque leva o nome do fornecedor para o texto.
- Fonte para ferramenta: permitido (`ferramenta`).
- O bloco de fontes da página da nota abstrata mostra o título da fonte. Essa é a exceção já escrita em `.kiro/steering/conteudo-agnostico.md`, e o steering ganha uma linha dizendo que vale para fontes do catálogo.
- `npm run relatorio:nivel` não conta título de fonte como "nome sem link".

## 5. Checks

### No `validate` (offline)

Novo check `fontes` em `tools/validate/checks/`:

1. `link` com https (o schema já garante) e sem parâmetros de rastreio (`utm_`).
2. `consultado_em` não no futuro; `proxima_revisao` depois de `consultado_em`.
3. Aviso, sem falhar, quando `proxima_revisao` já passou.
4. `ferramenta` resolve para nota de tipo ferramenta.
5. Mesmo `link` em duas fontes do catálogo: falha.
6. Mesmo `link` no catálogo e num `fontes:` inline: falha com a mensagem "use fonte_ids: <id>".
7. `papeis` resolve em `papeis.yaml`.

### Fora do `validate` (rede)

`tools/fontes/links.ts`, comando `npm run fontes:links`:

- Acessa cada link com `HEAD` e, se o servidor recusar, `GET`. Segue até cinco redirecionamentos.
- Grava `private/fontes-links.json` e um resumo em Markdown: status, destino final, fontes vencidas, links fora do ar.
- Com `--gravar`, só em redirecionamento permanente (301 e 308), troca `link` e atualiza `consultado_em`. Não muda nada em erro 4xx ou 5xx: isso pede leitura humana.
- Limite de requisições por domínio e um `User-Agent` genérico do projeto, sem dado pessoal.
- Roda no mesmo agendamento semanal de `precos:fila`, se o dono quiser (pergunta abaixo).

## 6. Página

- `site/src/flows/render/notas.ts`: fatos de `fonte-guia` passam a `fonte_tipo`, `publicador`, `edicao`, `acesso`, `licenca`, `consultado_em`, `proxima_revisao`; texto `descricao`, `diferencial`, `uso_no_kit`; relações `ferramenta`, `papeis` e "Referenciado por".
- Fonte `comparacao` mostra o selo "Referência de comparação" (marca de tipo de fonte, não selo de recomendação, que saiu da tela por D18) e o `diferencial`, para a pessoa ver onde o kit perde.
- Catálogo: filtro de tipo "Fonte" já existe pelo tipo; ganha a faceta `fonte_tipo`.
- Rótulos dos valores (`livre`, `comparacao`) vêm do i18n, nunca o valor cru (problema 6 da avaliação).

## 7. Migração (fase 2)

1. Script de uma vez em `tools/fontes/migrar.ts` agrupa as fontes inline por `link` normalizado.
2. Grupo com duas ou mais notas vira registro no catálogo, com o id mais usado do grupo.
3. As notas perdem o bloco inline e ficam com `fonte_ids`.
4. Conflito (mesmo link, ids diferentes; mesmo id, links diferentes) vai para um relatório e é resolvido à mão antes de gravar.
5. Prova: o build antes e depois mostra as mesmas fontes nas mesmas páginas (`diff` do HTML do bloco de fontes).
6. O script sai depois, como o `migrate-attrs` da spec `arrumacao-pos-arquitetura`.

## Perguntas para o dono

Estado em 2026-12-05: todas aceitas em lote (D19), com revisão no PR. A pergunta 1 tem recomendação (C, em duas fases) e entra como direção; as perguntas 2 a 5 são de lote e o texto abaixo registra o padrão que o design já segue. As opções originais ficam como histórico.

1. Direção aceita em lote (D19), opção C em duas fases: primeiro o tipo e as 50 referências, depois a migração do inline (a fase 1 não depende da 2). Opções: C (estender `fonte-guia` e migrar) ou só A (sem migrar o inline)?
2. Direção aceita em lote (D19), sem recomendação escrita: o design mantém o arquivo único, lido pelo mesmo `load.ts`, e a pasta por grupo fica como alternativa se o arquivo crescer. Opções: um `fontes.yaml` ou a pasta `fontes/` com arquivos por grupo?
3. Fonte de empresa com interesse comercial (blog de fornecedor, comparador com avaliação paga) entra como `citada` ou só como `comparacao`? Proposta: só `comparacao`, salvo guia técnico com licença aberta. Direção aceita em lote (D19), com a proposta.
4. Direção aceita em lote (D19), sem recomendação escrita; a spec não fixa o agendamento e o comando nasce manual (tarefa 6), com o agendamento semanal a confirmar na revisão do PR. Opções: `npm run fontes:links` entra no agendamento semanal com `precos:fila`?
5. Direção aceita em lote (D19), sem recomendação escrita: fica cadastrada como histórico, com `status_revisao: pendente` e aviso de descontinuação (tarefa 8.2). Opções: fica cadastrada como histórico ou sai?

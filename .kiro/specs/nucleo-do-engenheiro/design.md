# Design: Núcleo do engenheiro

## Overview

A entrega liga o que já existe ao caminho de quem desenvolve e acrescenta três peças:

1. o tipo `skill`, uma nota por skill, ligada a papéis, tarefas, técnicas e artefatos;
2. os campos `responde_com` e `registra_em` na pergunta-chave;
3. os blocos "Como fazer hoje", com atalhos e convenções, nos guias de IDE e de code agents.

O resto é conteúdo: categorias e guias apontados pelas tarefas das raias comuns e da `feature`, cinco categorias de ferramenta novas e a publicação do recorte.

A regra de fonte única guia o desenho. Cada ligação é escrita em um só lado, e o outro lado é derivado:

- A skill declara seus papéis, tarefas, técnicas, artefatos e coleção. As páginas de papel, tarefa, técnica, artefato e coleção mostram as skills pelo índice de relações inversas (`SiteIndex.inbound`, `lib/content/site.ts:187`).
- A pergunta declara a técnica que a responde e o artefato onde a resposta fica registrada. As páginas da técnica e do artefato mostram as perguntas pelas `relacoes` derivadas em `lib/guide/entities.ts`.
- A tarefa declara categorias e guias, como já faz em `feature.yaml`.

## Architecture

```mermaid
flowchart LR
  subgraph Fonte
    SK["content/pt-BR/ai/skills/*.md<br/>(tipo skill)"]
    GY["content/guide/*.yaml<br/>tarefas, perguntas"]
    GP["content/pt-BR/guides/*.md<br/>Como fazer hoje + atalhos"]
  end
  SK -->|wikilinks no front matter| IDX[SiteIndex + relações inversas]
  GY -->|lib/guide/entities.ts| IDX
  GP --> IDX
  IDX --> PG[Páginas: papel, tarefa, técnica, artefato, coleção]
  IDX --> API["api/flows/<id>.json<br/>skills por tarefa"]
  API --> MD[Modal do playbook]
  IDX --> CAT["api/catalog.json + facets.json"]
```

## Components and Interfaces

### 1. Tipo `skill`

**Schema:** um novo `Skill` em `lib/schema/skills.ts` (com os campos conceituais `exemplo`, `quando_usar` e `quando_evitar`), registrado em `TYPES` (`lib/schema/index.ts`). Depois, `npm run schema:gen` gera `schema/json/skill.json`.

```ts
export const Skill = z.strictObject({
  ...baseShape,
  tipo: z.literal('skill'),
  colecao: wikilink,                 // ferramenta da coleção (anthropic_skills, superpowers, ...)
  agentes: wikilinks,                // claude_code, kiro_cli, opencode, ... (onde a skill roda)
  papeis: wikilinks,                 // ids de papel do guia (dev, qa, tech_lead, seguranca_papel, ...)
  tarefas: wikilinks.optional(),     // ids de tarefa ou subtarefa do guia
  tecnicas: wikilinks.optional(),    // ids tec_* ou notas de fundamento
  artefatos: wikilinks.optional(),   // ids de artefato do guia
  invocacao: z.enum(['automatica', 'manual', 'ambas']),
  acoesExternas: z.boolean(),        // abre PR, escreve em tracker, publica: exige confirmação humana
  repositorio: httpsUrl,             // campos planos: o renderizador de fatos não mostra objetos aninhados
  caminho: text,                     // caminho do SKILL.md no repositório
  commit: z.string().optional(),     // commit fixado em skills-lock.json, quando houver
  licenca: z.array(text),            // SPDX; vazio quando não verificado
  dataVerificacao: isoDate,
});
export const SKILL_TRANSLATABLE = [...BASE_TRANSLATABLE] as const;
```

**Arquivo e rota:** `content/pt-BR/ai/skills/<id>.md` → `ai/skills/<id>`. A Área é o Catálogo, porque `skill` não entra em `AREA_DE_TIPO`.

**Corpo da nota:** Descrição, Quando usar, Quando evitar, Como invocar (agnóstico, com comandos só no guia), Riscos e permissões e Relacionamentos.

**Ids:**
- Em snake_case com prefixo da coleção quando dois repositórios usarem o mesmo nome: `tdd` é de mattpocock, e `superpowers_test_driven_development` é de superpowers.
- O tipo `skill` não colide com `tipo_artefato_skill`, que é o tipo de artefato produzido por `com_set_t6`.
- Uma skill catalogada e o artefato `skill_do_agente` são conceitos diferentes: a nota descreve uma skill pública reutilizável, e o artefato é a skill que o time cria ou ajusta. A nota do tipo de artefato aponta para o catálogo de skills como referência.

**Validação:** um check novo, `tools/validate/checks/skills.ts`, registrado em `checks/index.ts`.
- **Erro:**
  - o alvo de `papeis` não é do tipo `papel`;
  - o alvo de `tarefas` não é `tarefa` nem `subtarefa`;
  - o alvo de `tecnicas` não é `tecnica`, `padrao` nem `abordagem`;
  - o alvo de `artefatos` não é `artefato`;
  - o alvo de `colecao` ou `agentes` não é `ferramenta`.
- **Aviso:** a skill não tem `tarefas` ou não tem `tecnicas`.
- **Erro:** `acoesExternas: true` sem a seção "Riscos e permissões".

### 2. Coleções e páginas com skills

- **Página de entidade:** `site/src/render/entity.ts` ganha uma seção "Skills" antes de "Citado em". Ela agrupa as relações inversas cujo `tipo` é `skill` e aparece nas páginas de papel, tarefa, subtarefa (âncora), técnica, artefato e ferramenta. Na ferramenta, isso cobre as coleções e os agentes.
- **Notas de coleção:** ganham um parágrafo editorial curto e passam a mostrar a lista derivada. Nenhuma lista manual é mantida, o que atende ao Requirement 6.5 sem duplicação.
- **API do fluxo:** `api/flows/<id>.json` ganha `skills: Record<idTarefaOuSubtarefa, string[]>`, montado no build a partir do índice inverso. O modal (`site/src/flow-app/modal-conteudo.ts`) mostra a seção "Skills" com `botaoItem` do tipo `skill`. O clique abre a página da skill.
- **Catálogo:** `lib/facets` ganha as facetas `papel`, `tecnica` e `colecao` para o tipo `skill`, e `api/catalog.json` passa a incluir as skills.

### 3. Pergunta-chave → técnica e artefato

- **Schema:** `schema/flows.schema.json` e `lib/schema/guide.ts` aceitam, na pergunta, os campos `responde_com: string[]` (ids de `tecnicas`) e `registra_em: string[]` (ids de `artefatos`).
- **Derivação:** `lib/guide/entities.ts` acrescenta as duas listas às `relacoes` da entidade `pergunta`, e as páginas de técnica e artefato passam a listar as perguntas pelo índice inverso.
- **Regras do guia:** registradas em `docs/operacao/paridade-das-regras-do-guia.md` como regras próprias do kit.
  - Um id inexistente em `responde_com` ou `registra_em` é um `REF_QUEBRADA` (erro), o mesmo código das outras referências.
  - `PERGUNTA_SEM_DESTINO` (aviso) acusa uma pergunta de playbook sem nenhum dos dois campos. Vale para as demandas de `DEMANDAS_COM_DESTINO_OBRIGATORIO`, lista que começa vazia e recebe `comum` e `feature` na Fase 4, quando os dados estiverem preenchidos. Assim a saída gravada do guia real não muda antes da hora.
- **API e modal:** a pergunta em `api/flows/<id>.json` passa a levar `respondeCom` e `registraEm`, com id, nome e página de cada item. O item `pergunta` do modal (`site/src/flow-app/modal-itens.ts`) ganha as seções "Como responder" (técnicas) e "Onde registrar" (artefatos), antes de "Citada em". Cada item é um link para a página canônica, ou texto simples quando não tem página.

Exemplo (`feature.yaml`):

```yaml
- id: pq_feat_orq_c1_1
  texto: "Qual resultado de negócio ou de usuário muda, e como vamos saber (métricas e metas)?"
  depende_de: [feat_orq_c1, feat_ent_t3]
  responde_com: [tec_okrs, tec_impact_mapping]
  registra_em: [metricas_de_sucesso]
```

### 4. Tarefas ligadas a ferramentas e guias

Ligação mínima por raia comum. As subtarefas herdam a ligação ou a refinam.

| Raia / tarefa | `categorias_ferramenta` | `guias_praticos` |
|---|---|---|
| `com_set_t1` Preparar o ambiente | `cf_ide_e_editor`, `cf_controle_de_versao`, `cf_integracao_e_entrega_continuas` | `configurar_ide`, `configurar_git_github`, `configurar_ci_cd`, `configurar_node_typescript` |
| `com_set_t2` Preparar o contexto | `cf_instrucoes_de_agente`, `cf_base_de_conhecimento` | `configurar_code_agents`, `escrever_prompt` |
| `com_set_t4`–`t7` Agentes, skills e testes de agente | `cf_agente_de_codigo`, `cf_skills_de_agente`, `cf_mcp_e_integracoes` | `configurar_code_agents`, `criar_agente`, `criar_servidor_mcp`, `avaliar_modelo_ou_prompt` |
| `com_dea_t1`–`t2` Execução pelos agentes | `cf_agente_de_codigo`, `cf_controle_de_versao` | `configurar_code_agents` |
| `com_val`, `com_e2e` Testes | `cf_testes_automatizados`, `cf_integracao_e_entrega_continuas` | `escrever_testes` |
| `com_evl` Evals | `cf_observabilidade` | `avaliar_modelo_ou_prompt`, `controlar_custo_de_llm` |
| `com_seg` Testes de segurança | `cf_seguranca_de_codigo` | `proteger_codigo_dependencias_segredos` |
| `com_rev_t1` Review humano | `cf_revisao_de_codigo` | `fazer_code_review` |
| `com_etg`, `com_lib` Implantação e liberação | `cf_integracao_e_entrega_continuas`, `cf_sinalizadores_e_experimentos` | `fazer_deploy` |
| `com_mon` Monitoramento | `cf_observabilidade` | `adicionar_observabilidade` |

As tarefas sem ferramenta, como ritos e decisões de pessoas, recebem `sem_ferramenta: true` com um `porque`.

**Rastreamento:** `npm run guide -- rastrear` ganha a contagem, por raia, de tarefas sem categoria, sem guia e sem `sem_ferramenta`. O aviso do recorte já existe como `SEM_FERRAMENTA_OU_GUIA` (`lib/guide/validate/ferramentas.ts`), hoje só para `feature`: a Fase 4 inclui `comum` em `DEMANDAS_COM_LIGACAO_OBRIGATORIA`.

### 5. Categorias de ferramenta novas

Elas entram em `content/guide/catalogos/ferramentas.yaml` com nome e descrição agnósticos, e o comentário `# equivale a:` aponta a categoria do kit.

| id | Equivale a (categoria do kit) | Ferramentas de exemplo já no catálogo |
|---|---|---|
| `cf_ide_e_editor` | `ide_ia` | `visual_studio_code`, `cursor`, `kiro_ide`, `jetbrains_all_products_pack` |
| `cf_agente_de_codigo` | `agente_codigo` | `claude_code`, `kiro_cli`, `github_copilot`, `opencode` (nota nova) |
| `cf_instrucoes_de_agente` | `prompts_agentes_repos` | `awesome_copilot`, `claude_skills_library` |
| `cf_mcp_e_integracoes` | `mcp_integracoes` | as notas das categorias `mcp_*` |
| `cf_skills_de_agente` | `colecoes_registros_skills` e `skills_*` | `anthropic_skills`, `superpowers`, `awesome_claude_skills` |

### 6. Guias: setup, práticas e atalhos

- **`configurar_code_agents`:** ganha um bloco "Como fazer hoje" para Claude Code, Kiro CLI e OpenCode. Cada bloco traz:
  - instalação e autenticação;
  - o arquivo de instruções (AGENTS.md, CLAUDE.md, steering) e o conteúdo mínimo dele;
  - permissões com menor privilégio;
  - MCPs com escopo mínimo;
  - skills recomendadas, com links para as notas de skill;
  - a tabela de atalhos e comandos por intenção;
  - versão, fonte e data.

  Os blocos de Codex e Gemini CLI continuam como estão.
- **`configurar_ide`:** ganha o mesmo bloco para VS Code, Cursor e Kiro IDE, com os atalhos de navegação, edição e IA de cada um.
- **Práticas que melhoram o resultado do agente** viram uma seção agnóstica de `configurar_code_agents`, cada item ligado à técnica:

| Prática | Técnica |
|---|---|
| Planejar antes de editar | `tec_agente_de_codigo` |
| Spec antes do código | `tec_spec_driven_development` |
| Critério de pronto verificável | `tec_criterios_aceitacao` |
| Testes primeiro | `tec_tdd` |
| Contexto mínimo e relevante | `tec_prompt_engineering` |
| Ferramentas com escopo mínimo | `tec_protocolo_de_ferramentas_para_agentes`, `tec_menor_privilegio` |
| Revisão humana do diff | `tec_revisao_de_pr` |
| Fatias pequenas | `tec_slicing_vertical` |

- **`claude_code.md`:** a seção "Atalhos e Convenções" (linha 433) migra para o bloco do Claude Code no guia. A nota fica agnóstica, com o que é, quando usar e as alternativas, e aponta para o guia.

### 7. Primeira leva de skills

Critério de escolha:
1. As 21 skills fixadas em `skills-lock.json`, que estão em uso real no repositório.
2. As skills de documento da coleção `anthropic_skills` (`docx`, `pdf`, `pptx`, `xlsx`), por estarem entre as mais instaladas da coleção oficial.
3. As skills de processo da coleção `superpowers` que cobrem raias sem skill.

As skills nativas do Kiro citadas em `.agents/SKILLS.md` ficam para uma leva seguinte, porque a fonte pública não foi confirmada.

| Skill | Coleção | Papéis | Tarefas (exemplos) | Técnicas | Artefatos |
|---|---|---|---|---|---|
| `tdd` | mattpocock | dev, qa | `com_val_t1`, `bug_cor_t2` | `tec_tdd`, `tec_piramide_de_testes` | — |
| `diagnosing_bugs` | mattpocock | dev, qa, sre | `bug_rep_t1`, `bug_cor_t1` | `tec_reproducao_minima`, `tec_x5_whys`, `tec_bisect` | — |
| `code_review` | mattpocock | tech_lead, dev, seguranca_papel | `com_rev_t1` | `tec_code_review`, `tec_checklist_revisao` | — |
| `pr` | mattpocock | dev, tech_lead | `com_dea_t2` | `tec_revisao_de_pr` | `pull_request_da_feature` |
| `to_spec` | mattpocock | pm, tech_lead | `feat_spc_t2` | `tec_spec_driven_development` | `spec` |
| `to_tickets` | mattpocock | pm, tech_lead, rte | `feat_alo_t1`, `feat_alo_t3` | `tec_wbs`, `tec_slicing_vertical` | `lista_de_tarefas` |
| `domain_modeling` | mattpocock | arquiteto, engenheiro_de_dados | `feat_spc_t3`, `feat_spc_t5` | `tec_ddd_estrategico`, `tec_adrs` | `adrs_da_feature` |
| `grilling`, `grill_with_docs` | mattpocock | pm, tech_lead, arquiteto | `feat_ent_t4`, `feat_lev_t2` | `tec_x3_amigos` | — |
| `implement` | mattpocock | dev, devops | `com_dea_t2` | `tec_agente_de_codigo` | — |
| `research` | mattpocock | pm, arquiteto, engenheiro_de_ia | `feat_ent_t2` | `tec_poc` | — |
| `triage` | mattpocock | pm, suporte, qa | `bug_tri_t4` | `tec_matriz_severidade` | — |
| `wayfinder` | mattpocock | rte, tech_lead | `com_set_t8` | `tec_roadmap` | — |
| `writing_for_agents` | mattpocock | engenheiro_de_ia | `com_set_t2`, `com_set_t6` | `tec_prompt_engineering` | `skill_do_agente` |
| `ask_matt` | mattpocock | todos | `com_set_t4` | — | — |
| `skill_creator` | anthropic_skills | engenheiro_de_ia | `com_set_t6`, `com_set_t7` | `tec_evals` | `skill_do_agente` |
| `mcp_builder` | anthropic_skills | engenheiro_de_ia, dev | `com_set_t6` | `tec_protocolo_de_ferramentas_para_agentes` | — |
| `webapp_testing` | anthropic_skills | qa, dev | `com_e2e_t1`, `com_e2e_t2` | `tec_piramide_de_testes` | — |
| `frontend_design` | anthropic_skills | designer, dev | `com_dea_t2` | `tec_prototipacao` | — |
| `doc_coauthoring` | anthropic_skills | pm, tech_lead, arquiteto | `feat_spc_t2`, `doc_esc_t1` | `tec_design_docs` | `spec` |
| `internal_comms` | anthropic_skills | pm, suporte, sre, rte | `com_lib_t1` | `tec_comunicacao_incidente` | — |
| `docx`, `pdf`, `pptx`, `xlsx` | anthropic_skills | pm, tech_lead | `doc_esc_t1`, `doc_pub_t1` | — | — |
| Superpowers: brainstorming, writing-plans, executing-plans, systematic-debugging, verification-before-completion, requesting-code-review, using-git-worktrees, subagent-driven-development | superpowers | dev, tech_lead | `feat_alo_t1`, `com_dea_t2`, `bug_cor_t1`, `com_rev_t1`, `com_set_t8` | `tec_agente_de_codigo`, `tec_multi_agent`, `tec_code_review` | — |

Os nomes e caminhos da coleção superpowers são confirmados no repositório oficial na tarefa 3.3. Skill não confirmada não entra.

Skills com `acoesExternas: true`: `pr`, `to_tickets`, `triage`, `to_spec` (quando escreve no tracker) e `internal_comms` (quando envia). Elas trazem a seção "Riscos e permissões".

### 8. Publicação

Ao fim, os itens do recorte passam de `publico: false` para `true`:
- tarefas, subtarefas, playbooks e perguntas das raias comuns e da `feature`;
- categorias novas, notas de skill e guias alterados.

O `status` vai para `revisado` só nos itens que o mantenedor revisou. Os outros ficam `rascunho` e públicos, o que o contrato permite.

## Data Models

- **`Skill`:** como na seção 1.
- **Pergunta-chave:** `{ id, texto, depende_de, responde_com?, registra_em?, status, publico }`.
- **Flow JSON:** `+ skills: Record<string, string[]>`.
- **Catálogo:** a entrada do tipo `skill` com as facetas `papel[]`, `tecnica[]` e `colecao`.

## Error Handling

- **Ligações quebradas:** um id inexistente em skill ou pergunta falha `npm run validate`, com o arquivo e o campo na mensagem.
- **Avisos do recorte:** saem em `npm run guide -- validar`. `--estrito` falha neles, e o PR de publicação (tarefa 7.1) roda com `--estrito` no recorte.
- **Modal:** uma skill sem página no índice, por exemplo filtrada por `publico`, aparece como texto sem link, sem quebrar o modal.

## Testing Strategy

- **Unitário (Vitest):**
  - schema `Skill`: aceita uma nota válida e rejeita campo extra ou id sem prefixo;
  - check `skills`: erro por tipo errado em cada campo e aviso sem tarefa ou técnica;
  - regras `PERGUNTA_REF_INEXISTENTE` e `PERGUNTA_SEM_DESTINO`;
  - montagem de `skills` no flow JSON;
  - facetas de skill.
- **Contagens:** os testes que hoje fixam totais (`tests/guide/entities.test.ts`, `tests/flows/flows.test.ts`, `tests/guide/oracle-rules.test.ts`) passam a comparar com a contagem derivada do YAML, e o oráculo de `ID_DUPLICADO` usa o índice calculado.
- **Paridade:** `tests/guide/expected/parity.json` ganha os campos novos.
- **Browser (Playwright):** `tests/browser/nucleo-engenheiro.spec.ts` abre a feature e clica em `com_set_t1`. O modal deve mostrar categorias, guias e skills. Depois o teste abre uma pergunta e confere "Como responder" e "Onde registrar" com links. Ele também abre a página de `tec_tdd` e confere a seção "Skills" com `tdd`.

## Riscos

- **Volume de conteúdo:** são cerca de 40 notas de skill e 70 tarefas para ligar. Mitigação: fazer por leva, com raias comuns e feature primeiro, um PR por fase.
- **Fatos que envelhecem:** comandos, atalhos e nomes de skill. Mitigação: data e fonte em cada bloco, `proxima_revisao` nas fontes e "não verificado" quando faltar confirmação.
- **Segurança:** skills com ações externas e exemplos de permissão. Mitigação: seção de riscos obrigatória e exemplos que só usam variável de ambiente e menor privilégio, conforme `.kiro/steering/appsec-rules.md`.

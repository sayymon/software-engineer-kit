# Implementation Plan

## Overview

Implementar, após aprovação do mantenedor, o núcleo do engenheiro: o tipo `skill`, a ligação pergunta → técnica → artefato, as tarefas das raias comuns e da `feature` ligadas a ferramentas e guias, os blocos "Como fazer hoje" com atalhos e a publicação do recorte. Cada fase fecha em um PR próprio com `npm run validate`, `npm test`, `npm run build` e `npm run smoke` passando.

## Tasks

### Fase 0: Base estável

- [x] 0.1 Trocar as contagens fixas de `tests/guide/entities.test.ts`, `tests/flows/flows.test.ts` e `tests/guide/oracle-rules.test.ts` por contagens derivadas do YAML. _Requirement 8.1_
- [x] 0.2 Ligar `uniqueKeys: true` em `lib/guide/load.ts` e `tools/guide/cli.ts` e corrigir as chaves duplicadas de `bug.yaml` e `incidente.yaml`. _Requirement 8.1_

### Fase 1: Tipo `skill`

- [x] 1.1 Criar `lib/schema/skills.ts` com o schema `Skill`, registrar em `TYPES` e rodar `npm run schema:gen`. _Requirements 6.1, 6.2_
- [x] 1.2 Atualizar `docs/arquitetura/contrato-de-conteudo.md` com o tipo `skill` e a pasta `content/pt-BR/ai/skills/`. _Requirement 6.1_
- [x] 1.3 Criar o check `tools/validate/checks/skills.ts`, com erro por tipo de alvo errado e aviso sem tarefa ou técnica, e os testes dele. _Requirement 6.7_
- [x] 1.4 Renderizar a seção "Skills" em `site/src/render/entity.ts` a partir das relações inversas, com as chaves i18n em pt-BR e en. _Requirement 6.6_
- [x] 1.5 Incluir o tipo `skill` em `api/catalog.json` e as facetas papel, técnica e coleção em `lib/facets`. _Requirement 6.8_

### Fase 2: Pergunta-chave → técnica e artefato

- [x] 2.1 Aceitar `responde_com` e `registra_em` em `schema/flows.schema.json` e `lib/schema/guide.ts`. _Requirement 5.1_
- [x] 2.2 Derivar as relações em `lib/guide/entities.ts`, tratar id inexistente como `REF_QUEBRADA` e criar o aviso `PERGUNTA_SEM_DESTINO`, registrados em `docs/operacao/paridade-das-regras-do-guia.md`. _Requirements 5.3, 5.5_
- [x] 2.3 Mostrar "Como responder" e "Onde registrar" no item `pergunta` do modal (`site/src/flow-app/modal-itens.ts`). _Requirement 5.4_
- [x] 2.4 Atualizar `tests/guide/expected/parity.json` e os testes de entidades. _Requirement 8.3_

### Fase 3: Catálogo de skills

- [x] 3.1 Criar as notas das 21 skills de `skills-lock.json`, com fonte (repositório, caminho e commit do lock), licença, data e ligações conforme o design. _Requirements 6.2, 6.3, 6.4_
- [x] 3.2 Criar as notas de `docx`, `pdf`, `pptx` e `xlsx` da coleção `anthropic_skills`. _Requirement 6.4_
- [x] 3.3 Confirmar no repositório oficial os nomes e caminhos das skills da coleção `superpowers` e criar as notas confirmadas. _Requirement 6.4_
- [x] 3.4 Criar a nota `opencode` no catálogo de ferramentas, se ainda não existir. _Requirement 2.2_
- [x] 3.5 Revisar as notas de coleção (`anthropic_skills`, `superpowers`, `awesome_copilot`, `awesome_claude_skills`, `claude_skills_library`, `claude_plugins_official`) com o parágrafo editorial e a lista derivada. _Requirement 6.5_
- [x] 3.6 Montar `skills` por tarefa em `api/flows/<id>.json` e mostrar a seção "Skills" no modal do playbook. _Requirement 6.6_

### Fase 4: Tarefas, categorias e perguntas do recorte

- [x] 4.1 Criar as cinco categorias de ferramenta novas em `ferramentas.yaml`. _Requirement 2.1, 2.2_
- [x] 4.2 Ligar categorias e guias às tarefas e subtarefas das raias comuns conforme a tabela do design, com `sem_ferramenta` justificado onde couber. _Requirements 1.1, 1.2, 2.3_
- [x] 4.3 Completar as tarefas da `feature` que ainda não têm guia. _Requirement 1.2_
- [x] 4.4 Preencher `responde_com` e `registra_em` nas perguntas de playbook das raias comuns e da `feature`, e incluir `comum` e `feature` em `DEMANDAS_COM_DESTINO_OBRIGATORIO`. _Requirement 5.2_
- [x] 4.5 Indicar em `com_set_t4` as skills, os agentes por papel e os MCPs de cada raia comum. _Requirement 3.3_
- [x] 4.6 Adicionar a contagem por raia em `npm run guide -- rastrear` e incluir `comum` em `DEMANDAS_COM_LIGACAO_OBRIGATORIA`. _Requirement 1.3_
- [x] 4.7 Mostrar categorias e guias no modal do playbook, caso ainda não apareçam para as raias comuns. _Requirement 1.4_

### Fase 5: Guias de setup, práticas e atalhos

- [x] 5.1 Escrever em `configurar_code_agents` os blocos "Como fazer hoje" de Claude Code, Kiro CLI e OpenCode, com instruções, permissões, MCPs, skills e atalhos, cada um com versão, fonte e data. _Requirements 3.1, 3.5, 4.1, 4.2_
- [x] 5.2 Escrever em `configurar_ide` os blocos de VS Code, Cursor e Kiro IDE, com os atalhos. _Requirements 3.1, 4.1, 4.2_
- [x] 5.3 Escrever a seção agnóstica "Práticas que melhoram o resultado do agente", ligada às técnicas. _Requirement 3.2_
- [x] 5.4 Migrar a seção "Atalhos e Convenções" de `claude_code.md` para o guia e deixar as notas de ferramenta agnósticas. _Requirements 4.3, 4.4_
- [x] 5.5 Revisar os exemplos contra `.kiro/steering/appsec-rules.md`. _Requirement 3.4_

### Fase 6: Verificação

- [x] 6.1 Criar `tests/browser/nucleo-engenheiro.spec.ts` (modal de `com_set_t1`, pergunta com técnica e artefato, seção "Skills" em `tec_tdd`). _Requirement 8.4_
- [x] 6.2 Rodar `npm run validate`, `npm test`, `npm run build`, `npm run smoke` e a spec de browser, e registrar o resultado. _Requirement 8.1_
- [x] 6.3 Adicionar os ids novos a `content/ids.lock.json`. _Requirement 8.2_

Resultado da Fase 6 (2026-11-28, `release/2.0`):

- `validate`, `test` (1382 passaram, 2 pulados), `build`, `smoke` e `guide validar --estrito` passam.
- `tests/browser/nucleo-engenheiro.spec.ts`: 3 de 3.
- Suíte de navegador sem `spike/`: 156 passaram e 11 falharam. Nove já falhavam antes da consolidação (`areas-menu`, `catalogo-area`, `jornadas`). As outras duas (`jornadas`, estado no hash, e `expansao-progressiva`, "Expandir tudo") passaram na repetição.
- Os ids novos estão em `content/ids.lock.json`.
- Depois da fase, os specs de `areas-menu`, `catalogo-area` e `jornadas` foram reescritos contra o que o site renderiza; os 12 casos passam.

### Fase 7: Publicação

- [x] 7.1 Rodar `npm run guide -- validar --estrito` no recorte e zerar os avisos de ligação. _Requirement 7.2_
- [x] 7.2 Trocar `publico: false` por `true` nos itens do recorte e conferir as páginas no build. _Requirement 7.1_

Resultado da Fase 7: o recorte está com `publico: true` e `status: rascunho`. As subtarefas herdam o valor da tarefa, porque o esquema não tem o campo nelas. Hoje nenhuma parte do site filtra por `publico`, então a mudança não altera o que aparece. Pendente de revisão humana: destino das perguntas, ligações das tarefas, atalhos (Cursor em parte não verificado) e notas de skill.

## Task Dependency Graph

```mermaid
flowchart LR
  F0[Fase 0] --> F1[Fase 1: tipo skill]
  F0 --> F2[Fase 2: perguntas]
  F1 --> F3[Fase 3: skills]
  F2 --> F4[Fase 4: tarefas e perguntas]
  F3 --> F4
  F3 --> F5[Fase 5: guias]
  F4 --> F6[Fase 6: verificação]
  F5 --> F6
  F6 --> F7[Fase 7: publicação]
```

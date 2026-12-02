# Requirements Document

Estado: concluída em 2026-11-28 (PR #12, v2.0.0).

## Introduction

Esta spec entrega o núcleo do kit para quem desenvolve: em cada raia que um engenheiro de software percorre, o kit diz com que ferramenta trabalhar, qual guia prático seguir, como preparar a IDE e os agentes de código, e o que cada pergunta-chave precisa produzir.

Hoje o conteúdo existe, mas está desligado do fluxo:

- As raias comuns (`content/guide/raias-comuns.yaml`) são percorridas por todas as demandas, e 43 das suas 50 tarefas não apontam para ferramenta, guia ou técnica. A raia de setup (`com_set`) já modela "Preparar o ambiente e as ferramentas", "Mapear papéis, skills e ferramentas por tarefa", "Criar ou refinar agentes, skills e ferramentas" e "Testar os agentes antes de usar", sem ligação com os guias `configurar_ide`, `configurar_code_agents`, `configurar_git_github` e `configurar_ci_cd`, que já existem.
- Só 4 dos 34 guias práticos são alcançáveis a partir de uma tarefa, todos em `feature.yaml`.
- As 12 categorias de ferramenta (`content/guide/catalogos/ferramentas.yaml`) não cobrem IDE, agente de código, instruções de agente, MCP nem skills, embora o catálogo já tenha `claude_code`, `cursor`, `kiro_ide`, `kiro_cli`, `github_copilot`, `visual_studio_code` e coleções de skills.
- As 409 perguntas-chave têm só `texto` e `depende_de`. Nada diz qual técnica responde à pergunta nem qual artefato registra a resposta, então a pergunta não leva a uma ação.

### Assumptions

- O recorte desta entrega são as raias comuns e a demanda `feature`. As demais demandas herdam o modelo em entregas posteriores, porque já passam pelas raias comuns.
- Os agentes de código cobertos primeiro são os usados no próprio repositório: Claude Code, Kiro (IDE e CLI) e OpenCode, mais GitHub Copilot e Cursor como alternativas de IDE. Codex e Gemini CLI permanecem como já estão em `configurar_code_agents`.
- Comandos, atalhos e versões entram nos blocos "Como fazer hoje", com fonte oficial e data de verificação. O que não for confirmado aparece como "não verificado".
- O conteúdo nasce em pt-BR. O overlay `en` fica fora desta entrega.
- A entrega não cria backend nem contas e mantém o site estático.

## Requirements

### Requirement 1: Ligar cada tarefa de quem desenvolve a ferramentas e guias
**User Story:** Como engenheiro de software, quero que cada tarefa e subtarefa que eu executo diga qual categoria de ferramenta usar e qual guia prático seguir, para sair do fluxo direto para o trabalho.

#### Acceptance Criteria
1. WHEN uma tarefa ou subtarefa das raias comuns ou da demanda `feature` tiver `papel` ou `apoio` igual a `dev`, `qa`, `devops`, `sre`, `seguranca`, `arquiteto` ou `engenheiro_de_ia` THE conteúdo SHALL declarar ao menos uma `categorias_ferramenta` ou `sem_ferramenta: true` com justificativa.
2. WHEN existir um guia prático que executa a tarefa THE tarefa SHALL apontá-lo em `guias_praticos`. No mínimo: `com_set_t1` aponta `configurar_ide`, `configurar_git_github`, `configurar_ci_cd` e `configurar_node_typescript` quando a stack for essa; `com_set_t5`, `com_set_t6` e `com_set_t7` apontam `configurar_code_agents` e `criar_agente`; `com_rev` aponta `fazer_code_review`; `com_val` e `com_e2e` apontam `escrever_testes`; `com_seg` aponta `proteger_codigo_dependencias_segredos`; `com_etg` aponta `fazer_deploy`; `com_mon` aponta `adicionar_observabilidade`; `com_evl` aponta `avaliar_modelo_ou_prompt`.
3. THE validação SHALL reportar, como aviso, tarefas do recorte sem categoria, sem guia e sem `sem_ferramenta`, e SHALL listar a contagem por raia em `npm run guide -- rastrear`.
4. WHEN a pessoa abrir o playbook de uma tarefa do recorte no diagrama THE modal SHALL mostrar as categorias de ferramenta e os guias práticos ligados, cada um como link para a nota.

### Requirement 2: Categorias de ferramenta para trabalhar com IA
**User Story:** Como engenheiro de software, quero categorias de ferramenta para IDE, agente de código, instruções de agente, MCP e skills, para comparar opções e escolher a que cabe no meu contexto.

#### Acceptance Criteria
1. THE catálogo `ferramentas.yaml` SHALL ganhar, com ids estáveis, as categorias: IDE e editor; agente de código; instruções e contexto de agente (AGENTS.md, CLAUDE.md, steering); servidores MCP e integrações; skills e extensões de agente.
2. EACH nova categoria SHALL apontar para ferramentas já existentes no catálogo (`content/pt-BR/tools/catalog`, `content/pt-BR/ai/tools`) em vez de duplicar notas, e SHALL ter ao menos duas ferramentas ligadas.
3. THE categorias sem uso hoje (`cf_revisao_de_codigo`, `cf_integracao_e_entrega_continuas`, `cf_seguranca_de_codigo`, `cf_sinalizadores_e_experimentos`) SHALL passar a ser usadas por ao menos uma tarefa do recorte, ou SHALL ter a ausência justificada no design.
4. WHEN uma ferramenta da categoria tiver preço, plano ou versão THE nota SHALL trazer fonte e data de verificação, ou "não verificado".

### Requirement 3: Preparar IDE e agentes de código para bons resultados
**User Story:** Como engenheiro de software, quero um caminho de setup da IDE e dos agentes de código, com as instruções, permissões, MCPs e skills recomendados por raia, para obter resultados melhores desde o primeiro uso.

#### Acceptance Criteria
1. THE guias `configurar_ide` e `configurar_code_agents` SHALL ter um bloco "Como fazer hoje" por agente coberto, com: instalação e autenticação; arquivo de instruções do projeto e o que ele deve conter (comandos de build e teste, regras do repositório, limites); permissões com menor privilégio; MCPs com escopo mínimo; e como validar o setup com uma mudança pequena revisada por pessoa.
2. THE conteúdo SHALL trazer as práticas que melhoram o resultado do agente, cada uma ligada a uma técnica do catálogo quando existir: planejar antes de editar, spec antes do código, contexto mínimo e relevante, critério de pronto verificável, verificação pelo próprio agente (testes, build), sessões curtas por tarefa e revisão humana do diff.
3. THE tarefa `com_set_t4` ("Mapear papéis, skills e ferramentas por tarefa") SHALL indicar, por raia comum, quais skills, agentes por papel e MCPs ajudam, apontando para notas existentes do catálogo ou para os agentes de `.agents/roles/`.
4. THE conteúdo SHALL respeitar as regras de AppSec do repositório: nada de segredos nos exemplos, credenciais só por variável de ambiente ou gerenciador de segredos, e permissões que nunca desligam checagens de segurança.
5. IF uma recomendação depender do plano ou da conta do agente THEN o conteúdo SHALL dizer isso e trazer a fonte oficial e a data.

### Requirement 4: Atalhos e convenções no guia prático
**User Story:** Como engenheiro de software, quero os atalhos, comandos e convenções mais úteis da IDE e de cada agente de código no guia prático, para trabalhar mais rápido sem procurar na documentação.

#### Acceptance Criteria
1. THE guias `configurar_ide` e `configurar_code_agents` SHALL listar, no bloco "Como fazer hoje" de cada ferramenta coberta, atalhos e comandos agrupados por intenção (navegar, editar, planejar, revisar, desfazer, trocar contexto), com o sistema operacional quando o atalho variar.
2. EACH lista de atalhos SHALL trazer versão da ferramenta, fonte oficial e data de verificação.
3. THE notas de ferramenta (por exemplo `claude_code`, `kiro_ide`, `cursor`) SHALL ficar agnósticas: descrevem o que a ferramenta é, quando usar e as alternativas, e apontam para o guia prático em vez de manter atalhos e convenções próprios. A seção "Atalhos e Convenções" de `claude_code.md` SHALL migrar para o guia.
4. THE atalhos SHALL ficar em um único lugar por ferramenta, dentro do guia. Tarefas e notas SHALL apontar para esse lugar e nunca copiar a lista.

### Requirement 5: Ligar a pergunta-chave à técnica e ao artefato
**User Story:** Como pessoa que executa uma tarefa, quero saber, para cada pergunta-chave, com qual técnica respondê-la e em qual artefato registrar a resposta, para que a pergunta vire uma ação verificável.

#### Acceptance Criteria
1. THE modelo de pergunta-chave SHALL aceitar o campo `responde_com` (ids de técnica) e o campo `registra_em` (ids de artefato), ambos validados contra os catálogos.
2. WHEN uma pergunta-chave do recorte for usada por um playbook THE pergunta SHALL ter ao menos um `responde_com` ou um `registra_em`. Exemplo: "Qual resultado de negócio muda, e como vamos saber?" responde com a técnica de métricas e metas e registra em um artefato de métricas de sucesso.
3. THE validação SHALL reportar pergunta com id inexistente em `responde_com` ou `registra_em` como erro (`REF_QUEBRADA`), e pergunta do recorte sem nenhum dos dois como aviso (`PERGUNTA_SEM_DESTINO`).
4. WHEN a pessoa abrir uma pergunta-chave no modal THE modal SHALL mostrar "Como responder" (técnicas) e "Onde registrar" (artefatos) como links, além de onde a pergunta é citada.
5. WHEN a página de uma técnica ou de um artefato for gerada THE página SHALL listar as perguntas-chave que ela responde ou registra, mantendo a navegação nos dois sentidos.

### Requirement 6: Catálogo de skills individuais
**User Story:** Como engenheiro de software, quero consultar as skills de agente mais usadas e relevantes, uma por nota, com os papéis que as usam, as tarefas e subtarefas onde ajudam e as técnicas que implementam, para escolher a skill certa em cada raia.

#### Acceptance Criteria
1. THE schema SHALL ganhar o tipo `skill`, com id estável, nota em `content/pt-BR/ai/skills/<id>.md` e página no Catálogo.
2. EACH nota de skill SHALL declarar: a coleção de origem (link para a ferramenta da coleção); os agentes compatíveis; os papéis que a usam (ids de `papeis`); as tarefas e subtarefas onde ajuda (ids do guia); as técnicas que implementa (ids de `tecnicas`); os artefatos que produz (ids de `artefatos`); a fonte oficial (repositório e caminho do `SKILL.md`), a licença e a data de verificação.
3. THE nota SHALL dizer o que a skill faz, quando usar, quando evitar e os riscos de permissão (por exemplo, skills que abrem PR ou mexem em trackers exigem confirmação humana).
4. THE primeira leva SHALL cobrir as 21 skills fixadas em `skills-lock.json` e as skills mais usadas das coleções `anthropic_skills` e `superpowers`, e cada skill escolhida SHALL ter o motivo da escolha registrado no design.
5. THE notas de coleção (`anthropic_skills`, `superpowers`, `awesome_copilot`, `awesome_claude_skills`, `claude_skills_library`, `claude_plugins_official`) SHALL listar as skills catalogadas daquela coleção como links, em vez de só descrever a coleção.
6. WHEN a página de um papel, tarefa, subtarefa, técnica ou artefato for gerada THE página SHALL listar as skills que apontam para ela. O playbook no modal do diagrama SHALL mostrar as skills da tarefa.
7. THE validação SHALL reportar como erro um id inexistente em qualquer campo de ligação da skill, e como aviso uma skill sem papel, sem tarefa ou sem técnica.
8. THE tipo `skill` SHALL ser filtrável no Catálogo por papel, técnica e coleção.

### Requirement 7: Publicação do recorte
**User Story:** Como mantenedor, quero publicar o recorte ao fim da entrega, para que o núcleo fique visível no site.

#### Acceptance Criteria
1. WHEN a entrega for concluída THE tarefas, subtarefas, playbooks e perguntas-chave das raias comuns e da demanda `feature`, as categorias de ferramenta novas, as notas de skill e os guias alterados SHALL ficar com `publico: true`.
2. THE itens publicados SHALL passar pela validação sem avisos de ligação do recorte (Requirements 1.3, 5.3 e 6.7).

### Requirement 8: Verificar a entrega
**User Story:** Como mantenedor, quero que a entrega seja verificada pelos mesmos gates do repositório, para que o núcleo não regrida.

#### Acceptance Criteria
1. WHEN `npm run validate` e `npm test` forem executados THE checks SHALL passar, e os testes não SHALL depender de contagens fixas de conteúdo.
2. THE ids novos SHALL entrar em `content/ids.lock.json` sem reutilizar ids existentes.
3. THE schema e os tipos gerados SHALL incluir `responde_com` e `registra_em`, e o teste de paridade do guia SHALL cobrir os novos campos.
4. THE spec de browser do modal SHALL cobrir uma tarefa de `com_set` com guias e categorias, e uma pergunta-chave com técnica e artefato.

## Non-Functional Requirements

- **Um conceito, uma nota:** tarefas, perguntas e guias apontam para técnicas, artefatos, ferramentas e atalhos, e nunca copiam o conteúdo deles.
- **Agnóstico onde envelhece:** os passos dos guias valem para qualquer agente. Comandos, atalhos e planos ficam nos blocos "Como fazer hoje", com versão e data.
- **Segurança:** exemplos sem segredos, com menor privilégio e sem desligar controles, conforme `.kiro/steering/appsec-rules.md`.
- **Medição de utilidade:** cada pergunta real do mantenedor que o núcleo não responder vira issue com o rótulo `lacuna`.

## Decisões

1. **Skills são um tipo próprio** (Requirement 6). As coleções apontam para as skills, e cada skill documenta papéis, tarefas, subtarefas, técnicas e artefatos.
2. **Atalhos e convenções moram no guia prático** (Requirement 4). As notas de ferramenta ficam agnósticas.
3. **O recorte é publicado** ao fim da entrega (Requirement 7).

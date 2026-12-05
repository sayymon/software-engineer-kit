# Implementation Plan

## Overview

Este plano junta o P0 (ferramentas e conceitos que faltavam) com o mapa P1 (ferramentas, técnicas, conceitos e fundamentos). A ordem ataca primeiro o que fecha lacuna visível, depois as âncoras que destravam várias notas, e por último a cauda longa.

Base: `main` em `82fd6f5`, já com os PRs #36, #37, #38 e #40. O modelo atual não tem faixas: a ferramenta declara `categorias` e `destaques`, o preço vive em `content/data/precos`, o índice de specs é gerado por `npm run specs` e todo id novo entra no lock com `npm run ids:lock`.

Cada fase termina com `npm run validate` e `npm run relatorio:nivel` passando. Fases que mexem em categoria, catálogo ou preço rodam também `npm run test:area -- catalogo`.

## Convenções

- Nota nova segue o Template-Ferramenta da fronteira correta, com `dataVerificacao` do dia e licença lida na fonte.
- A nota declara `categorias` e `destaques` com `nivel` e `criterio` verificável. Conceito abstrato não cita fornecedor.
- Todo produto tem `Preco_estruturado` em `content/data/precos`, mesmo gratuito. O caminho final é o que `npm run precos:organizar` mandar.
- Stack que aponta para `tabela:<id>` de ferramenta que ganhou nota troca a referência por `[[<id>|<Nome>]]`.
- Row com hífen vira nota com underscore.
- Categoria e nota novas nascem `status: rascunho` e `publico: false`.
- Nenhum preço é estimado.
- A spec declara `Estado:` e o índice é regenerado com `npm run specs`.
- Todo id novo entra em `content/ids.lock.json` com `npm run ids:lock` no mesmo commit.
- O check `nivel` está em modo erro: nota abstrata não liga ferramenta concreta.
- Rodar `npm run lint` antes do commit.

## Tasks

### Fase 0: base e decisões

- [x] 0.1 Confirmar a fronteira: engenharia em `content/pt-BR/tools`, produto de IA e criativo em `content/pt-BR/ai`
  - _Requisitos: 1.1, 1.2, 1.3, 1.4_
- [x] 0.2 Confirmar o enquadramento do Antigravity (CLI, IDE ou plataforma) em fonte oficial. Sem confirmação, registrar `não verificado`
  - _Requisitos: 2.3_
- [x] 0.3 Revisar a lista do Lote B e do Lote C com o dono do produto antes de executar o Lote A (a revisão foi pulada antes da execução; o dono aceitou os lotes entregues no PR #70 em 2026-12-05)
  - _Requisitos: 9.1, 9.2_
- [x] 0.4 Manter a linha `Estado:` no `requirements.md` e regenerar `.kiro/specs/README.md` com `npm run specs`
  - _Requisitos: 10.7_
- [x] 0.5 Confirmar os gates já na `main`: tipos no `validate`, Biome, `nivel` em erro e lock obrigatório. Incluir `npm run lint` e `npm run ids:lock` na rotina
  - _Requisitos: 10.8, 10.9, 10.10_

### Fase 1: agentes de código (P0)

- [x] 1.1 Criar a nota `codex_cli` a partir da row `openai-codex`, com empresa OpenAI, `categorias` e `destaques`
  - _Requisitos: 2.1, 2.2, 2.4, 2.5_
- [x] 1.2 Criar a nota `gemini_cli` a partir da row `gemini-cli`, com empresa Google
  - _Requisitos: 2.1, 2.2_
- [x] 1.3 Criar a nota `google_antigravity` a partir da row `google-antigravity`, com o enquadramento do 0.2
  - _Requisitos: 2.1, 2.2, 2.3_
- [x] 1.4 Criar as notas `cline` e `aider`, com empresa criada quando faltar
  - _Requisitos: 2.1, 2.4_
- [x] 1.5 Remover as rows `openai-codex`, `gemini-cli`, `google-antigravity`, `cline` e `aider` do backlog e renomear os preços para os ids das notas
  - _Requisitos: 2.6_
- [x] 1.6 Trocar as referências `tabela:` dessas ferramentas nas stacks e conferir que cada nota declara `agente_codigo` com destaque
  - _Requisitos: 2.2, 2.5_
- [x] 1.7 Rodar `npm run ids:lock` e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 1.8 Commit `feat(catalogo): notas de codex gemini antigravity cline e aider`
  - _Requisitos: 10.1_

### Fase 2: geração 3D e música (P0)

- [x] 2.1 Criar a categoria `geracao_3d` em `ai/categories`, com `grupo: Criação e mídia` e links para imagem, vídeo e referências 3D
  - _Requisitos: 3.1, 3.5_
- [x] 2.2 Criar as notas `meshy`, `tripo` e `spline`, com empresas, licença e preço estruturado
  - _Requisitos: 3.2, 3.3_
- [x] 2.3 Declarar `categorias: [[geracao_3d]]` e `destaques` nas três notas e conferir que a categoria mostra as três
  - _Requisitos: 3.4_
- [x] 2.4 Criar a nota `udio` e completar as declarações de `suno` e `elevenlabs` em `musica_audio`, sem recriar Suno
  - _Requisitos: 4.1, 4.2, 4.3_
- [x] 2.5 Rodar `npm run ids:lock`, `npm run precos:organizar` e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 2.6 Commit `feat(catalogo): geracao 3d e musica`
  - _Requisitos: 10.1_

### Fase 3: aplicações periféricas (P0)

- [x] 3.1 Criar `fundamentals/seguranca/aplicacoes_perifericas.md`, agnóstico, com origem, risco, efeito e os oito eixos de segurança
  - _Requisitos: 5.1, 5.2, 5.3, 5.4_
- [x] 3.2 Criar a nota `artex` em `tools/catalog`, com licença AGPL-3.0, preço estruturado gratuito, fonte e data
  - _Requisitos: 5.5_
- [x] 3.3 Listar `artex` em `seguranca_ofensiva` e ligar o conceito no `hub_seguranca`, com o sentido concreto para abstrato
  - _Requisitos: 5.6, 5.7_
- [x] 3.4 Rodar `npm run ids:lock`, `npm run precos:organizar` e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 3.5 Commit `feat(seguranca): aplicacoes perifericas e artex`
  - _Requisitos: 10.1_

### Fase 4: fundamentos do Lote A (P1)

- [x] 4.1 Criar `fundamentals/complexity/analise_de_complexidade.md`, com custo assintótico e ligação para os 47 algoritmos
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.2 Criar `fundamentals/networking/fundamentos_de_redes.md`, cobrindo TCP/IP, DNS, TLS, HTTP/2 e HTTP/3, proxy e balanceamento
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.3 Criar `fundamentals/concurrency/concorrencia_e_paralelismo.md`, cobrindo processo, thread, locks, atômicos, async e backpressure
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.4 Criar `fundamentals/databases/modelagem_indices_e_transacoes.md`, cobrindo normalização, índices, transações, isolamento e planos de consulta
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.5 Criar `fundamentals/distributed-systems/consistencia_e_consenso.md`, cobrindo CAP, PACELC, consistência, consenso, relógios e falhas parciais
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.6 Criar `fundamentals/seguranca/seguranca_por_design.md`, cobrindo superfície de ataque, modelagem de ameaças, identidade, privacidade e cadeia de suprimentos
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.7 Criar `fundamentals/platform-engineering/plataforma_e_devex.md`, cobrindo plataforma interna, golden path, autonomia e carga cognitiva
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.8 Criar `fundamentals/testing/teoria_de_testes.md`, cobrindo oráculos, dublês, testing trophy e risco
  - _Requisitos: 6.1, 6.2, 6.3_
- [x] 4.9 Revisar as 9 notas e ligar as novas no `hub_fundamentals`: cada uma aponta para padrões, técnicas e categorias, sem ligar ferramenta concreta, sem duplicar padrão e sem citar fornecedor
  - _Requisitos: 6.4, 10.2, 10.6, 10.10_
- [x] 4.10 Rodar `npm run ids:lock` e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 4.11 Commit `feat(fundamentos): ancoras de complexidade redes concorrencia bancos distribuidos seguranca plataforma e testes`
  - _Requisitos: 10.1_

### Fase 5: técnicas do Lote A (P1)

- [x] 5.1 Adicionar as técnicas de teste: `tec_property_based_testing`, `tec_mutation_testing`, `tec_fuzzing`
  - _Requisitos: 7.1, 7.2_
- [x] 5.2 Adicionar as técnicas de confiabilidade e desempenho: `tec_chaos_engineering`, `tec_profiling_e_flame_graph`
  - _Requisitos: 7.1, 7.2, 7.3_
- [x] 5.3 Adicionar as técnicas de entrega: `tec_trunk_based_development`, `tec_commits_convencionais`, `tec_metricas_dora_e_fluxo`
  - _Requisitos: 7.1, 7.2_
- [x] 5.4 Adicionar as técnicas de segurança, dados e plataforma: `tec_atestacao_de_cadeia_de_suprimentos`, `tec_gestao_de_superficie_de_ataque`, `tec_contrato_de_dados`, `tec_platform_engineering`
  - _Requisitos: 7.1, 7.2, 7.3_
- [x] 5.5 Conferir `status: rascunho` e `publico: false` nas 12 técnicas e rodar `npm run validate`
  - _Requisitos: 7.4, 10.1_
- [x] 5.6 Rodar `npm run ids:lock`, atualizar a paridade do guia e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 5.7 Commit `feat(guia): tecnicas de teste resiliencia entrega seguranca dados e plataforma`
  - _Requisitos: 10.1_

### Fase 6: ferramentas do Lote A (P1)

- [x] 6.1 Criar ou ajustar as rows e as empresas das 14 ferramentas, com licença e fonte
  - _Requisitos: 8.2, 8.4_
- [x] 6.2 Criar o preço estruturado das 14 ferramentas e rodar `npm run precos:organizar`
  - _Requisitos: 8.2, 8.5_
- [x] 6.3 Notas de teste e acessibilidade: `pact`, `msw`, `stryker`, `axe_core`, `lighthouse`
  - _Requisitos: 8.1_
- [x] 6.4 Notas de observabilidade: `loki` e `tempo`
  - _Requisitos: 8.1_
- [x] 6.5 Notas de Kubernetes e segurança: `kubescape`, `keda`, `cert_manager`
  - _Requisitos: 8.1_
- [x] 6.6 Notas de entrega, documentação e dados: `act`, `mkdocs`, `openmetadata`, `soda`
  - _Requisitos: 8.1_
- [x] 6.7 Declarar `categorias` e `destaques` nas 14 notas e trocar as referências `tabela:` das stacks que as citam
  - _Requisitos: 8.3, 8.6_
- [x] 6.8 Rodar `npm run ids:lock`, `npm run precos:organizar` e `npm run lint`
  - _Requisitos: 10.8, 10.9_
- [x] 6.9 Commit `feat(catalogo): ferramentas do lote a`
  - _Requisitos: 10.1_

### Fase 7: Lote B (P1)

- [x] 7.1 Fundamentos: `ddd_tatico`, `identidade_e_acesso`, `contratos_de_dados_e_lakehouse`, `acessibilidade_e_i18n`, `confiabilidade_e_dr`
  - _Requisitos: 9.1_
- [x] 7.2 Fundamentos: `multi_tenancy`, `storage_engines`, `finops_e_custo_unitario`, `principios_de_design`, `mlops_e_dados_de_ia`
  - _Requisitos: 9.1_
- [x] 7.3 Técnicas: testing trophy, ATDD, risk-based testing, equivalence/boundary/pairwise, soak e spike, blue-green, rolling, shadow traffic, dark launch, release train
  - _Requisitos: 9.1_
- [x] 7.4 Técnicas: tech radar, architecture fitness, evolutionary architecture, RICE, story mapping, opportunity solution tree, guardrail metrics, data lineage
  - _Requisitos: 9.1_
- [x] 7.5 Ferramentas: `fast_check`, `kube_bench`, `kube_hunter`, `external_secrets`, `docusaurus`, `sphinx`, `iceberg`, `hudi`, `circleci`, `buildkite`, `bitbucket`
  - _Requisitos: 9.1_
- [x] 7.6 Rodar `npm run ids:lock`, `npm run precos:organizar`, `npm run relatorio:precos` e os testes de conteúdo e catálogo
  - _Requisitos: 10.1, 10.8, 10.9_
- [x] 7.7 Commit do Lote B
  - _Requisitos: 10.1_

### Fase 8: Lote C e criativas (P2)

- [x] 8.1 Conceitos: CRDT, cell-based, consistent hashing, teoria de filas, green software, métricas de produto
  - _Requisitos: 9.2_
- [x] 8.2 3D de produção: `blender`, `unity`, `godot`
  - _Requisitos: 9.3_
- [x] 8.3 Vídeo: `sora`, `veo`, `kling`, `pika`, `luma`, `wan`
  - _Requisitos: 9.3_
- [x] 8.4 Imagem: `flux`, `ideogram`, `recraft`
  - _Requisitos: 9.3_
- [x] 8.5 Apresentação: `gamma`, `tome`
  - _Requisitos: 9.3_
- [x] 8.6 Avatar e áudio: `heygen`, `synthesia`, `murf`, `playht`
  - _Requisitos: 9.3_
- [x] 8.7 Varredura das stacks com mais `tabela:`, começando por agente com ferramentas e memória, RAG em produção e pipeline de dados
  - _Requisitos: 9.4_

### Fase 9: fechamento

- [x] 9.1 Rodar `npm run validate`, `npm run relatorio:nivel`, `npm run test:area -- conteudo`, `npm run test:area -- catalogo` e `npm run specs`
  - _Requisitos: 10.1, 10.7_
- [x] 9.2 Rodar `npm run lint`
  - _Requisitos: 10.8_
- [x] 9.3 Rodar `npm run build` e `npm run smoke` se o site for tocado
  - _Requisitos: 10.1_
- [x] 9.4 Contar as referências `tabela:` restantes e comparar com as 337 da medição inicial (310 restantes)
  - _Requisitos: 11.3_
- [x] 9.5 Registrar em `docs/registros/dividas-tecnicas.md` a dívida estrutural que sobrar, com data e evidência (DT-27; era DT-20 até 2026-12-04, número repetido)
  - _Requisitos: 11.2_
- [x] 9.6 Abrir o PR com o resumo das fases, os números antes e depois e o que ficou no Lote B e C
  - _Requisitos: 11.1_

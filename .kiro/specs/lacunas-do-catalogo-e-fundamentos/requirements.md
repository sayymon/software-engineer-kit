# Requirements Document

Estado: concluída em 2026-12-05 (PR #70). Junta o plano P0 com o mapa P1; Lotes B e C aceitos pelo dono depois da entrega. As referências `tabela:` restantes seguem na dívida DT-27.

## Medição de 2026-12-02

Base: `main` em `5c7a1da` (PR #36). A spec junta dois trabalhos que estavam separados: o plano P0, com as ferramentas e os conceitos que faltavam (agentes de código, geração 3D, música e aplicações periféricas), e o mapa holístico P1, com ferramentas, técnicas, conceitos e fundamentos ausentes do kit.

A medição que sustenta o mapa:

- 488 notas em `content/pt-BR/tools/catalog`, 143 categorias.
- 59 notas em `content/pt-BR/ai/tools`, 33 categorias.
- 1.097 linhas de backlog em `content/data/tabela`, com 337 referências `tabela:` restantes, todas em stacks.
- 121 padrões em `content/pt-BR/fundamentals/patterns`, mais de 100 técnicas no guia, 47 algoritmos, 19 estruturas de dados e 24 licenças.
- Codex CLI (`openai-codex`), Gemini CLI (`gemini-cli`) e Google Antigravity (`google-antigravity`) têm row e nenhuma nota. A categoria não lista mais por faixa: a ferramenta declara `destaques`.
- Suno tem nota em `ai/tools/suno.md`. Meshy não existe em nenhum catálogo. ARTEX não existe. Não há categoria de geração 3D.

### Mudanças estruturais consideradas

- PR #36, já na `main`, removeu as faixas das categorias. A descoberta agora é por `categorias` e `destaques` (`nivel` e `criterio`) declarados pela ferramenta, e a categoria mostra quem declara.
- PR #34, já na `main`, calcula o preço da categoria a partir dos planos em `content/data/precos/<grupo>/<produto>.json`.
- PR #28, já na `main`, fez os destaques serem declarados pela ferramenta.
- PR #35, já na `main`, criou a linha `Estado:` e o índice gerado `.kiro/specs/README.md`.
- PR #37, já na `main`, adiciona o check de tipos no `validate`, o Biome como formatador e linter, imports de `lib` só pelo alias `@lib` e preview estável.
- PR #38, já na `main`, transforma o check `nivel` em erro: nota abstrata ou guia não pode apontar por wikilink ou `tabela:` para item concreto.
- PR #40, já na `main`, exige que todo id novo esteja em `content/ids.lock.json`; `npm run ids:lock` acrescenta os que faltam.

### Fora de escopo

- Overlay `en`, site, UX e grafo 3D.
- Mover as 488 notas de engenharia ou reescrever os 121 padrões existentes.
- Nota por fornecedor em conteúdo abstrato, que a regra de conteúdo agnóstico proíbe.
- Reintroduzir faixas nas categorias.
- Varredura completa das 337 referências `tabela:` em stacks nesta entrega. As que sobrarem viram dívida registrada (Requisito 11).

## Glossary

- **Nota_atomica**: arquivo de ferramenta em `content/pt-BR/tools/catalog/<id>.md` ou `content/pt-BR/ai/tools/<id>.md`, com id igual ao nome do arquivo.
- **Row**: linha de ferramenta em `content/data/tabela/*.json`. O conjunto de rows é o backlog.
- **Tabela**: referência `tabela:<id>` usada em stack quando a ferramenta só tem row, sem nota.
- **Destaque**: declaração da ferramenta em `destaques: [{categoria, nivel, criterio}]`. Níveis: `essencial`, `custo-beneficio`, `qualidade-maxima`.
- **Preco_estruturado**: arquivo `content/data/precos/<grupo>/<produto>.json` com os planos do produto, no schema de `lib/schema/planos.ts`.
- **Fronteira**: divisão entre `content/pt-BR/tools` (engenharia) e `content/pt-BR/ai` (produto de IA).
- **Ancora**: nota de fundamento que explica um domínio e aponta para os padrões e as ferramentas dele.
- **Lote_A**: lacunas de maior alavancagem, que destravam várias notas.
- **Lote_B**: lacunas relevantes, sem bloquear o Lote A.
- **Lote_C**: lacunas de cauda longa e criativas.
- **Estado**: linha `Estado:` no topo do `requirements.md`, lida por `npm run specs`.

## Requirements

### Requirement 1: Fronteira dos catálogos (P0)

**User Story:** Como mantenedor, quero uma regra clara de onde cada nota mora, para não duplicar Suno, Codex e afins.

#### Acceptance Criteria

1. THE notas de agente de código e de IA criativa SHALL ficar em `content/pt-BR/ai/`.
2. THE notas de ferramenta de engenharia SHALL ficar em `content/pt-BR/tools/catalog/`.
3. THE nota `suno` SHALL permanecer em `content/pt-BR/ai/tools/` e ser referenciada, sem nota duplicada.
4. THE execução SHALL não mover nenhuma das 488 notas existentes.

### Requirement 2: Agentes de código (P0)

**User Story:** Como engenheiro que compara agentes de código, quero que Codex, Gemini CLI e Antigravity existam como nota, não só como row.

#### Acceptance Criteria

1. THE notas `codex_cli`, `gemini_cli`, `google_antigravity`, `cline` e `aider` SHALL existir em `content/pt-BR/ai/tools/`.
2. THE cada nota SHALL declarar `categorias` com `agente_codigo` e `destaques` com `nivel` e `criterio` verificável.
3. THE nota `google_antigravity` SHALL declarar explicitamente se a ferramenta é CLI, IDE ou plataforma. Sem fonte que confirme o enquadramento, o campo SHALL registrar `não verificado`.
4. THE notas novas SHALL ter nota de empresa competente em `content/pt-BR/ai/companies/`, criada quando faltar.
5. THE stacks que hoje apontam para `tabela:` dessas ferramentas SHALL trocar a referência por `[[id|Nome]]`.
6. THE row da ferramenta promovida SHALL ser removida do backlog no mesmo commit, para manter uma ferramenta, uma fonte. O preço existente SHALL ser renomeado para o id da nota.

### Requirement 3: Geração 3D (P0)

**User Story:** Como pessoa que usa IA para criar assets, quero encontrar modelagem 3D no kit, não só WebGL.

#### Acceptance Criteria

1. THE categoria `geracao_3d` SHALL existir em `content/pt-BR/ai/categories/`, com `grupo: Criação e mídia`.
2. THE notas `meshy`, `tripo` e `spline` SHALL existir em `content/pt-BR/ai/tools/`, cada uma com empresa, `categorias` e `destaques`.
3. THE cada nota paga SHALL ter `Preco_estruturado` em `content/data/precos/`.
4. THE categoria SHALL terminar com ao menos três notas e `excecao` vazia.
5. THE categoria SHALL apontar para as categorias vizinhas de imagem, vídeo e referências 3D.

### Requirement 4: Música e áudio (P0)

**User Story:** Como pessoa que gera música com IA, quero uma categoria com opções reais, não nomes sem nota.

#### Acceptance Criteria

1. THE notas `suno`, `udio` e `elevenlabs` SHALL declarar `categorias` com `musica_audio`.
2. THE cada nota SHALL declarar `destaques` com `nivel` e `criterio`.
3. THE nota `suno` SHALL ser referenciada, não recriada.

### Requirement 5: Aplicações periféricas (P0)

**User Story:** Como engenheiro ou arquiteto, quero reconhecer software criado fora do core, entender o risco e saber o que exigir antes de integrar.

#### Acceptance Criteria

1. THE nota `aplicacoes_perifericas` SHALL existir em `content/pt-BR/fundamentals/seguranca/`.
2. THE nota SHALL ser agnóstica: nenhuma empresa, ferramenta ou versão no corpo.
3. THE nota SHALL cobrir a origem (time fora do core, tecnologia fora da matriz, necessidade funcional), o motivo do risco (sem reuso, sem fundamentos, integração frouxa) e o efeito (vetor de escalada de privilégio).
4. THE nota SHALL definir critérios de segurança em oito eixos: inventário e dono; superfície e exposição; identidade e autorização; isolamento e rede; dados e retenção; cadeia de suprimentos e licença; integração com o core (contrato, SSO, limite de taxa, idempotência); observabilidade, resposta e descomissionamento.
5. THE nota concreta `artex` SHALL existir em `content/pt-BR/tools/catalog/`, com licença AGPL-3.0 lida na fonte, `Preco_estruturado` gratuito e data de verificação.
6. THE `artex` SHALL declarar `seguranca_ofensiva` em `categorias`, e o `hub_seguranca` SHALL apontar para o conceito.
7. THE sentido da ligação SHALL ser da nota concreta para a abstrata, nunca o contrário.

### Requirement 6: Fundamentos do Lote A (P1)

**User Story:** Como pessoa que está aprendendo ou revisando um domínio, quero uma âncora que explique o fundamento e conecte padrões e ferramentas.

#### Acceptance Criteria

1. THE notas de fundamento SHALL existir nos caminhos e ids: `distributed-systems/consistencia_e_consenso`, `networking/fundamentos_de_redes`, `databases/modelagem_indices_e_transacoes`, `seguranca/seguranca_por_design`, `seguranca/aplicacoes_perifericas`, `platform-engineering/plataforma_e_devex`, `testing/teoria_de_testes`, `complexity/analise_de_complexidade` e `concurrency/concorrencia_e_paralelismo`.
2. THE cada nota SHALL apontar para os padrões existentes que a implementam, sem reescrever o conteúdo deles.
3. THE cada nota SHALL apontar para os padrões, as técnicas e as categorias que aplicam o fundamento. Ferramenta concreta não é citada na nota abstrata; o vínculo aparece em "Referenciado por" quando a ferramenta declara o padrão.
4. THE notas SHALL ser agnósticas de fornecedor e de linguagem, salvo quando o fundamento for específico de uma linguagem.

### Requirement 7: Técnicas do Lote A (P1)

**User Story:** Como engenheiro, quero que o guia tenha as técnicas que mudam decisão de teste, entrega, segurança e plataforma.

#### Acceptance Criteria

1. THE `content/guide/catalogos/tecnicas.yaml` SHALL ganhar as técnicas `tec_property_based_testing`, `tec_mutation_testing`, `tec_fuzzing`, `tec_chaos_engineering`, `tec_profiling_e_flame_graph`, `tec_trunk_based_development`, `tec_commits_convencionais`, `tec_atestacao_de_cadeia_de_suprimentos`, `tec_gestao_de_superficie_de_ataque`, `tec_contrato_de_dados`, `tec_platform_engineering` e `tec_metricas_dora_e_fluxo`.
2. THE cada técnica SHALL preencher `descricao`, `quando_usar`, `quando_evitar`, `como_aplicar` e `resultado_esperado`, no padrão das técnicas existentes.
3. THE técnica já coberta por padrão SHALL apontar para o padrão em vez de duplicar o conceito. Exemplos: `tec_chaos_engineering` aponta para `circuit_breaker` e `timeout`; `tec_gestao_de_superficie_de_ataque` aponta para `threat_modeling`.
4. THE técnica nova SHALL nascer com `status: rascunho` e `publico: false`.

### Requirement 8: Ferramentas do Lote A (P1)

**User Story:** Como engenheiro, quero nota nas ferramentas que hoje só aparecem como nome solto no backlog.

#### Acceptance Criteria

1. THE notas SHALL existir para: `pact`, `axe_core`, `lighthouse`, `msw`, `stryker`, `loki`, `tempo`, `kubescape`, `keda`, `cert_manager`, `act`, `mkdocs`, `openmetadata` e `soda`.
2. THE cada nota SHALL seguir o Template-Ferramenta da fronteira correta, com empresa, licença lida e `Preco_estruturado`.
3. THE cada nota SHALL declarar `categorias` e `destaques` com `nivel` e `criterio`.
4. THE empresas que faltarem SHALL ser criadas na mesma tarefa.
5. THE `content/data/precos` SHALL ser organizado com `npm run precos:organizar` depois das notas.
6. THE stacks que apontam para `tabela:` de uma ferramenta que ganhou nota SHALL trocar a referência por `[[id|Nome]]`.
7. THE row de ferramenta promovida SHALL ser removida do backlog e o preço existente SHALL ser renomeado para o id da nota.

### Requirement 9: Lotes B, C e criativas (P1 e P2)

**User Story:** Como mantenedor, quero que o que não entra agora fique registrado com prioridade, sem sumir.

#### Acceptance Criteria

1. THE `tasks.md` SHALL listar o Lote B com, no mínimo: DDD tático, identidade e acesso, contratos de dados e lakehouse, acessibilidade e i18n, confiabilidade e DR, multi-tenancy, motores de armazenamento, FinOps, princípios de design e MLOps.
2. THE `tasks.md` SHALL listar o Lote C com, no mínimo: CRDT, cell-based, consistent hashing, teoria de filas, green software e métricas de produto.
3. THE `tasks.md` SHALL listar as ferramentas criativas: vídeo, imagem, apresentação, avatar, áudio e 3D de produção.
4. THE itens não executados SHALL permanecer desmarcados e rastreáveis, sem virar promessa silenciosa.

### Requirement 10: Evidência, estilo e validação

**User Story:** Como mantenedor, quero que a entrega passe nos mesmos gates do resto do repositório.

#### Acceptance Criteria

1. THE execução SHALL rodar `npm run validate`, `npm run relatorio:nivel` e `npm run test:area -- conteudo`. Quando mexer em categoria, catálogo ou preço, SHALL rodar também `npm run test:area -- catalogo`.
2. THE preço SHALL ser estruturado em `content/data/precos`, com status, fonte e data. Licença SHALL ser lida na fonte. ARTEX SHALL registrar AGPL-3.0.
3. THE texto de `content/` SHALL não ter travessão nem emoji.
4. THE id SHALL seguir `^[a-z][a-z0-9]*(_[a-z0-9]+)*$`. Row com hífen vira nota com underscore.
5. THE `content/ids.lock.json` SHALL conter os ids criados.
6. THE conceito já existente como padrão SHALL ser reutilizado, não duplicado.
7. THE spec SHALL declarar `Estado:` e o `.kiro/specs/README.md` SHALL ser regenerado com `npm run specs`.
8. THE execução SHALL rodar `npm run lint` no Biome e contar com o check de tipos dentro do `npm run validate`, ambos já na `main` pelo PR #37.
9. THE cada fase que cria id SHALL rodar `npm run ids:lock` antes do commit. Id novo fora do lock SHALL falhar no `validate`.
10. THE nota abstrata SHALL não apontar para item concreto, conforme o check `nivel` em modo erro do PR #38.

### Requirement 11: Registro das lacunas remanescentes

**User Story:** Como mantenedor, quero saber o que sobrou do mapa depois desta entrega.

#### Acceptance Criteria

1. THE lacunas não executadas SHALL aparecer em `tasks.md` com prioridade e motivo.
2. THE dívida estrutural que sobrar SHALL ser registrada em `docs/registros/dividas-tecnicas.md`, com data e evidência.
3. THE referências `tabela:` restantes SHALL ser contadas no fechamento e comparadas com as 337 da medição inicial.


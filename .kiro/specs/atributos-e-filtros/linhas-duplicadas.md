# Linhas de tabela que duplicam notas

Gerado em 2026-11-28 e aplicado no mesmo dia, conforme a proposta abaixo. Preços conferidos nas fontes: SonarQube mantém US$ 34 (plano Team, há plano gratuito) e OpenCode passou a 0 (agente gratuito; Go e Console à parte). 61 linhas de `content/data/tabela` têm nota de ferramenta equivalente (59 pelo id, 2 pelo nome).

## Divergências para decidir

### Preço

| Ferramenta | Linha (USD, data) | Nota (USD, data) |
|---|---|---|
| `sonarqube` | 0 (2026-11-21) | 34 (2026-11-27) |
| `opencode` | 0 (2026-11-21) | não verificado (2026-11-28) |

### Categorias que só a linha declara

| Ferramenta | Falta na nota |
|---|---|
| `entity_framework_core` | Frameworks de backend |
| `swift` | Frameworks de mobile |

### Plataformas

| Ferramenta | Só na linha | Só na nota |
|---|---|---|
| `dotnet_maui` | — | macos, windows |
| `swift` | android | linux, windows |
| `istio` | macos | — |
| `opencode` | desktop | — |

### Empresa

| Ferramenta | Linha | Nota |
|---|---|---|
| `jenkins` | Continuous Delivery Foundation | Jenkins (comunidade) |
| `sentry` | Functional Software | Functional Software, Inc. |
| `trivy` | Aqua Security | Aqua Security Software Ltd |
| `sonarqube` | Sonar | SonarSource Sàrl |
| `httpx` | HTTPX (comunidade) | Encode OSS Ltd |
| `nats` | Synadia | Cloud Native Computing Foundation |
| `diesel` | Diesel | Diesel (comunidade) |
| `helm` | CNCF | Cloud Native Computing Foundation |
| `prettier` | Prettier | Prettier (comunidade) |
| `biome` | Biome | Biome (comunidade) |
| `jackson` | FasterXML | FasterXML (empresa) |
| `tracing_rust` | Tokio | Tokio (empresa) |
| `opencode` | SST (comunidade) |  |

## O que a linha tem e a nota pode não ter

- Endereço oficial: 61 linhas. A nota de ferramenta não tem campo `website`.
- Resumo de uma frase (`nota`): 61 linhas.
- Preço verificado com fonte e data: 60 linhas; 0 dessas notas não têm `fontePreco`.

## Proposta

1. A nota vence em empresa, plataformas e preço, por ser a mais recente. Exceção: conferir os dois preços divergentes na fonte antes.
2. As categorias que faltam entram na nota.
3. O endereço oficial passa para um campo `website` na ferramenta, que a convenção já usa para o mesmo conceito.
4. As referências `tabela:<id>` (17, em 12 arquivos) passam a ser wikilinks da nota.
5. A linha é removida. No checkout principal, o `private/migration/manifest.json` precisa marcar cada linha como fundida (`mergedInto`), senão o check `manifest` falha.

## Pares

| Linha | Nota | Casada por |
|---|---|---|
| `actix-web` (a.json) | `actix_web` | id |
| `apache-kafka` (b.json) | `apache_kafka` | id |
| `apache-maven` (e.json) | `maven` | nome |
| `argo-cd` (a.json) | `argo_cd` | id |
| `biome` (e.json) | `biome` | id |
| `blazor` (e.json) | `blazor` | id |
| `cargo` (e.json) | `cargo` | id |
| `clap` (e.json) | `clap` | id |
| `cobra` (e.json) | `cobra` | id |
| `diesel` (e.json) | `diesel` | id |
| `dotnet-maui` (a.json) | `dotnet_maui` | id |
| `electron` (a.json) | `electron` | id |
| `entity-framework-core` (a.json) | `entity_framework_core` | id |
| `envoy` (d.json) | `envoy` | id |
| `eslint` (e.json) | `eslint` | id |
| `gitlab` (a.json) | `gitlab` | id |
| `gorm` (a.json) | `gorm` | id |
| `helm` (e.json) | `helm` | id |
| `httpx` (a.json) | `httpx` | id |
| `istio` (d.json) | `istio` | id |
| `jackson` (e.json) | `jackson` | id |
| `javafx` (a.json) | `javafx` | id |
| `jenkins` (a.json) | `jenkins` | id |
| `junit5` (a.json) | `junit5` | id |
| `k6` (a.json) | `k6` | id |
| `kotest` (a.json) | `kotest` | id |
| `locust` (a.json) | `locust` | id |
| `logback` (e.json) | `logback` | id |
| `maven` (e.json) | `maven` | id |
| `nats` (b.json) | `nats` | id |
| `nextjs` (a.json) | `nextjs` | id |
| `nginx` (d.json) | `nginx` | id |
| `opencode` (ia.json) | `opencode` | id |
| `phpunit` (a.json) | `phpunit` | id |
| `pino` (e.json) | `pino` | id |
| `prettier` (e.json) | `prettier` | id |
| `prometheus` (a.json) | `prometheus` | id |
| `qt` (a.json) | `qt` | id |
| `reqwest` (a.json) | `reqwest` | id |
| `rspec` (a.json) | `rspec` | id |
| `ruff` (e.json) | `ruff` | id |
| `sentry` (a.json) | `sentry` | id |
| `serde` (e.json) | `serde` | id |
| `serilog` (e.json) | `serilog` | id |
| `snyk` (a.json) | `snyk` | id |
| `sonarqube` (a.json) | `sonarqube` | id |
| `sqlalchemy` (a.json) | `sqlalchemy` | id |
| `sqlx` (e.json) | `sqlx` | id |
| `structlog` (e.json) | `structlog` | id |
| `swift` (a.json) | `swift` | id |
| `tauri` (a.json) | `tauri` | id |
| `testcontainers` (a.json) | `testcontainers` | id |
| `testify` (e.json) | `testify` | id |
| `tracing` (e.json) | `tracing_rust` | nome |
| `traefik` (d.json) | `traefik` | id |
| `trivy` (a.json) | `trivy` | id |
| `vapor` (e.json) | `vapor` | id |
| `vertx` (a.json) | `vertx` | id |
| `vitest` (a.json) | `vitest` | id |
| `vue` (a.json) | `vue` | id |
| `zap` (e.json) | `zap` | id |

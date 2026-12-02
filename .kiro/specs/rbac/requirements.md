# Requirements Document

Estado: concluída em 2026-11-28 (PR #12, v2.0.0).

## Introduction

Esta spec adiciona RBAC ao Kit em duas camadas relacionadas: como fundamento reutilizável em `content/pt-BR/fundamentals/patterns/rbac.md` e como técnica de guia com o ID `tec_rbac` em `content/guide/catalogos/tecnicas.yaml`. A técnica também será ligada explicitamente ao fluxo de Segurança, usando o formato de relação já adotado em `content/guide/demandas/seguranca.yaml`. A entrega deve seguir os precedentes de autorização já representados pelo catálogo, pelo padrão de middleware e pelo uso de ABAC em `casbin.md`, sem alterar áreas não relacionadas.

## Requirements

### Requirement 1: Fundamento RBAC reutilizável
**User Story:** Como pessoa engenheira, quero consultar RBAC como um padrão de autorização reutilizável, para entender quando papéis são adequados e quais são seus limites.

#### Acceptance Criteria
1. WHEN a pessoa abrir a nota RBAC THEN the Kit SHALL encontrar `content/pt-BR/fundamentals/patterns/rbac.md` com `id: rbac` e `tipo: padrao`.
2. THE nota SHALL documentar definição, problema, quando usar, quando evitar, trade-offs, consequências, fontes e relações com conceitos de autorização relacionados, incluindo ABAC e middleware.
3. THE nota SHALL use the repository's established Markdown entity and relation conventions and SHALL not introduce a new taxonomy type.

### Requirement 2: Técnica de guia relacionada ao fundamento
**User Story:** Como pessoa responsável por um fluxo, quero selecionar RBAC como técnica do guia, para aplicar o fundamento em uma demanda concreta.

#### Acceptance Criteria
1. WHEN the guide catalog is loaded THEN it SHALL contain exactly one technique with `id: tec_rbac`, a descriptive name and the same status/public visibility conventions as adjacent security techniques.
2. THE `tec_rbac` entry SHALL describe use, avoidance and application steps consistently with neighboring entries in `content/guide/catalogos/tecnicas.yaml`.
3. THE technique and the Markdown entity SHALL be related through the repository's established ID and link conventions, without duplicating the concept as a second entity.

### Requirement 3: Explicit security-flow integration
**User Story:** Como pessoa de segurança, quero ver RBAC no fluxo de Segurança, para que autorização baseada em papéis seja considerada durante a correção de vulnerabilidades.

#### Acceptance Criteria
1. WHEN `content/guide/demandas/seguranca.yaml` is loaded THEN the correction task that owns the preventive authorization decision SHALL list `tec_rbac` in its existing `tecnicas` relation format.
2. THE relation SHALL preserve the existing task structure, required usage metadata and explanatory `porque` field, and SHALL not create a new flow, rail or task.
3. THE security flow SHALL continue to validate with the existing schema and ID checks after the relation is added.

### Requirement 4: Scope and verification gate
**User Story:** Como mantenedor, quero uma entrega pequena e verificável, para revisar a spec antes de qualquer alteração de conteúdo ou catálogo.

#### Acceptance Criteria
1. THE implementation SHALL modify only the RBAC note, technique catalog, stable ID lock when required, security-flow relation and localization/derived artifacts required by repository validation.
2. THE implementation SHALL preserve unrelated worktree changes and SHALL not edit implementation code or create manual-only instructions.
3. WHEN `npm run validate` and focused relevant tests are run after implementation THEN they SHALL pass, or any unrelated pre-existing failure SHALL be reported with its exact command and scope.

## Non-Functional Requirements

- **Consistency:** The new entries must follow the existing entity, catalog, localization and guide-derivation contracts.
- **Security:** The content must explain authorization boundaries and least privilege without including exploit payloads, credentials or operational attack instructions.
- **Maintainability:** The concept must have one canonical note and stable cross-references so future edits do not drift between the foundation and technique.

## Out of Scope

- Implementing an RBAC runtime, middleware, authorization service or policy engine.
- Adding ABAC or middleware concepts beyond the relations needed to contextualize RBAC.
- Refactoring existing security-flow tasks, catalog schemas or localization infrastructure.
- Editing content or catalog files before explicit maintainer approval of this spec.

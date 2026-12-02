# Requirements Document

Estado: concluída em 2026-11-28 (PR #12, v2.0.0).

## Introduction

Esta spec completa o conteúdo de autorização e enforcement do Kit a partir do RBAC existente. O objetivo é representar ABAC e ACL como modelos de autorização, e Middleware como mecanismo de integração/enforcement que pode aplicar uma decisão de autorização. A spec também conecta esses conceitos ao contexto do fluxo de Segurança sem duplicar o padrão existente `anti_corruption_layer`, cujo alias ACL pertence a outro domínio.

### Assumptions

- O RBAC existente (`rbac` e `tec_rbac`) permanece como está, salvo ajustes mínimos de relacionamento e precisão técnica.
- O ACL solicitado é **Access Control List**, um modelo de autorização por sujeito/recurso/ação. O conceito existente `anti_corruption_layer`, embora tenha o alias ACL, continua separado e não será reutilizado como autorização.
- ABAC e Access Control List serão registrados como fundamentos e técnicas de catálogo, seguindo o padrão já usado por RBAC. Middleware será registrado como fundamento de padrão/mecanismo e como técnica de apoio quando a taxonomia exigir referência em fluxos.
- O conteúdo nasce em pt-BR. A tradução inglesa permanece fora desta entrega, conforme a regra do repositório para overlays.

## Requirements

### Requirement 1: Representar os modelos de autorização
**User Story:** Como engenheiro de software, quero consultar RBAC, ABAC e Access Control List como modelos de autorização distintos, para escolher o nível de granularidade adequado à política de acesso.

#### Acceptance Criteria
1. WHEN o catálogo de fundamentos for gerado THE sistema SHALL encontrar uma nota única para ABAC com id estável e outra nota única para Access Control List com id estável.
2. WHEN uma nota de autorização for lida THE conteúdo SHALL identificar sujeito, recurso, ação e contexto relevantes e explicar como o modelo decide permitir ou negar acesso.
3. THE documentação SHALL descrever RBAC, ABAC e Access Control List como alternativas de autorização, sem afirmar que possuem a mesma granularidade ou que são mutuamente exclusivas em toda arquitetura.
4. THE documentação SHALL preservar o conceito `anti_corruption_layer` como padrão de integração e SHALL evitar usar seu alias ACL para representar Access Control List.

### Requirement 2: Representar Middleware como mecanismo de enforcement
**User Story:** Como engenheiro de software, quero encontrar Middleware relacionado à autorização, para entender onde uma decisão é aplicada sem confundi-lo com um modelo de autorização.

#### Acceptance Criteria
1. WHEN Middleware for apresentado no Kit THE documentação SHALL classificá-lo como mecanismo, padrão ou camada de integração/enforcement, e SHALL declarar que ele não é um modelo de autorização.
2. THE nota de Middleware SHALL explicar a relação com autenticação, autorização e pipeline HTTP, incluindo que o middleware pode invocar ou aplicar uma política RBAC, ABAC ou ACL.
3. THE nota de Middleware SHALL referenciar o padrão `chain_of_responsibility` quando essa relação for suportada pela taxonomia, sem duplicar o conteúdo do padrão existente.
4. THE técnica de Middleware, se necessária para o fluxo, SHALL apontar para a nota de fundamento correspondente em vez de copiar sua definição.

### Requirement 3: Correlacionar os conceitos no catálogo e no fluxo de Segurança
**User Story:** Como pessoa responsável por uma correção ou revisão de segurança, quero chegar aos modelos de autorização e ao mecanismo de enforcement a partir do contexto de Segurança, para avaliar permissões e pontos de aplicação juntos.

#### Acceptance Criteria
1. WHEN o fluxo de Segurança referenciar autorização THE referências SHALL apontar para ids existentes de RBAC, ABAC, Access Control List e Middleware conforme o uso, sem links quebrados.
2. THE relação entre RBAC, ABAC e Access Control List SHALL indicar que são modelos de autorização com granularidades e custos operacionais diferentes, e SHALL permitir composição quando apropriado.
3. THE relação entre Middleware e os três modelos SHALL indicar que Middleware aplica, compõe ou intercepta decisões, mas não substitui a política de autorização.
4. WHEN uma tarefa de Segurança alterar autenticação, autorização, segregação de funções ou enforcement THE catálogo SHALL oferecer referências coerentes para revisão de acesso permitido, negado e menor privilégio.

### Requirement 4: Preservar integridade de IDs, localização e validação
**User Story:** Como mantenedor do Kit, quero que os novos conceitos sigam os contratos existentes de conteúdo e IDs, para manter geração, navegação e validação estáveis.

#### Acceptance Criteria
1. THE implementação SHALL adicionar ou atualizar somente os arquivos de fundamento, catálogo, IDs, localização e fluxo necessários para esta entrega, além dos três arquivos desta spec.
2. THE implementação SHALL adicionar ids novos ao `content/ids.lock.json` sem reutilizar ids existentes e SHALL manter referências estáveis para `rbac`, `tec_rbac`, `anti_corruption_layer` e `chain_of_responsibility`.
3. WHEN `npm run validate` for executado THE validação SHALL passar sem links, schemas, ids ou relações inválidos introduzidos por esta entrega.
4. WHEN os testes focados de conteúdo forem executados THE testes SHALL confirmar a presença dos conceitos e das referências de segurança sem exigir alteração em conteúdo não relacionado.

## Non-Functional Requirements

- **Consistência:** seguir o contrato de conteúdo, a taxonomia de fundamentos, os nomes e os padrões de relacionamento já existentes.
- **Manutenibilidade:** manter uma fonte por conceito, usar links em vez de duplicação e registrar fontes e data de verificação nos fundamentos.
- **Segurança sem ambiguidade:** separar autenticação, modelos de autorização e enforcement para que a documentação não induza uma implementação insegura.
- **Localização:** criar conteúdo em pt-BR e preservar o overlay en sem conteúdo duplicado nesta entrega.

## Acceptance Criteria

1. A spec e a implementação distinguem Access Control List de Anti-Corruption Layer, apesar do alias ACL existente.
2. RBAC, ABAC e Access Control List aparecem como modelos de autorização relacionados, e Middleware aparece como mecanismo de enforcement relacionado a eles.
3. O fluxo de Segurança possui referências válidas para os conceitos necessários, sem duplicação do RBAC existente.
4. `npm run validate` e os testes focados de conteúdo passam após a aprovação e implementação.

## Out of Scope

- Implementar código de autenticação, autorização, middleware, políticas ou bibliotecas.
- Alterar o comportamento do site, criar backend, conta de usuário ou persistência de políticas.
- Traduzir os novos fundamentos para inglês nesta entrega.
- Reclassificar ou renomear o padrão existente `anti_corruption_layer`.
- Catalogar ferramentas novas, comparar fornecedores ou escolher uma biblioteca de autorização.
- Alterar o fluxo inteiro de Segurança além das referências e técnicas necessárias para o contexto de autorização.

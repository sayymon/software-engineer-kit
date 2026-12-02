# Requirements Document

Estado: concluída em 2026-11-28 (PR #12, v2.0.0), com pendências: testes estruturais (3.6 e 4.1) e revisão humana (4.4).

## Introduction

### Summary
Esta entrega amplia o contexto de Segurança com um catálogo curado, navegável e tecnicamente separado de malware e vírus, técnicas de ataque, práticas defensivas e quatro referências OWASP. O conteúdo será editorial, nascerá em pt-BR e reutilizará o modelo atual de padrões, técnicas, fontes, relações, IDs estáveis e demanda `seguranca`. A implementação permanece bloqueada até aprovação explícita do mantenedor.

### Assumptions

- A data de verificação será a data ISO real da consulta às fontes, registrada durante a implementação. A data usada não pode ser inferida de memória nem antecipada nesta spec.
- O conteúdo existente de RBAC, ABAC, Access Control List, `anti_corruption_layer` e Middleware é a referência semântica a preservar.
- Categorias novas serão representadas por tags canônicas, porque o schema atual não possui um campo de categoria para este catálogo. Não haverá extensão de schema nesta entrega.
- A edição OWASP somente será considerada confirmada quando a página oficial ou o artefato oficial correspondente declarar explicitamente a edição.

## OWASP Source Verification Matrix

Esta matriz é parte do gate da entrega. As linhas abaixo registram as fontes canônicas e deixam explícito o bloqueio atual da pesquisa. A implementação deve preencher edição confirmada e data ISO real antes de catalogar itens. Uma linha com edição `não confirmada` bloqueia a referência correspondente e exige decisão do mantenedor, em vez de permitir uma versão inferida.

| Lista | URL canônica | Edição confirmada | Data de verificação ISO | Status de bloqueio |
|---|---|---|---|---|
| OWASP Top 10 | https://owasp.org/projects/top-ten/ | 2025 | 2026-11-28 | confirmada na página oficial |
| OWASP API Security Top 10 | https://api-security.owasp.org/ | 2023 | 2026-11-28 | confirmada na página oficial |
| OWASP Top 10 for LLM Applications | https://genai.owasp.org/top-10-for-llm-applications-2026/ | 2026 | 2026-11-28 | confirmada na página oficial |
| OWASP Mobile Top 10 | https://owasp.org/www-project-mobile-top-10/ | 2024 | 2026-11-28 | confirmada na página oficial |

## Scope Boundary and Selection Criteria

Incluído: uma seleção pequena e revisável de famílias ou comportamentos de malware relevantes para engenharia e operações; classes de ataque web, API, identidade, supply chain, mobile e LLM; práticas defensivas compartilhadas; os quatro documentos OWASP solicitados; fontes oficiais, edições e datas de verificação; relações internas; referências válidas na demanda `seguranca`; e a correção semântica da relação de RBAC para `middleware`.

Um item entra quando atende pelo menos um critério: recorrência em sistemas de software, impacto relevante, valor pedagógico para uma decisão de engenharia, correspondência direta com uma categoria OWASP ou necessidade para explicar uma defesa compartilhada. Cada nota terá uma única tag primária entre `categoria:malware`, `categoria:ataque`, `categoria:defesa` e `categoria:referencia_owasp`. Malware descreve código ou comportamento malicioso, ataque descreve exploração ou abuso, defesa descreve controle, prática ou processo, e referência OWASP descreve uma lista publicada. A seleção é curada e não exaustiva.

## Requirements

### Requirement 1: Catálogo curado e tipado
**User Story:** Como pessoa engenheira, quero distinguir malware, ataques e defesas, para escolher a resposta adequada sem confundir ameaça com controle.

#### Acceptance Criteria
1. WHEN uma entrada nova for catalogada THE conteúdo SHALL declarar exatamente uma tag primária entre `categoria:malware`, `categoria:ataque`, `categoria:defesa` e `categoria:referencia_owasp`.
2. IF uma entrada não atender a recorrência, impacto, utilidade pedagógica ou ligação direta com OWASP THEN THE implementação SHALL deixá-la fora do catálogo.
3. THE catálogo SHALL declarar explicitamente que é curado e não exaustivo.
4. THE notas de malware e ataque SHALL explicar risco e mitigação em enquadramento defensivo e SHALL excluir payloads e passos operacionais de exploração.

### Requirement 2: Quatro listas OWASP com evidência auditável
**User Story:** Como mantenedor, quero consultar as quatro listas OWASP com a edição correta, fonte primária e data de verificação, para manter o conteúdo auditável e atualizável.

#### Acceptance Criteria
1. THE catálogo SHALL representar OWASP Top 10, OWASP API Security Top 10, OWASP Top 10 for LLM Applications e OWASP Mobile Top 10 como referências distintas.
2. EACH referência OWASP SHALL registrar URL oficial primária, edição explicitamente confirmada pela fonte e `dataVerificacao` ISO no campo aceito pelo repositório.
3. WHEN a página oficial apontar para uma edição arquivada ou específica THE conteúdo SHALL registrar aquela edição, em vez de inferir uma versão mais nova.
4. IF a edição vigente não puder ser confirmada na fonte oficial THEN THE referência SHALL permanecer bloqueada e não será publicada até decisão explícita do mantenedor.
5. EACH item OWASP SHALL aparecer em uma matriz completa com identificador oficial e título, apontar para zero ou mais IDs de defesa canônica, ou registrar uma justificativa explícita de ausência de correspondência direta.

### Requirement 3: Práticas defensivas compartilhadas
**User Story:** Como dev ou pessoa de segurança, quero práticas reutilizáveis entre web, APIs, LLMs, mobile e operações, para aplicar defesa em camadas com contexto.

#### Acceptance Criteria
1. THE catálogo SHALL cobrir, no recorte escolhido, autenticação e autorização, menor privilégio, validação de entradas, gestão de segredos, criptografia, logging e monitoramento, dependências e supply chain, threat modeling, testes de segurança e resposta a incidentes.
2. EACH prática SHALL declarar ameaças reduzidas, limites de aplicabilidade e ao menos uma fonte oficial apropriada.
3. THE conteúdo SHALL evitar promessas de prevenção absoluta e SHALL distinguir prevenção, detecção, contenção e recuperação.
4. THE práticas aplicáveis ao fluxo SHALL referenciar a demanda `seguranca` e seus artefatos ou pontos de decisão existentes, sem alterar sua semântica.

### Requirement 4: Fundamentos e relações existentes
**User Story:** Como leitor do grafo, quero navegar entre fundamentos, técnicas, ameaças, defesas e a demanda de Segurança, para entender o contexto sem conteúdo duplicado.

#### Acceptance Criteria
1. THE implementação SHALL reutilizar os arquivos e campos de padrão, catálogo, fontes, relações e IDs já usados pelo repositório antes de criar qualquer extensão de schema.
2. EACH relação nova SHALL apontar para um ID existente ou para um ID criado na mesma entrega e SHALL resolver após a geração do índice.
3. THE implementação SHALL preservar nome, significado e relações válidas existentes de `rbac`, `abac`, `access_control_list`, `anti_corruption_layer` e `middleware`.
4. THE relação de enforcement de RBAC SHALL ser verificável como `[[middleware|Middleware]]`; `chain_of_responsibility` SHALL permanecer apenas como padrão de composição relacionado quando essa relação existir e SHALL não ser rotulado como Middleware.
5. THE fluxo `seguranca` SHALL receber apenas referências mínimas e válidas para técnicas ou fundamentos necessários ao novo contexto.

### Requirement 5: IDs, fontes, localização e qualidade
**User Story:** Como mantenedor de um guia público, quero conteúdo localizado, identificadores estáveis e fontes datadas, para preservar navegação e confiança quando as listas mudarem.

#### Acceptance Criteria
1. THE implementação SHALL adicionar IDs novos sem reutilizar IDs existentes e SHALL atualizar `content/ids.lock.json` no formato vigente.
2. THE conteúdo SHALL nascer em `content/pt-BR` e SHALL criar overlay `en` somente se a convenção vigente exigir o arquivo para a nota alterada.
3. EACH afirmação de segurança nova SHALL ter fonte oficial e data de verificação conforme o contrato do repositório, e fontes OWASP SHALL usar domínios oficiais OWASP.
4. WHEN `npm run validate` for executado após a implementação THE comando SHALL passar sem erro introduzido por esta entrega.
5. THE revisão final SHALL verificar escopo, edições confirmadas, qualidade das fontes, precisão técnica, links, relações e ausência de aconselhamento inseguro.

### Requirement 6: Governança da entrega
**User Story:** Como mantenedor, quero controlar o tamanho e o risco da alteração antes da edição de conteúdo, para revisar o recorte e as fontes primeiro.

#### Acceptance Criteria
1. THE workflow SHALL parar após a criação ou atualização desta spec e antes de editar catálogo, fundamentos, demanda, fontes ou IDs.
2. THE implementação SHALL iniciar somente após aprovação explícita do mantenedor.
3. IF o mantenedor não aprovar o recorte ou uma edição de fonte THEN THE implementação SHALL permanecer bloqueada e SHALL registrar a decisão pendente.

## Non-Functional Requirements

- **Manutenibilidade:** uma nota por conceito, links em vez de cópias e seleção pequena o bastante para revisão periódica.
- **Auditabilidade:** URL primária, edição confirmada e data ISO em cada referência OWASP; `fontes`, `fonte_ids` e `dataVerificacao` devem seguir o schema atual.
- **Segurança editorial:** conteúdo público, defensivo e sem instruções operacionais de abuso.
- **Compatibilidade:** preservar schema, IDs, rotas, overlays e semântica do fluxo existentes.
- **Testabilidade:** validação estrutural automatizada, testes focados de relações e revisão manual de fontes e matrizes OWASP.

## Acceptance Criteria

1. As quatro referências OWASP têm fonte oficial, edição confirmada e data de verificação real, ou permanecem bloqueadas com a decisão registrada.
2. Cada matriz OWASP contém todos os itens oficiais da edição escolhida, identificadores, títulos, IDs de defesa ou justificativas de não mapeamento.
3. O catálogo separa malware, ataques, defesas e referências por tags canônicas, mantém escopo curado e liga riscos a defesas compartilhadas.
4. RBAC aponta para `middleware` como enforcement, enquanto `chain_of_responsibility` conserva seu significado de composição.
5. RBAC, ABAC, Access Control List, `anti_corruption_layer` e Middleware preservam suas semânticas atuais.
6. A implementação só ocorre após aprovação explícita e termina com `npm run validate` e testes focados aprovados.

## Out of Scope

- Implementação de software de autenticação, autorização, detecção, WAF, sandbox ou resposta a incidentes.
- Inventário exaustivo de malware, ataques, CVEs, IOCs, campanhas ou fornecedores.
- Payloads, exploração passo a passo, evasão, malware funcional ou automação ofensiva.
- Backend, contas, progresso salvo, alteração do produto estático ou nova taxonomia de schema sem decisão separada.
- Tradução inglesa automática ou alteração ampla da demanda de Segurança.

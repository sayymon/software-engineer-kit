# Design: Authorization Techniques

## Overview

A entrega adicionará ao catálogo os modelos ABAC e Access Control List, preservará o RBAC já existente e registrará Middleware como padrão/mecanismo de aplicação. A solução usa o stack atual do Kit: YAML para o guia derivado, Markdown com front matter para fundamentos em `content/pt-BR`, JSON para o lock de IDs e TypeScript/Node para validação e testes. O desenho escolhe uma relação em camadas: RBAC, ABAC e Access Control List ocupam a camada de decisão de autorização; Middleware ocupa a camada de enforcement e integração. Assim, podem ser usados juntos, mas não são alternativas do mesmo tipo.

## Architecture

O fluxo de conteúdo será: nota Markdown do fundamento -> entrada correspondente em `content/guide/catalogos/tecnicas.yaml` -> referência no fluxo `content/guide/demandas/seguranca.yaml` -> IDs estáveis em `content/ids.lock.json` -> relações derivadas pelo build. O conteúdo de cada modelo deverá explicar a unidade de decisão. RBAC agrupa permissões por papéis. ABAC avalia atributos do sujeito, recurso, ação e contexto. Access Control List associa entradas de permissão ou negação a sujeitos/grupos por recurso. A comparação deve falar em granularidade, administração, auditabilidade e risco de explosão de regras, sem prometer que um modelo sempre substitui os demais.

Middleware será uma nota de padrão em `content/pt-BR/fundamentals/patterns/middleware.md`. Ela explicará o pipeline e a interceptação, relacionando-se a `chain_of_responsibility`, mas deixará explícito que a decisão continua pertencendo a uma política ou motor de autorização. A entrada `tec_middleware` será criada somente se a referência de tarefas exigir uma técnica do catálogo. Ela apontará para a nota `middleware` e será usada no fluxo para o ponto de aplicação, enquanto `tec_rbac`, `tec_abac` e `tec_access_control_list` representam a escolha/revisão do modelo.

O ACL de autorização receberá id de domínio próprio, escolhido como `access_control_list`, para não colidir semanticamente com o id existente `anti_corruption_layer` e seu alias ACL. A entrada será relacionada ao padrão existente por links textuais apenas quando necessário para esclarecer a diferença, nunca como sinônimo. O RBAC atual será mantido e terá apenas os relacionamentos necessários para completar o mapa.

No fluxo de Segurança, a tarefa de correção que hoje usa `tec_rbac` continuará usando RBAC quando a correção depender de papéis. Uma referência adicional a ABAC, Access Control List ou Middleware deverá ser colocada no ponto que trata autorização/enforcement, com `porque` explicando o caso, evitando listar todos como obrigatórios em toda correção. A relação de segurança deve cobrir menor privilégio, testes de permitido/negado e revisão da ordem do pipeline quando Middleware for usado.

## Components and Interfaces

### Fundamento de RBAC existente

- Arquivo: `content/pt-BR/fundamentals/patterns/rbac.md`.
- ID: `rbac`; técnica: `tec_rbac`.
- Contrato: manter a descrição de papéis e permissões e acrescentar links para ABAC, Access Control List e Middleware apenas na seção de relacionamentos.

### Fundamento ABAC

- Arquivo: `content/pt-BR/fundamentals/patterns/abac.md`.
- ID: `abac`; técnica: `tec_abac`.
- Contrato: front matter de padrão existente, fontes primárias ou normativas verificáveis, exemplo de política com sujeito/recurso/ação/contexto, quando usar, quando evitar, trade-offs e relação com RBAC, Access Control List e Middleware.

### Fundamento Access Control List

- Arquivo: `content/pt-BR/fundamentals/patterns/access_control_list.md`.
- ID: `access_control_list`; técnica: `tec_access_control_list`.
- Contrato: front matter de padrão existente, alias `ACL` e `Access Control List`, exemplo de entradas por recurso, limites de manutenção e comparação com RBAC/ABAC. Deve conter uma nota explícita distinguindo este conceito de `anti_corruption_layer`.

### Fundamento Middleware

- Arquivo: `content/pt-BR/fundamentals/patterns/middleware.md`.
- ID: `middleware`; técnica: `tec_middleware`.
- Contrato: front matter de padrão existente, descrição do pipeline e pontos de interceptação, relação com `chain_of_responsibility`, autenticação e autorização, e declaração explícita de que Middleware não define a política de autorização.

### Catálogo e fluxo

- `content/guide/catalogos/tecnicas.yaml`: adicionar as técnicas e relações seguindo os campos de `tec_rbac`.
- `content/guide/demandas/seguranca.yaml`: adicionar referências somente nas tarefas de autorização/enforcement que já existem ou no ponto mínimo necessário, mantendo RBAC e o formato `tecnicas` do fluxo.
- `content/ids.lock.json`: registrar `abac`, `access_control_list`, `middleware`, `tec_abac`, `tec_access_control_list` e `tec_middleware`, caso ainda não existam, sem alterar ids existentes.

## Data Models

Os fundamentos usam o modelo de padrão existente: `id`, `tipo: padrao`, `nome`, `aliases`, `descricao`, `fonte_ids`, `exemplo`, `quando_usar`, `quando_evitar`, `status`, `publico`, `fontes`, `categorias`, `familia`, `subfamilia`, `problema`, `tradeoffs`, `consequencias`, `padroesRelacionados`, `casosDeUso`, `variacoes`, `ferramentas`, `notaCompleta`, `dataVerificacao` e `tags`, conforme aplicável. As técnicas usam o modelo de `content/guide/catalogos/tecnicas.yaml`, com `id`, `nome`, `descricao`, `quando_usar`, `quando_evitar`, `como_aplicar`, `resultado_esperado`, `exemplo`, `status` e `publico`.

As referências do fluxo usam ids de técnica (`tec_*`), nunca ids Markdown diretamente. Links dentro das notas usam wikilinks com o id da nota. O lock de IDs é a autoridade para impedir colisões. O build deriva relações inversas, portanto a implementação deve declarar apenas relações de origem necessárias.

## Correctness Properties

- **C1, separação de papéis:** `rbac`, `abac` e `access_control_list` são modelos de autorização; `middleware` é mecanismo de enforcement. Nenhuma nota classifica Middleware como modelo.
- **C2, ACL sem colisão:** `access_control_list` e `anti_corruption_layer` têm ids e significados distintos, mesmo que ambos tenham ACL em aliases ou texto.
- **C3, referência estável:** cada técnica aponta para uma nota de fundamento existente e cada referência do fluxo aponta para uma técnica existente.
- **C4, composição correta:** os modelos podem ser aplicados por Middleware, mas Middleware não decide a política sozinho.
- **C5, unicidade:** não haverá segunda nota de RBAC nem cópia de conteúdo de `chain_of_responsibility` ou `anti_corruption_layer`.

## Error Handling

A operação é editorial e local. Se um id já existir, a implementação deve parar essa adição, reutilizar o conceito existente quando semanticamente correto ou registrar a colisão para decisão do mantenedor. Não se deve sobrescrever conceito diferente.

Se uma fonte ou relação de fundamento for inválida, o arquivo deve permanecer sem a referência até que ela seja corrigida, e `npm run validate` deve tratar a inconsistência como falha bloqueante. Se uma referência de técnica no fluxo não existir, a validação deve falhar; a correção é criar a técnica correspondente ou remover a referência, nunca deixar texto solto.

Se a validação revelar que o alias ACL do padrão existente causa ambiguidade no índice, a implementação deve manter `anti_corruption_layer` e tornar o nome exibido do novo conceito explícito como “Access Control List (ACL)”, ajustando apenas o campo necessário para desambiguação. Falhas de testes focados são bloqueantes. Falhas preexistentes fora dos arquivos tocados devem ser registradas no relatório final e não corrigidas como parte desta spec.

## Testing Strategy

- **Unitário/estrutural:** executar os validadores existentes para schema, IDs, links e referências de técnicas. Conferir que as quatro notas têm front matter válido e que o novo ACL não resolve para `anti_corruption_layer`.
- **Integração de conteúdo:** executar `npm run validate` e o teste focado de conteúdo disponível no projeto para gerar o índice e confirmar relações bidirecionais, rotas e referências do fluxo de Segurança.
- **Teste direcionado:** buscar os ids novos e existentes com os scripts do repositório e verificar que `tec_rbac` continua no fluxo, que as referências novas resolvem e que não há arquivo duplicado.
- **Fora do escopo de teste:** não testar runtime de middleware ou autorização, pois esta entrega não implementa código executável.

## Glossary

- **RBAC:** Role-Based Access Control, autorização baseada em papéis.
- **ABAC:** Attribute-Based Access Control, autorização baseada em atributos do sujeito, recurso, ação e contexto.
- **Access Control List:** lista de controle de acesso, com permissões/negações associadas a sujeitos ou grupos por recurso.
- **ACL:** sigla ambígua; nesta spec significa Access Control List quando qualificada, e permanece Anti-Corruption Layer no padrão existente.
- **Middleware:** componente que intercepta e encaminha requisições em um pipeline, podendo aplicar uma decisão de autorização.
- **Enforcement:** ponto em que uma decisão de política é aplicada, permitindo ou negando a operação.

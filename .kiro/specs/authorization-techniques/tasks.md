# Implementation Plan

## Overview

Implementar, após aprovação do mantenedor, a representação editorial de ABAC, Access Control List e Middleware, preservando RBAC e o padrão Anti-Corruption Layer. A execução fica limitada a fundamentos, técnicas, IDs, relações e referências mínimas no fluxo de Segurança.

## Tasks

### Fase 1: Fundamentos e IDs

- [x] 1.1 Criar ou completar `content/pt-BR/fundamentals/patterns/abac.md` com fontes, definição, exemplo, trade-offs e relações com RBAC, Access Control List e Middleware.
- [x] 1.2 Criar `content/pt-BR/fundamentals/patterns/access_control_list.md` como Access Control List, distinguindo-o de `anti_corruption_layer`.
- [x] 1.3 Criar `content/pt-BR/fundamentals/patterns/middleware.md` como mecanismo/padrão de enforcement relacionado a `chain_of_responsibility`.
- [x] 1.4 Atualizar `content/pt-BR/fundamentals/patterns/rbac.md` somente com relações complementares, preservando id e conteúdo existente.
- [x] 1.5 Atualizar `content/ids.lock.json` com ids novos, verificando colisões e mantendo ids existentes.

### Fase 2: Catálogo e Segurança

- [x] 2.1 Adicionar ou completar `tec_abac`, `tec_access_control_list` e `tec_middleware` em `content/guide/catalogos/tecnicas.yaml`, apontando cada técnica para seu fundamento sem duplicar a nota.
- [x] 2.2 Atualizar `content/guide/demandas/seguranca.yaml` nos pontos mínimos de autorização e enforcement, preservando `tec_rbac` e explicando o uso de cada referência.
- [x] 2.3 Conferir links, nomes e relações entre RBAC, ABAC, Access Control List, Middleware, `chain_of_responsibility` e `anti_corruption_layer`.

### Fase 3: Validação

- [x] 3.1 Executar os validadores e testes focados do conteúdo, corrigindo somente problemas introduzidos por esta entrega.
- [x] 3.2 Executar `npm run validate` e registrar o resultado, incluindo qualquer falha preexistente fora do escopo.
- [x] 3.3 Revisar o diff final para confirmar que apenas os arquivos previstos foram alterados e que não há duplicação de conceitos.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3"] }
  ]
}
```

## Notes

- A aprovação desta spec é pré-condição para executar qualquer task de implementação.
- Se a validação confirmar que Middleware já é coberto adequadamente por `chain_of_responsibility`, a task 1.3 pode completar a nota existente ou criar somente a ponte editorial necessária, sem duplicar o padrão.
- Se o índice não aceitar dois conceitos com alias ACL, manter os ids distintos e tornar os nomes exibidos explicitamente qualificados.
- A decisão de relacionamento é: RBAC, ABAC e Access Control List são modelos de autorização comparáveis por granularidade; Middleware é uma camada de aplicação que pode executar qualquer um deles e não é uma alternativa de modelo.

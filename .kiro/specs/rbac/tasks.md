# Implementation Plan

## Overview

Plano curto para adicionar RBAC como fundamento, técnica e referência explícita no fluxo de Segurança. As tarefas começam somente após a aprovação desta spec. Nenhuma tarefa altera implementação de runtime.

## Tasks

### Fase 1: Conferência de contratos e IDs
- [ ] 1.1 Reconfirmar os templates de pattern, técnica, fluxo de Segurança, localization/derivation e os IDs `rbac` e `tec_rbac` sem alterar arquivos fora da spec
- [ ] 1.2 Confirmar o ponto de integração `sec_cor_t2` e a forma de relação `tecnicas[].tecnica`, preservando mudanças preexistentes no worktree

### Fase 2: Conteúdo canônico e catálogo
- [ ] 2.1 Criar ou atualizar `content/pt-BR/fundamentals/patterns/rbac.md` como entidade `tipo: padrao`, com fontes, trade-offs, relações com ABAC e middleware e links canônicos
- [ ] 2.2 Adicionar `tec_rbac` a `content/guide/catalogos/tecnicas.yaml`, relacionando a técnica à entidade RBAC e seguindo as convenções de técnicas de Segurança
- [ ] 2.3 Atualizar `content/ids.lock.json` somente se `rbac` ou `tec_rbac` ainda não estiverem registrados, mantendo unicidade e estabilidade

### Fase 3: Fluxo, derivação e validação
- [ ] 3.1 Adicionar `tec_rbac` ao bloco `sec_cor_t2` de `content/guide/demandas/seguranca.yaml` no formato existente, sem criar nova tarefa ou transição
- [ ] 3.2 Executar a derivação/localização exigida pelo repositório, alterando apenas os artefatos necessários e mantendo IDs estruturais fora do overlay
- [ ] 3.3 Rodar `npm run validate` e os testes focados de conteúdo/guia; registrar qualquer falha preexistente com comando e arquivo
- [ ] 3.4 Conferir o diff final para garantir que somente os arquivos aprovados e derivados necessários foram alterados

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3"] },
    { "id": 4, "tasks": ["3.4"] }
  ]
}
```

## Notes

- A aprovação do mantenedor é um gate obrigatório entre esta spec e as Fases 1 a 3.
- O worktree já contém alterações não relacionadas. A implementação deverá fazer mudanças cirúrgicas e não poderá resetá-las, sobrescrevê-las ou incluí-las no escopo por acidente.
- A validação final deve distinguir falhas introduzidas pela entrega de falhas preexistentes no estado atual do repositório.

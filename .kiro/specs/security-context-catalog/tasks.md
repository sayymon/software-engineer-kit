# Implementation Plan

## Overview

Executar a entrega em ondas curtas, começando por aprovação e inventário, seguindo para pesquisa primária e contrato compatível com o schema, depois conteúdo e relações, e terminando com validação e revisão. Nenhuma task posterior à aprovação pode alterar conteúdo antes do gate explícito do mantenedor. As quatro listas OWASP permanecem bloqueadas individualmente até que edição, URL canônica e data ISO sejam confirmadas na fonte oficial.

## Tasks

Conferido em 2026-12-01 contra a `main` (`ad65ade`): o conteúdo entrou no v2.0.0 (#12, `81f6688`): famílias de malware, classes de ataque, defesas e as quatro listas OWASP (Top 10 2025, API 2023, LLM 2026, Mobile 2024) com 10 itens cada, em tabela com ID oficial, título e `defesa_ids`. Ficam abertos os testes estruturais (3.6 e 4.1) e a revisão humana (4.4).

### Fase 0: gate e inventário

- [x] 0.1 Obter aprovação explícita do mantenedor para esta spec, seu recorte e suas decisões de fonte antes de editar conteúdo
- [x] 0.2 Inventariar os templates atuais de padrões, técnicas, fontes, relações, IDs, overlays e testes focados
- [x] 0.3 Conferir o estado atual de RBAC, ABAC, Access Control List, `anti_corruption_layer`, Middleware, `chain_of_responsibility` e da demanda `seguranca`

### Fase 1: pesquisa e contrato editorial

- [x] 1.1 Consultar as quatro páginas OWASP oficiais, preencher a matriz com edição declarada, URL canônica e data ISO real, e bloquear qualquer linha sem confirmação explícita
- [x] 1.2 Definir a matriz curada de malware, ataques e defesas, com justificativa de seleção, exatamente uma tag primária, relações e limite defensivo
- [x] 1.3 Confirmar no schema que `tags`, `fontes`, `fonte_ids` e `dataVerificacao` representam o catálogo; registrar a edição OWASP no título/corpo da fonte, nunca em `fontes.versao`
- [x] 1.4 Definir IDs estáveis novos após checar colisões em `content/ids.lock.json`

### Fase 2: fontes, fundamentos e catálogo

- [x] 2.1 Registrar as fontes oficiais OWASP e fontes complementares permitidas com URL, edição no título, `fonte_ids` e `dataVerificacao` no nível superior
- [x] 2.2 Adicionar as famílias de malware selecionadas, sem alegar cobertura exaustiva e sem conteúdo operacional
- [x] 2.3 Adicionar as classes de ataque selecionadas para web, API, identidade, supply chain, mobile e LLM
- [x] 2.4 Adicionar práticas defensivas compartilhadas, com ameaças reduzidas, limites, fontes e ligação à demanda `seguranca`
- [x] 2.5 Adicionar ou atualizar técnicas YAML apenas quando o catálogo ou o fluxo exigir uma técnica distinta da nota de padrão
- [x] 2.6 Adicionar IDs novos ao lock e verificar unicidade, sem alterar IDs existentes

### Fase 3: OWASP, relações e preservação

- [x] 3.1 Catalogar todos os itens oficiais da OWASP Top 10 da edição confirmada em matriz com `id_oficial`, `titulo_oficial`, `defesa_ids` ou justificativa de não mapeamento
- [x] 3.2 Catalogar todos os itens oficiais da OWASP API Security Top 10 da edição confirmada em matriz com `id_oficial`, `titulo_oficial`, `defesa_ids` ou justificativa de não mapeamento
- [x] 3.3 Catalogar todos os itens oficiais da OWASP Top 10 for LLM Applications da edição confirmada em matriz com `id_oficial`, `titulo_oficial`, `defesa_ids` ou justificativa de não mapeamento
- [x] 3.4 Catalogar todos os itens oficiais da OWASP Mobile Top 10 da edição confirmada em matriz com `id_oficial`, `titulo_oficial`, `defesa_ids` ou justificativa de não mapeamento
- [x] 3.5 Atualizar referências mínimas na demanda `seguranca`, preservando estados, raias, artefatos, papéis e semântica
- [ ] 3.6 Corrigir a relação de enforcement de RBAC para `[[middleware|Middleware]]`; afirmar em teste estrutural que `[[chain_of_responsibility|Middleware]]` não aparece, que a relação de composição, se existente, é `[[chain_of_responsibility|Chain of Responsibility]]`, e que RBAC, ABAC, ACL, `anti_corruption_layer` e Middleware permanecem semanticamente inalterados (a relação de RBAC já aponta para [[middleware]]; falta o teste estrutural)
- [x] 3.7 Criar overlay `en` somente se o inventário confirmar que a convenção exige sua presença para os arquivos alterados

### Fase 4: validação e revisão

- [ ] 4.1 Executar verificações determinísticas de IDs, exatamente uma tag primária por nota, matrizes completas, URLs e edições OWASP, datas, campos compatíveis de `fontes`, relações e ausência de payloads; afirmar que RBAC contém `[[middleware|Middleware]]`, não contém `[[chain_of_responsibility|Middleware]]` e preserva o alvo `Chain of Responsibility` quando aplicável (nenhum teste determinístico do catálogo de segurança em tests/)
- [x] 4.2 Executar testes focados de schema, índice, links, demanda, relações e termos públicos, corrigindo apenas problemas introduzidos pela entrega
- [x] 4.3 Executar `npm run validate` e registrar resultado e eventuais falhas preexistentes fora do escopo
- [ ] 4.4 Fazer revisão humana de escopo, edições OWASP confirmadas, fontes primárias, completude das matrizes, precisão técnica, tradução, relações e segurança editorial (revisão humana não registrada)
- [x] ~~4.5 Parar para revisão final do mantenedor antes de publicação, build ou qualquer alteração fora do escopo~~ (superada, o conteúdo foi publicado no v2.0.0)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["0.1"] },
    { "id": 1, "tasks": ["0.2", "0.3"] },
    { "id": 2, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 3, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
    { "id": 4, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7"] },
    { "id": 5, "tasks": ["4.1", "4.2"] },
    { "id": 6, "tasks": ["4.3"] },
    { "id": 7, "tasks": ["4.4"] },
    { "id": 8, "tasks": ["4.5"] }
  ]
}
```

## Notes

- A aprovação da task 0.1 é pré-condição para qualquer alteração em `content/`, IDs, fontes ou overlays. A spec pode ser revisada antes dessa aprovação.
- As quatro referências OWASP estão bloqueadas até a consulta primária confirmar a edição. A data e a edição não podem ser preenchidas por memória ou por uma data futura.
- O recorte deve permanecer pequeno e justificável. Itens que só aumentem contagem, sem utilidade para decisões do Kit ou correspondência OWASP, devem ser recusados.
- Cada matriz OWASP deve incluir todos os itens da edição escolhida e uma justificativa para cada item sem defesa direta.
- O relatório final deve listar arquivos exatos, edições/datas verificadas, limites do catálogo, resultado de `npm run validate`, testes focados e problemas completos remanescentes.

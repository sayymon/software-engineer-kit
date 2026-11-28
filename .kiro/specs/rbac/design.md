# Design Document

## Overview

A entrega usará o stack existente do repositório: entidades Markdown em português em `content/pt-BR`, catálogos YAML em `content/guide`, lock de IDs em JSON e derivação do guia pelos validadores e geradores já existentes. RBAC será uma única entidade canônica `rbac`, com uma projeção operacional `tec_rbac` no catálogo de técnicas. A relação entre as duas formas será explícita e seguirá os links e IDs usados por Middleware, ABAC e as técnicas de Segurança existentes. O fluxo de Segurança receberá a técnica na tarefa de correção que já possui a lista `tecnicas`, sem criar uma nova etapa.

## Architecture

O conteúdo terá uma direção única: a nota `content/pt-BR/fundamentals/patterns/rbac.md` será a fonte conceitual; `content/guide/catalogos/tecnicas.yaml` fornecerá a aplicação curta no fluxo; `content/guide/demandas/seguranca.yaml` consumirá `tec_rbac`. O lock `content/ids.lock.json` será atualizado apenas se a validação exigir o registro do ID ainda ausente. A localização em inglês deverá seguir o overlay existente somente se a derivação de conteúdo do projeto exigir uma entrada correspondente; campos estruturais e IDs permanecem fora do overlay, conforme a convenção do repositório.

A escolha é manter RBAC como `tipo: padrao`, em vez de criar uma entidade de segurança ou um tipo novo. Isso reutiliza o contrato de `fundamentals/patterns`, preserva a navegação por hubs e permite relacionar RBAC a ABAC e middleware. O catálogo de técnicas continua sendo uma projeção do mesmo conceito, não uma segunda nota. A nota deve explicar que RBAC autoriza por papéis e permissões, enquanto ABAC avalia atributos e middleware representa uma camada de interceptação ou encadeamento, evitando tratá-los como alternativas equivalentes em todos os contextos.

A integração explícita será feita em `sec_cor_t2`, a tarefa existente de `content/guide/demandas/seguranca.yaml` com o rótulo “Corrigir na causa: patch, dependência ou código”. Essa é a etapa que já registra controles técnicos e possui a relação `tecnicas` com `uso`, `porque` e `tecnica`. RBAC entrará como uma técnica obrigatória ou aplicável conforme a semântica já usada pelos itens próximos, com uma justificativa que limite seu uso a mudanças que envolvam autorização por papéis. A estrutura do fluxo, seus IDs, raias, transições e playbooks permanecerão intactos.

## Components and Interfaces

**Nota de fundamento:** modificar `content/pt-BR/fundamentals/patterns/rbac.md`. O front matter seguirá os padrões de `bulkhead.md` e outros patterns: `id`, `tipo`, `nome`, aliases, descrição, fontes, problema, trade-offs, consequências, `padroesRelacionados`, casos de uso, ferramentas quando houver, data de verificação e tags. A nota textual conterá resumo e relacionamentos com `hub_patterns`, autorização, ABAC e middleware usando wikilinks canônicos. A fonte oficial e a data de verificação serão registradas no formato de fontes já aceito pelo schema.

**Técnica do guia:** modificar `content/guide/catalogos/tecnicas.yaml`, adicionando `tec_rbac` na região de técnicas de segurança. O contrato será o mesmo de `tec_modelagem_de_ameacas`, `tec_cvss` e `tec_devsecops`: `id`, `nome`, `descricao`, listas `quando_usar` e `quando_evitar`, `como_aplicar`, `resultado_esperado`, status, visibilidade e exemplo. A descrição deve apontar para a decisão de modelar papéis e permissões, não para uma implementação específica.

**Fluxo de Segurança:** modificar apenas o bloco da decisão `sec_cor_t2` em `content/guide/demandas/seguranca.yaml`, acrescentando um item `tecnicas` no formato já existente. O item referenciará `tec_rbac`, terá `uso` e `porque`, e manterá `tec_devsecops` e todos os demais campos existentes.

**IDs e localização:** conferir `content/ids.lock.json` antes de inserir `rbac` ou `tec_rbac`; cada ID pode aparecer uma única vez. A execução deverá consultar o mecanismo de derivação/localização do repositório e alterar somente artefatos gerados que sejam exigidos pela validação, sem editar manualmente arquivos derivados quando houver comando oficial.

## Data Models

A entidade canônica será um documento Markdown com `id: rbac`, `tipo: padrao` e links internos em formato `[[id|Nome]]`. A técnica será um objeto YAML identificado por `id: tec_rbac`, consumido por decisões do guia como uma referência escalar em `tecnicas[].tecnica`. A decisão do fluxo seguirá o envelope existente:

```yaml
tecnicas:
  - tecnica: tec_rbac
    uso: obrigatoria
    porque: "..."
```

O campo `uso` só será escolhido após comparar os itens adjacentes. Se o contrato do fluxo indicar que RBAC é condicional, será usada a convenção condicional existente em vez de inventar um novo valor. A invariável é que toda referência usada pelo fluxo resolva para uma técnica catalogada e que a técnica resolva para uma única entidade canônica.

## Correctness Properties

- `rbac` é único no lock e na coleção de entidades Markdown.
- `tec_rbac` é único no catálogo e toda ocorrência no fluxo resolve para esse ID.
- A relação conceitual entre RBAC, ABAC e middleware usa IDs existentes ou IDs criados nesta entrega, sem texto duplicado que se torne uma segunda fonte.
- O fluxo de Segurança mantém todas as transições e campos existentes; a única mudança comportamental de dados é a nova referência de técnica em `sec_cor_t2`.
- Conteúdo estrutural nasce em pt-BR e qualquer overlay exigido preserva os mesmos IDs e campos estruturais.

## Error Handling

A ausência de `rbac` ou `tec_rbac` no lock será tratada como falha de validação: interromper a entrega, corrigir o registro e repetir o validador. Um ID duplicado ou uma referência de técnica sem destino será falha fatal de schema e não terá fallback silencioso. YAML ou front matter inválido será corrigido na fonte correspondente, sem editar o build gerado. Se a derivação de localização falhar, a implementação deve preservar os arquivos de origem, registrar o comando e erro, e parar antes de publicar artefatos parciais. Falhas do `npm run validate` são reportadas com arquivo e mensagem; não serão mascaradas por remoções ou alterações fora do escopo. Logs ficam restritos à saída dos comandos de validação, sem dados pessoais ou segredos.

## Testing Strategy

A validação unitária de dados cobre unicidade de IDs, schema do front matter, shape da técnica e resolução da referência no fluxo. A integração de conteúdo usa `npm run validate` para verificar catálogo, entidades, relações, derivação e termos públicos. Um teste focado, se existir para catálogo ou fluxo, deve confirmar que `tec_rbac` é carregado em `sec_cor_t2` e que a nota `rbac` é navegável. A implementação deve rodar também a suíte focada relevante, sem exigir testes de runtime porque esta entrega não altera código de autorização.

## Glossary

- **RBAC:** Role-Based Access Control, autorização por papéis associados a permissões.
- **ABAC:** Attribute-Based Access Control, autorização calculada a partir de atributos do sujeito, recurso, ação e contexto.
- **Middleware:** componente intermediário que intercepta ou compõe o processamento de uma requisição.
- **Técnica:** item operacional do catálogo de guias, referenciado pelos fluxos.
- **Fundamento:** entidade conceitual navegável do Kit, com nota canônica e relações.

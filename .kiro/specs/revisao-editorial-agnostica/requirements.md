# Requirements Document

## Introduction

A regra `.kiro/steering/conteudo-agnostico.md` diz que o conteúdo abstrato não cita ferramenta, empresa nem versão, e que a referência vai do concreto para o abstrato. Esta spec revisa o conteúdo já existente.

### Linha de base (2026-11-29)

Notas que apontam, por wikilink ou `tabela:`, para ferramenta, empresa, modelo ou skill:

| Tipo | Notas | Com violação | Em campos | No corpo |
|---|---|---|---|---|
| categoria | 156 | 155 | 153 | 154 |
| padrao | 115 | 83 | 83 | 1 |
| estrutura-de-dados | 19 | 6 | 6 | 0 |
| algoritmo | 47 | 2 | 2 | 0 |
| abordagem | 8 | 0 | 0 | 0 |

A medição não detecta nomes escritos em texto simples nem versões, e não cobre o guia em YAML (131 técnicas, artefatos).

## Decisões pendentes do mantenedor

1. **Faixas das categorias** (`maisBarata`, `custoBeneficio`, `qualidadeMaxima`, `essenciais`): são a base do catálogo e do decisor. Opções: manter como exceção declarada; ou derivar das ferramentas, que passariam a declarar a própria faixa.
2. **Casos de uso, guias e stacks** são concretos ou abstratos?
3. **Edições de referência** (listas OWASP com ano no id): manter como exceção?

## Requirements

### Requirement 1: Medir
1. THE `npm run validate` SHALL ter um check que aponta nota abstrata que referencia nota concreta, começando como aviso e passando a erro ao fim da revisão.
2. THE relatório SHALL cobrir também o guia em YAML e listar candidatos a nome ou versão em texto simples.

### Requirement 2: Inverter a direção
1. THE campo `ferramentas` das notas abstratas SHALL ser removido, e cada ferramenta removida SHALL passar a referenciar o fundamento.
2. THE nenhuma relação existente SHALL se perder: a página do fundamento continua mostrando a ferramenta em "Referenciado por".

### Requirement 3: Revisar o texto
1. THE texto e os diagramas das notas abstratas SHALL ficar sem produto, empresa ou versão, salvo as exceções da regra.
2. THE conteúdo específico de stack SHALL ir para nota própria.

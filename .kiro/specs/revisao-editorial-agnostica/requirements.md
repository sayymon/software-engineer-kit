# Requirements Document

Estado: concluída em 2026-12-07 (tarefas 0 a 11; entre os PRs, #28, #30 a #34, #36 e #38). A exibição dos destaques (requisito 3.6) saiu da tela pela decisão D18 (PR #167), com os dados mantidos; a volta é assunto da spec `recomendacao-e-selos`. A definição dos critérios segue fora do escopo (DT-13).

## Introduction

A regra `.kiro/steering/conteudo-agnostico.md` diz que o conteúdo abstrato não cita ferramenta, empresa nem versão, e que a referência vai do concreto para o abstrato. Esta spec aplica a regra ao conteúdo existente, muda o schema do catálogo para sustentar essa direção, remodela a classificação por preço e faz uma revisão textual.

## Classificação do conteúdo

| Nível | Itens | Pode citar |
|---|---|---|
| Abstrato | padrões, fundamentos, técnicas, artefatos, requisitos, categorias, casos de uso | outros itens abstratos |
| Guia | guias práticos | itens abstratos, categorias, empresas e nomes de família (por exemplo, a linha de um modelo, sem a versão) |
| Concreto | ferramentas, serviços, modelos, skills, stacks, notas de CVE | qualquer item |

Um guia cujo assunto é um produto pode descrever os recursos necessários dele, sem fixar a versão específica. Um guia sobre CVEs pode citar os produtos e as versões afetadas, porque a CVE se define por eles.

## Linha de base

Medida em 2026-11-29, só por wikilink e `tabela:`: 155 de 156 categorias, 83 de 115 padrões, 6 de 19 estruturas de dados e 2 de 47 algoritmos referenciam itens concretos. Casos de uso, guias e nomes em texto simples não foram medidos.

Medida em 2026-11-30: 12 travessões em 10 arquivos; cerca de 8 mil emojis ou símbolos em 1592 arquivos (contagem ampla). Preço numérico em 417 de 547 notas de ferramenta (346 iguais a zero) e preço verificado em 712 de 1092 linhas de tabela (629 gratuitas), com 56 unidades em texto livre.

Medida em 2026-11-30 pelo check `nivel` e por `npm run relatorio:nivel`: 7250 referências fora do nível em 397 notas (4617 em casos de uso, 1970 em categorias, 458 em padrões, 196 em guias) e 1725 nomes sem link como candidatos, com falsos positivos esperados.

## Requirements

### Requirement 1: Medir e impedir regressão
1. THE `npm run validate` SHALL ter um check que aponta item abstrato ou guia que cita o que o seu nível não permite, começando como aviso e virando erro ao fim da revisão.
2. THE relatório SHALL cobrir o conteúdo em Markdown, o guia em YAML e as tabelas.

### Requirement 2: Inverter a direção das referências
1. THE schema de todo item abstrato do catálogo SHALL perder os campos que apontam para itens concretos, incluindo `ferramentas`, `ferramentasRecomendadas`, `modelosRecomendados`, `faixasPadrao` e as faixas das variações.
2. THE item concreto SHALL declarar a relação com o item abstrato.
3. THE página do item abstrato SHALL mostrar quem o declara em "Referenciado por", incluindo ferramentas que só existem como linha de tabela.
4. THE migração SHALL provar que nenhuma relação se perdeu, comparando antes e depois.

### Requirement 3: Classificar por preço sem faixas manuais
1. THE categoria SHALL deixar de listar ferramentas em `maisBarata`, `custoBeneficio`, `qualidadeMaxima` e `essenciais`.
2. THE ferramenta SHALL declarar preço ou planos de forma estruturada: tipo de cobrança, unidade de uma lista fechada, valor, fonte e data.
3. WHEN uma categoria é exibida, THE catálogo SHALL listar as ferramentas que a declaram, agrupadas por forma de entrega e cobrança.
4. THE ordenação por preço SHALL comparar apenas valores da mesma unidade.
5. THE ferramenta sem preço verificado SHALL aparecer como "não verificado", e gratuito SHALL ser distinguido de pago.
6. THE ferramenta SHALL poder declarar o destaque "essencial", "custo-benefício" ou "qualidade máxima" em uma categoria, com o critério usado e a justificativa, e THE catálogo SHALL exibi-los.
7. IF um destaque não declara o critério, THEN THE `npm run validate` SHALL apontar o problema.
8. THE destaque migrado das faixas atuais SHALL ter o critério "não verificado", e o validate SHALL listá-lo como pendente, sem falhar (DT-13).

### Requirement 4: Revisão textual
1. THE conteúdo SHALL ficar sem travessões e sem emojis, com check que impeça a volta.
2. THE nome de um item que tem nota SHALL aparecer como link para a nota quando o nível do texto permite citá-lo.
3. IF o nível do texto não permite citar o item, THEN THE texto SHALL ser reescrito de forma agnóstica, em vez de ganhar o link.
4. THE seções do corpo que repetem campos estruturados SHALL ser removidas, e o site SHALL montá-las a partir dos campos.

### Requirement 5: Conteúdo específico
1. THE conteúdo específico de produto ou versão que sair de itens abstratos e guias SHALL ir para nota concreta, sem perda.
2. THE regra `conteudo-agnostico.md` SHALL ser atualizada com a classificação e as exceções acima.

## Decisões do mantenedor (2026-11-30)

1. "Essencial", "custo-benefício" e "qualidade máxima" continuam, declarados pela ferramenta com critério.
2. Listas OWASP com ano no nome e no id continuam como exceção.
3. Os casos de CVE podem ficar no guia de auditoria. Uma nota de CVE, se criada, é concreta e declara a relação com o produto e a versão.

## Fora de escopo
Criar o tipo de nota de CVE.

Definir os critérios dos destaques: fica para uma spec própria (DT-13).

Título duplicado nas notas e uso da largura em telas grandes.

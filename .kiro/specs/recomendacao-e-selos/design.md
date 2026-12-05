# Design: recomendação e selos

## Visão geral

Quatro blocos, em camadas. O dado fica; só a tela e as regras mudam.

1. Interruptor de exibição: um ponto único no código decide se cada selo aparece, e por categoria quais já voltaram.
2. Catálogo de critérios e evidência: conteúdo agnóstico em `content/data/recomendacao/criterios.yaml`, referenciado pelo destaque.
3. Opinião negativa: um vocabulário e um campo de alternativa.
4. Rito de revisão: agente propõe por categoria, dono aprova no merge, registro no destaque.

## 1. Esconder os selos (fase 1)

### Onde cortar

Cortar na renderização, não no dado, em dois pontos:

- Render de notas (`destaquesDe`, tiers da `stack`) e ilha do catálogo (`renderizar`, marca de essencial): não desenhar.
- Consumo programático (`escolhasDoCatalogo` nos fluxos, tela inicial do catálogo, `organizar`): trocar a regra de seleção por uma neutra.

### Interruptor

Módulo novo pequeno (por exemplo `lib/catalog/selos.ts`, nome a confirmar) com `selosVisiveis(selo, categoria?)`. Fase 1: sempre falso. Fase final: lê a lista de categorias liberadas. Fica em `lib/` para o render do site e o cliente da ilha usarem a mesma regra (fronteiras de import conferidas por `npm run deps`).

### Opções para a API (decisão 3)

| Opção | Efeito | Custo |
|---|---|---|
| A. Manter `faixas` como está na API v1 | Consumidores não quebram; o dado "escondido" continua público via API e `llms`/MCP | Zero de migração; esconder fica só na tela, e agente que lê a API ainda vê as faixas |
| B. Manter o campo e publicar vazio quando escondido | A API reflete a decisão do dono | Muda o comportamento sem mudar o schema; consumidores veem faixa vazia, pior que não ter campo |
| C. Nova versão `catalog.v2` sem `faixas` | Coerente e limpo | ADR 0005: duas versões publicadas até a próxima maior, e trabalho de migração do cliente da ilha |

Recomendação: A na fase 1, e rever depois da decisão 5. Motivo: a D18 diz "saem da tela", não "saem do kit", e o dado é a base dos agentes revisores. Contra: consumidores externos ainda leem faixas sem critério (risco de reputação baixo, hoje sem consumidor externo conhecido; não verificado).

### Regras neutras no lugar dos selos

| Lugar | Regra neutra proposta | Alternativa |
|---|---|---|
| Tela inicial do catálogo | Categorias por grupo, sem lista de ferramentas | Ferramentas em ordem alfabética (longa) |
| Lista da categoria | Todas as ferramentas em "Demais ferramentas", em ordem alfabética, com preço comparável quando houver | Ordenar por preço (aproxima de selo implícito) |
| Painel da tarefa | Até 3 ferramentas por ordem alfabética entre as que têm plano de preço, ou só o link para a categoria | Esconder a lista e mostrar só a categoria |
| Stack | Tabela sem as três colunas de faixa | Manter só `maisBarata` como lista de preço |

Consequência: "ordem alfabética" não sugere preferência, mas dá menos ajuda a quem quer uma resposta. O Designer valida a categoria sem colunas. Para o painel da tarefa a opção "só o link para a categoria" é a mais honesta e a mais simples.

### Testes

Reescrever os testes listados no diagnóstico para afirmar: ausência do rótulo no HTML e no DOM da ilha, presença de `faixas` na API (opção A) e estados não vazios. Um teste de regressão confere que o diff da fase 1 não altera `content/`.

## 2. Critérios e evidência

Reaproveita os requisitos 2, 3 e 5 da spec antiga com a tabela de critérios por tipo (ferramenta, modelo, linha de tabela, técnica). Dois ajustes:

- O destaque ganha `criterio_id` e `evidencias[]`. O campo livre `criterio` fica por compatibilidade e vira obrigatório só para o que ainda não migrou. Mudança de esquema: volta ao dono (D19).
- `validate` passa a ter três estados: verificado, vencido, não verificado. Aviso hoje; erro só depois da decisão 7.

## 3. Opinião negativa: opções de forma (decisão 1)

| Opção | Vocabulário | Prós | Contras |
|---|---|---|---|
| A. Dois níveis | `cautela`, `evitar` | Simples; cabe no esquema atual como um campo; sem pretensão de acompanhar experimentos | Não diz o que é novo e promissor; perde simetria com a opinião positiva |
| B. Quatro anéis (estilo radar) | `adotar`, `testar`, `avaliar`, `evitar` | Simétrico, legível, casa com a fonte externa e com a pergunta "o que fazer com isso"; cobre o positivo e o negativo num eixo só | `testar` e `avaliar` pedem evidência de experimento que o kit não tem sozinho; dependência da fonte externa; muda o vocabulário dos selos atuais (essencial vira o quê?) |
| C. Dois eixos separados | positivo (`essencial`, ...) e negativo (`cautela`, `evitar`), cada um com critério | Preserva o que existe e o que o dono pediu em D28 literalmente | Dois vocabulários; item pode ter dois valores, a validação precisa proibir contradição |
| D. Anel único por categoria com motivo livre | `evitar` + texto | Mínimo | Sem critério reutilizável, volta ao problema atual |

Recomendação: C em esquema, com A como vocabulário negativo na primeira entrega. Isto é: dois valores negativos (`cautela`, `evitar`), critério e alternativa obrigatórios, convivendo com os selos positivos escondidos. Abre caminho para B se o radar externo, depois de verificado, sustentar `testar` e `avaliar`. Motivo: a D28 pede opinião negativa; o ganho de B (anéis do meio) depende de evidência que ainda não existe e de licença não verificada. O esquema deve nomear o campo de modo que acrescentar anéis depois não exija migração (`posicao` com lista fechada em vez de dois booleanos).

## 4. Agentes revisores

Papéis candidatos (agentes com `atuacao_de_agente: execucao` em `papeis.yaml`; confirmar a lista lendo o arquivo na tarefa 3.1):

| Tipo de item | Revisor proposto | Por quê |
|---|---|---|
| Ferramenta de segurança | `seguranca` | Domínio |
| Ferramenta de infraestrutura e pipeline | `devops` | Domínio |
| Ferramenta de código, teste e análise | `dev` e `qa` | Domínio |
| Modelo e ferramenta de IA | `engenheiro-de-ia` | Domínio, ligado a IA-1 |
| Ferramenta de dados | `engenheiro-de-dados` | Domínio |
| Observabilidade e operação | `sre` | Domínio |
| Arquitetura e padrões | `arquiteto` | Domínio, ligado a AQ2 |
| Técnicas | `tech-lead` | Ligado a TL-2 |

Priorização (D18): começar por duas ou três categorias dentro das 24 mais usadas nos fluxos (saída do relatório, requisito 2) e só ampliar depois de um lote aprovado. Limite: agente não decide religar selo; só propõe e o dono aprova no merge. Revisão de `apoio` (suporte, RTE) não existe nesta spec.

Registro: campos `revisado_por`, `revisado_em` e `decisao` no destaque (requisito 5). Alternativa rejeitada: arquivo de log separado (duplica o dado, desatualiza).

## 5. Fonte externa: opções de uso (decisão 5)

| Opção | Efeito | Risco |
|---|---|---|
| A. Só sinal no relatório | Ajuda o agente revisor a priorizar | Baixo; licença de leitura (não de cópia) é a única dúvida |
| B. Evidência `independente` de um critério | Dá lastro a "Essencial" e ao negativo | Depende de licença e de a fonte manter a edição; não pode ser a única evidência (requisito 6) |
| C. Anel exibido na tela | Mais visível | Alto: republicar classificação de terceiro; licença não verificada |

Recomendação: A agora, B depois da licença verificada (tarefa 3.3), C fora.

## 6. Volta à tela

Por categoria, com os quatro testes do requisito 9, mais uma meta global proposta (decisão 6). Interruptor lê uma lista de categorias liberadas versionada no repositório; o histórico mostra quem liberou e quando.

## Riscos

- Esconder sem regra neutra deixa telas vazias (diagnóstico, itens 1 a 3). Mitigação: fase 1 só fecha com a tabela de regras neutras decidida e o Designer validando.
- A API continua expondo o dado escondido (opção A). Mitigação: registrar na decisão 3.
- Esquema novo (critério, evidência, marca negativa) muda o modelo de dados: volta ao dono (D19).
- A contagem de 3.579 mudará se outras specs migrarem destaques; refazer com o relatório assim que existir.

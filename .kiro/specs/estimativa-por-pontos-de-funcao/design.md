# Design: estimativa por pontos de função

## Peças

1. Técnica `tec_analise_de_pontos_de_funcao` em `content/guide/catalogos/tecnicas.yaml`, no formato das vizinhas (`tec_planning_poker`, `tec_caso_de_negocio`), `status: rascunho`.
2. Artefato `contagem_de_pontos_de_funcao` em `artefatos.yaml` (conferir colisão no `ids.lock.json`).
3. Variável `faixa_de_pontos` em `variaveis.yaml`, tipo texto se o schema aceitar (senão enum de faixas: pequena, média, grande; ver opção B).
4. Ligação na subtarefa de refinamento de `feature.yaml`, no campo `tecnicas` (`tecnica`, `uso`, `quando`, `porque`), com a variação manual e com IA no formato que a spec de esquema das subtarefas (D17) definir.
5. Nota abstrata em `content/pt-BR/` (tipo técnica), agnóstica, com fonte primária e data. Overlay `en` depois.

## Opção A, B, C: onde mora a estimativa

| Opção | Descrição | Prós | Contras |
|---|---|---|---|
| A | Só artefato (documento com a contagem e a faixa) | Simples, sem esquema novo | O fluxo não consegue ler a faixa |
| B | Artefato mais variável `faixa_de_pontos` | O gateway e a estrutura do time leem a faixa | Variável derivada de documento pode divergir |
| C | Campo novo na demanda no esquema | Estimativa de primeira classe (R2) | Muda o schema, precisa de ADR |

Recomendação: B. Cabe no modelo atual (artefato e variável já existem) e deixa C como evolução se R2 for estendida a todas as demandas.

## O que a entrada carrega

- Entidades (dados mantidos pelo sistema) e integrações (dados mantidos fora e só lidos).
- Atributos de cada uma (para a complexidade).
- Transações: entradas, saídas e consultas que a demanda cria ou altera.
- Para cada item: nome, tipo, origem (descrição, contrato de dados, conversa) e confiança (confirmado ou "não verificado").
- Na forma com IA, o agente preenche a lista a partir da descrição e marca cada item como proposto. A pessoa confirma ou corrige.

Sem relação com o booleano `tem_integracao`: ele só dispara a pergunta; a contagem detalha.

## Como a faixa aparece

- No artefato: tabela de itens, mínimo, máximo, suposições, data, versão do manual.
- Mínimo: só itens confirmados. Máximo: confirmados mais os "não verificados" com a complexidade mais alta plausível.
- No site: pergunta "qual a faixa de pontos desta demanda?" na subtarefa, com o exemplo mostrando dois números e um aviso de que não é prazo nem preço.
- Nunca um único número, nunca moeda.

## Ligação com `estrutura_do_time`

- A variável `estrutura_do_time` (R2) vem do PR #152, não verificado. Antes de ligar, ler o PR.
- A liga é uma pergunta com `por_contexto`: "o teto da faixa cabe ao time e aos agentes que a estrutura prevê?". O "não" leva a redefinir a estrutura ou a quebrar a demanda.
- Sem tabela pontos para pessoas.

## Riscos

- Contagem sem fonte aberta: a nota só publica depois de ler o manual (tarefa 1.1).
- Falsa precisão: mitigada pela faixa e pelo aviso.
- Custo da contagem em demanda pequena: `quando_evitar`.
- Colisão de id e de variável com o PR #152.

## Testes

- Validação de esquema e dos checks `nivel`, `estilo`, `public-terms` pelo `npm run validate`.
- Teste na área do guia (`tests/areas.ts`): técnica ligada, exemplo com faixa de dois extremos, nenhum texto com conversão em dinheiro.
- Rodar `npm run guide:expected` só depois de mudar o guia.

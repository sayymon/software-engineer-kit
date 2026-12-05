# Marco: PI Planning simulada com os agentes por papel (2026-12-05)

Estado: relato do marco, escrito no mesmo dia. Faz parte da cronologia de como o kit foi composto.

## Resumo

Em 2026-12-05 o dono do kit conduziu, no Claude Code, uma reunião no formato de PI Planning com os agentes por papel do próprio kit. O dono fez o papel de sponsor e falou por voz (ditado). Os agentes representaram os papéis de engenharia, e o orquestrador (o próprio Claude) fez a voz do gerente de engenharia, papel humano que não tem agente no kit.

O resultado foi um registro único com 39 decisões do dono (D1 a D39), a triagem de 57 decisões abertas das specs, três specs novas em rascunho e a atualização de mais de 60 arquivos de specs e documentos de produto. Tudo seguiu no mesmo pull request das specs da avaliação por papel.

## Por que a reunião aconteceu

A avaliação holística por papel (`docs/registros/reviews/avaliacao-holistica-por-papel.md`) tinha gerado 9 specs em rascunho. Elas somavam cerca de cem decisões abertas para o dono e 7 conflitos entre specs (C1 a C7). Decidir isso em listas seria lento e perderia a visão de conjunto. A ideia foi usar o que o kit propõe: o rito `rito_pi_planning` (`content/guide/ritos.yaml`), com os papéis certos na sala.

## Quem participou

| Quem | Papel na reunião |
|---|---|
| Dono do kit | Sponsor. Trouxe a visão, respondeu as decisões e corrigiu os rumos. Conversou por voz |
| Agente PM e o orquestrador como gerente de engenharia | Abriram a reunião e traziam um tema por vez, a pedido do dono |
| Agente RTE | Facilitou o rito e propôs a aprovação em lote |
| Agentes por papel | Arquiteto, tech lead, dev, QA, segurança, SRE, engenharia de dados, designer, suporte, DevOps e engenharia de IA deram posição por área e fizeram perguntas entre si |
| Agentes de pesquisa e de escrita | Foram lançados em segundo plano para levantar a lei de privacidade, triar as decisões, aprofundar três grupos de decisões e atualizar as specs |
| Outras sessões do Claude Code | Uma sessão sobre novas demandas implementou as variáveis de contexto em outro pull request e avisou esta sessão. Outra sessão cuida da spec de cargos |

O papel de gerente de engenharia é humano no kit (`atuacao_de_agente: nao`). Nesta reunião ele foi simulado pelo orquestrador, e isso fica registrado como limite: foi uma voz de apoio, não uma pessoa decidindo.

## Como foi orquestrado

1. **Formato do rito.** Seguiu a ordem da agenda do `rito_pi_planning`: visão de negócio, arquitetura, quebra por times, dependências, riscos e voto de confiança, adaptada a uma reunião de decisões.
2. **Um tema por vez.** O dono pediu que PM e gerente trouxessem um assunto de cada vez, para pensar com calma. Cada tema chegou com contexto, opções e uma recomendação.
3. **Perguntas entre agentes.** Os agentes se questionaram entre si, e o orquestrador consolidou as posições em rodadas.
4. **Registro único.** Cada resposta do dono virou uma linha em `docs/registros/decisoes-do-dono-2026-12-05.md`, com as specs afetadas. Só entrou como decidido o que o dono respondeu de forma explícita. Posição de agente ficou como recomendação.
5. **Aprovação em lote.** Para as decisões que não mudam esquema nem o que o usuário vê, o dono aprovou a recomendação de cada área em bloco e revisa no pull request. O que muda comportamento visível voltou para ele, uma a uma.
6. **Agentes em segundo plano.** Pesquisa, triagem e atualização das specs rodaram em paralelo, em arquivos separados, e cada relatório foi conferido por amostragem antes de virar commit.
7. **Voz.** O dono falou por ditado. Isso acelerou a conversa, e também exigiu cuidado com termos: "atalho", "fonte" e "staff" foram corrigidos durante a reunião (ver aprendizados).

## Principais insights e decisões

- **Público e nome.** Engenheiros de software primeiro, quem constrói com IA depois, como caminho natural até "vibe engineer". O produto passa a se chamar Software Engineering Kit, com renomeação por completo.
- **IA dentro de cada tarefa.** Nenhuma etapa é cortada e não há trilha própria de IA. Cada subtarefa tem a forma manual e a forma com IA, e a IA muda estimativa, gates e shift left.
- **Variáveis de contexto.** O fluxo se adapta por porte, ponto de partida, jurisdição e estrutura do time, sem condicionais no texto. O que é descoberto no refinamento, como dados pessoais, não vira variável do diagrama.
- **Papéis e cargos.** Uma pessoa acumula papéis. O DPO é um papel condicionado ao porte. Foram definidos papéis de escala, com Scrum Master por ser o nome comum. A spec de cargos segue em outra sessão.
- **Operação.** Severidade em três níveis, aviso de correção em duas subtarefas, comunicado de incidente aprovado só no SEV1, aceite de risco pelo responsável da demanda e hotfix pelo tech lead ou pelo dev do ticket.
- **Qualidade das recomendações.** Os selos de recomendação saem da tela, porque 3.523 de 3.579 não tinham critério. A opinião negativa ("evitar", "cautela") fica, com critério verificável.
- **Custo.** Estimativa por pontos de função como técnica de refinamento, útil em empresa grande e no freelance, morando num artefato.
- **Competências.** O conceito de competência já existia no kit. A trilha do iniciante vira uma jornada que aponta para a competência, e a escada de níveis vai além do avançado, com staff e especialista.

A lista completa, com as specs afetadas, está no [registro de decisões](../decisoes-do-dono-2026-12-05.md).

## Aprendizados do processo

- **O dono corrige o rumo, e o registro precisa acompanhar.** "Atalho com IA" foi um eixo proposto pelos agentes e o dono desfez: atalho não corta etapa. "Fonte" é origem de informação e não serve para chamar uma competência. O staff não é o topo da carreira. Cada correção foi registrada na hora.
- **Recomendação não é decisão.** Duas decisões do dono (aceite de risco e hotfix) foram diferentes da recomendação dos agentes, e o registro guarda as duas.
- **Verificar antes de afirmar.** O agente de pesquisa não conseguiu abrir fontes primárias de alguns temas (por exemplo o método de pontos de função e parte da lei de privacidade). Tudo isso ficou como "não verificado", e o kit só afirma o que tem fonte.
- **Conferir por amostragem.** Cada relatório de agente foi checado contra os arquivos do repositório antes de entrar. Algumas inconsistências apareceram assim, como textos antigos de recomendação que o registro já tinha superado.
- **Cuidado com o que não foi aprovado.** Três itens ficaram como recomendação, sem aprovação explícita, e foram marcados para revisão no pull request.
- **Sessões paralelas precisam de avisos.** O trabalho de outra sessão sobre variáveis de contexto cruzou com esta reunião, e os avisos entre sessões evitaram duplicar definições.

## O que ficou aberto

- Validação jurídica da pesquisa de privacidade. Nada daquele texto entra no guia antes disso.
- Níveis de competência acima de avançado e o desenho de cargos, na spec de cargos.
- A marca negativa nos selos pode voltar antes dos selos positivos.
- Perguntas menores da renomeação e a execução das etapas, em pull requests de código separados.
- Tech lead TL-2 e TL-3, PM Q4 e o resíduo da decisão 3 de suporte.

## Limites deste relato

- A reunião foi uma simulação: os agentes são modelos de linguagem que recomendam, e quem decide é o dono.
- As decisões entram nas specs em rascunho. Elas ainda passam pela revisão do pull request.
- Este relato resume o que foi registrado em documentos e no histórico da sessão. Detalhes de fala não estão transcritos.

## Artefatos gerados

- [Registro de decisões do dono](../decisoes-do-dono-2026-12-05.md)
- [Levantamento e triagem das decisões abertas](../lote-de-decisoes-pendentes-2026-12-05.md)
- Embasamento por grupo: [selos e superadas](../visao-selos-e-superadas-2026-12-05.md), [sem recomendação](../visao-sem-recomendacao-2026-12-05.md) e [conflitos](../visao-conflitos-2026-12-05.md)
- [Pesquisa de privacidade](../reviews/privacidade-encarregado-e-jurisdicoes.md), não validada juridicamente
- Specs novas: `renomeacao-software-engineering-kit`, `recomendacao-e-selos` e `estimativa-por-pontos-de-funcao`, em `.kiro/specs/`

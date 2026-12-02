---
id: resposta_a_incidentes
tipo: caso-de-uso
nome: Resposta a incidentes
aliases: []
descricao: Detectar, comunicar, mitigar e aprender com incidentes em produção.
funcionalidadesNecessarias:
  - "[[geracao_de_texto|Geração de texto]]"
  - "[[raciocinio|Raciocínio]]"
  - "[[tracing|Tracing]]"
  - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
categorias:
  - "[[observabilidade_apm|Observabilidade e APM]]"
  - "[[status_incidentes|Status e monitoramento de disponibilidade]]"
  - "[[gestao_incidentes_on_call|Gestão de incidentes e on-call]]"
  - "[[agente_codigo|Agente de código]]"
  - "[[wiki_base_conhecimento|Wiki e base de conhecimento]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - pequena
  - media
  - grande
segmentos:
  - devops-infra
  - software-saas
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[infraestrutura_devops_e_seguranca|Infraestrutura, DevOps e segurança]]"
variacoes:
  - id: inc-deteccao-alertas
    nome: Detecção e alertas
    descricao: Alertas com baixo ruído ligados a SLO.
    funcionalidades:
      - "[[tracing|Tracing]]"
      - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Agente de métricas e regras de alerta
        fonte: editorial
      - chave: Escala típica
        valor: Alertas ligados a SLO
        fonte: editorial
      - chave: Fase do incidente
        valor: Detecção
        fonte: editorial
  - id: inc-plantao-escalonamento
    nome: Plantão e escalonamento
    descricao: Escala, chamada e reconhecimento do alerta.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[human_in_the_loop_funcionalidade|Human in the loop]]"
    parametros:
      - chave: Ambiente de execução
        valor: Serviço de escala e chamada
        fonte: editorial
      - chave: Escala típica
        valor: Equipe de plantão rotativa
        fonte: editorial
      - chave: Fase do incidente
        valor: Escalonamento do alerta
        fonte: editorial
  - id: inc-comunicacao-status
    nome: Comunicação e página de status
    descricao: Mensagem a clientes e atualização pública.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[saida_estruturada|Saída estruturada]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Página de status pública
        fonte: editorial
      - chave: Escala típica
        valor: Clientes afetados
        fonte: editorial
      - chave: Fase do incidente
        valor: Comunicação durante o incidente
        fonte: editorial
    verificadoEm: 2026-11-23
  - id: inc-investigacao-agente
    nome: Investigação assistida
    descricao: Hipóteses e consultas a logs sugeridas por agente.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Terminal com acesso somente leitura a logs
        fonte: editorial
      - chave: Escala típica
        valor: Um incidente ativo
        fonte: editorial
      - chave: Fase do incidente
        valor: Investigação com hipóteses
        fonte: editorial
  - id: inc-pos-mortem
    nome: Pós-mortem
    descricao: Linha do tempo, causas e ações corretivas.
    funcionalidades:
      - "[[geracao_de_texto|Geração de texto]]"
      - "[[raciocinio|Raciocínio]]"
    excecao: ""
    parametros:
      - chave: Ambiente de execução
        valor: Wiki da equipe
        fonte: editorial
      - chave: Escala típica
        valor: Um documento por incidente
        fonte: editorial
      - chave: Fase do incidente
        valor: Aprendizado e ações corretivas
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Resposta a incidentes
## Descrição
Detectar, comunicar, mitigar e aprender com incidentes em produção.
## Quando aplicar
- Plantão de equipe de produto
- Incidente com impacto ao cliente
## Funcionalidades necessárias
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
- [[tracing|Tracing]] - Registro detalhado de cada chamada de modelo e ferramenta, com tempo, custo e entrada e saída.
- [[avaliacao_de_qualidade|Avaliação de qualidade]] - Medição da qualidade das respostas com testes, métricas e juízes automáticos.
- [[automacao_de_workflow|Automação de workflow]] - Execução automática de processos entre sistemas, com gatilhos e ações.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Plantão e alertas somam licenças por pessoa e o custo mensal decide em equipes pequenas.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[infraestrutura_devops_e_seguranca|Infraestrutura, DevOps e segurança]]

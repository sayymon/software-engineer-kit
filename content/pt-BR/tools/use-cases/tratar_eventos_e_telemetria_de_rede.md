---
id: tratar_eventos_e_telemetria_de_rede
tipo: caso-de-uso
nome: Tratar eventos e telemetria de rede em escala
aliases:
  - telecom-grande-empresa
  - Telecom (grande empresa)
descricao: Tratar grandes volumes de eventos e telemetria de rede, com análise em tempo real, observabilidade e plataforma de containers.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[tracing|Tracing]]"
  - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
categorias:
  - "[[mensageria_streaming|Mensageria e streaming]]"
  - "[[serie_temporal|Série temporal]]"
  - "[[busca_analitico|Busca]]"
  - "[[analitico_olap|Banco analítico (OLAP)]]"
  - "[[observabilidade_apm|Observabilidade e APM]]"
  - "[[containers_orquestracao|Containers e orquestração]]"
  - "[[infraestrutura_como_codigo|Infraestrutura como código]]"
  - "[[suporte_atendimento|Suporte e atendimento]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - grande
segmentos:
  - geral
nicho: operadoras e provedores de telecomunicações
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: telecom-eventos-metricas
    nome: Eventos e métricas de rede
    descricao: Mensageria, séries temporais e busca analítica.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[tracing|Tracing]]"
    parametros:
      - chave: Porte
        valor: Operadora de telecom de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Resoluções da Anatel
        fonte: não verificado
      - chave: Volume típico
        valor: Milhões de eventos de rede por minuto
        fonte: editorial
  - id: telecom-operacao-suporte
    nome: Operação e suporte
    descricao: Observabilidade, contêineres e atendimento.
    funcionalidades:
      - "[[tracing|Tracing]]"
      - "[[avaliacao_de_qualidade|Avaliação de qualidade]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Operadora de telecom de grande porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Resoluções da Anatel e Código de Defesa do Consumidor
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de chamados por hora
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Tratar eventos e telemetria de rede em escala
## Descrição
Tratar grandes volumes de eventos e telemetria de rede, com análise em tempo real, observabilidade e plataforma de containers.
## Quando aplicar
- Analisar bilhões de eventos de rede
- Operar milhares de serviços com alta disponibilidade
## Pilha por categoria
- [[mensageria_streaming|Mensageria e streaming]] - eventos de rede
- [[serie_temporal|Série temporal]] - telemetria
- [[busca_analitico|Busca e analítico]] - análise em tempo real
- [[observabilidade_apm|Observabilidade e APM]] - saúde dos serviços
- [[containers_orquestracao|Containers e orquestração]] - plataforma de serviços
- [[infraestrutura_como_codigo|Infraestrutura como código]] - ambientes reproduzíveis
- [[suporte_atendimento|Suporte e atendimento]] - atendimento em grande escala
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Em volumes de bilhões de eventos, o custo por gigabyte e por consulta decide a viabilidade.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** grande empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]

---
id: arquitetura_e_system_design
tipo: caso-de-uso
nome: Arquitetura e system design
aliases: []
descricao: Desenhar sistemas escaláveis, escolher componentes e registrar trade-offs.
funcionalidadesNecessarias:
  - "[[raciocinio|Raciocínio]]"
  - "[[busca_na_web|Busca na web]]"
  - "[[contexto_longo|Contexto longo]]"
  - "[[geracao_de_infografico|Geração de infográfico]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[system_design_arquitetura|System design e arquitetura]]"
  - "[[documentacao_diagramas|Documentação]]"
  - "[[diagramas|Diagramas]]"
  - "[[banco_relacional|Banco relacional]]"
  - "[[mensageria_streaming|Mensageria e streaming]]"
  - "[[precos_custos_nuvem_ia|Custos de nuvem]]"
  - "[[precos_de_modelos_ia|Preços de modelos de IA]]"
  - "[[gateway_api_service_mesh|Gateway de API]]"
  - "[[malha_de_servicos|Service mesh]]"
  - "[[orquestracao_workflows_sagas|Orquestração de workflows e sagas]]"
  - "[[captura_mudancas_event_store|Captura de mudanças (CDC)]]"
  - "[[event_store|Event store]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - pequena
  - media
  - grande
segmentos:
  - desenvolvimento-software
  - software-saas
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[desenvolvimento_de_software|Desenvolvimento de software]]"
variacoes:
  - id: arq-estudo-referencia
    nome: Estudo de referência
    descricao: Padrões e casos reais de sistemas parecidos.
    funcionalidades:
      - "[[busca_na_web|Busca na web]]"
      - "[[raciocinio|Raciocínio]]"
    parametros:
      - chave: Etapa do desenho
        valor: Pesquisa de referências
        fonte: editorial
      - chave: Escala típica
        valor: Sistema de médio a grande porte
        fonte: editorial
      - chave: Entregável
        valor: Lista de padrões e casos reais
        fonte: editorial
  - id: arq-diagrama-c4
    nome: Diagramas de contexto e contêiner
    descricao: Modelo C4 e visão de componentes.
    funcionalidades:
      - "[[geracao_de_infografico|Geração de infográfico]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Etapa do desenho
        valor: Documentação da arquitetura
        fonte: editorial
      - chave: Escala típica
        valor: Um sistema com vários contêineres
        fonte: editorial
      - chave: Entregável
        valor: Diagramas de contexto, contêiner e componente
        fonte: editorial
  - id: arq-escolha-dados
    nome: Escolha de banco e armazenamento
    descricao: Relacional, documento, cache ou analítico por carga.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Etapa do desenho
        valor: Decisão de armazenamento
        fonte: editorial
      - chave: Escala típica
        valor: Carga estimada de leitura e escrita
        fonte: editorial
      - chave: Entregável
        valor: Banco escolhido com registro da decisão
        fonte: editorial
  - id: arq-mensageria
    nome: Mensageria e eventos
    descricao: Filas, tópicos e consistência eventual.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Etapa do desenho
        valor: Decisão de integração
        fonte: editorial
      - chave: Escala típica
        valor: Eventos entre vários serviços
        fonte: editorial
      - chave: Entregável
        valor: Filas, tópicos e consistência eventual
        fonte: editorial
  - id: arq-custos-nuvem
    nome: Custo e capacidade
    descricao: Estimar custo mensal e limites por provedor.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[busca_na_web|Busca na web]]"
    excecao: ""
    parametros:
      - chave: Etapa do desenho
        valor: Estimativa de custo
        fonte: editorial
      - chave: Escala típica
        valor: Custo mensal por provedor
        fonte: editorial
      - chave: Entregável
        valor: Planilha de custo e capacidade
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Arquitetura e system design
## Descrição
Desenhar sistemas escaláveis, escolher componentes e registrar trade-offs.
## Quando aplicar
- Novo serviço ou plataforma
- Evolução de sistema legado
## Funcionalidades necessárias
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
- [[busca_na_web|Busca na web]] - Consulta à web em tempo real, com resposta fundamentada em fontes.
- [[contexto_longo|Contexto longo]] - Janela de contexto grande o bastante para ler bases de código, contratos e longos históricos de uma vez.
- [[geracao_de_infografico|Geração de infográfico]] - Criação de infográficos e diagramas a partir de texto ou notas.
- [[geracao_de_texto|Geração de texto]] - Produção de texto livre ou orientado por instruções, de rascunhos a respostas longas.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. Decisão de arquitetura é cara de reverter e a dependência de fornecedor pesa.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[desenvolvimento_de_software|Desenvolvimento de software]]

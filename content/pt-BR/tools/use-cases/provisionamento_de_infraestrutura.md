---
id: provisionamento_de_infraestrutura
tipo: caso-de-uso
nome: Provisionamento de infraestrutura
aliases: []
descricao: Definir e versionar infraestrutura com código, módulos e políticas.
funcionalidadesNecessarias:
  - "[[geracao_de_codigo|Geração de código]]"
  - "[[edicao_de_codebase|Edição de codebase]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[deploy_gerenciado|Deploy gerenciado]]"
  - "[[raciocinio|Raciocínio]]"
categorias:
  - "[[infraestrutura_como_codigo|Infraestrutura como código]]"
  - "[[containers_orquestracao|Containers e orquestração]]"
  - "[[precos_custos_nuvem_ia|Custos de nuvem]]"
  - "[[precos_de_modelos_ia|Preços de modelos de IA]]"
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
  - devops-infra
nicho: ""
nivel: caso
eixo: tarefa
macro: "[[infraestrutura_devops_e_seguranca|Infraestrutura, DevOps e segurança]]"
variacoes:
  - id: iac-declarativo
    nome: Provisionamento declarativo
    descricao: Recursos em arquivos versionados com plano e aplicação.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Linguagem ou runtime
        valor: HCL, linguagem declarativa de recursos
        fonte: editorial
      - chave: Ambiente de execução
        valor: CLI local e pipeline
        fonte: editorial
      - chave: Escala típica
        valor: Dezenas de recursos
        fonte: editorial
  - id: iac-linguagem-geral
    nome: Infraestrutura em linguagem geral
    descricao: Código em linguagem de programação com testes.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: TypeScript, Python, Go ou C#
        fonte: editorial
      - chave: Ambiente de execução
        valor: CLI e SDK com testes unitários
        fonte: editorial
      - chave: Escala típica
        valor: Centenas de recursos
        fonte: editorial
    verificadoEm: 2026-11-23
  - id: iac-configuracao-servidores
    nome: Configuração de servidores
    descricao: Pacotes e serviços por playbook.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[edicao_de_codebase|Edição de codebase]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: YAML em playbooks
        fonte: editorial
      - chave: Ambiente de execução
        valor: Conexão SSH nos servidores
        fonte: editorial
      - chave: Escala típica
        valor: Dezenas de servidores
        fonte: editorial
    verificadoEm: 2026-11-23
  - id: iac-containers
    nome: Contêineres e orquestração
    descricao: Imagens, manifestos e clusters.
    funcionalidades:
      - "[[geracao_de_codigo|Geração de código]]"
      - "[[deploy_gerenciado|Deploy gerenciado]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Dockerfile e manifestos YAML
        fonte: editorial
      - chave: Ambiente de execução
        valor: Docker local e cluster Kubernetes
        fonte: editorial
      - chave: Escala típica
        valor: Dezenas de serviços em contêineres
        fonte: editorial
  - id: iac-custo-previsto
    nome: Custo previsto no plano
    descricao: Estimar custo antes de aplicar.
    funcionalidades:
      - "[[raciocinio|Raciocínio]]"
      - "[[contexto_longo|Contexto longo]]"
    excecao: ""
    parametros:
      - chave: Linguagem ou runtime
        valor: Saída do plano de infraestrutura como código
        fonte: editorial
      - chave: Ambiente de execução
        valor: Etapa do pipeline antes do apply
        fonte: editorial
      - chave: Escala típica
        valor: Custo mensal previsto por mudança
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Provisionamento de infraestrutura
## Descrição
Definir e versionar infraestrutura com código, módulos e políticas.
## Quando aplicar
- Ambiente reproduzível
- Multicloud com módulos
## Funcionalidades necessárias
- [[geracao_de_codigo|Geração de código]] - Criação de código novo a partir de descrições, exemplos ou testes.
- [[edicao_de_codebase|Edição de codebase]] - Alteração coordenada de vários arquivos de um repositório, com leitura de contexto e execução de comandos.
- [[automacao_de_workflow|Automação de workflow]] - Execução automática de processos entre sistemas, com gatilhos e ações.
- [[deploy_gerenciado|Deploy gerenciado]] - Hospedagem de modelos e agentes em serviço gerenciado, com escala e monitoramento.
- [[raciocinio|Raciocínio]] - Resolução de problemas em várias etapas, com planejamento, lógica e matemática.
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. A linguagem de infraestrutura escolhida amarra módulos e estado por anos.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Macro:** [[infraestrutura_devops_e_seguranca|Infraestrutura, DevOps e segurança]]

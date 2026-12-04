---
id: analisar_safras_e_operacao_de_campo
tipo: caso-de-uso
nome: Analisar safras e integrar a operação de campo ao ERP
aliases:
  - agronegocio-grande-empresa
  - Agronegócio (grande empresa)
descricao: Coletar dados de campo e máquinas, armazenar grandes volumes, analisar safras e integrar operação ao ERP.
funcionalidadesNecessarias:
  - "[[integracao_de_apis|Integração de APIs]]"
  - "[[automacao_de_workflow|Automação de workflow]]"
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[serie_temporal|Série temporal]]"
  - "[[objetos_cdn|Armazenamento de objetos]]"
  - "[[cdn_distribuicao_conteudo|CDN]]"
  - "[[erp|ERP]]"
  - "[[bi_dashboards|BI e dashboards]]"
  - "[[frameworks_mobile|Frameworks de mobile]]"
  - "[[aplicativos_self_hosted|Aplicativos self-hosted]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: custo
porte:
  - grande
segmentos:
  - agro
nicho: cooperativas, tradings e grandes produtores
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: agro-telemetria-campo
    nome: Telemetria de campo e frota
    descricao: Sensores, séries temporais e aplicativo de campo.
    funcionalidades:
      - "[[integracao_de_apis|Integração de APIs]]"
      - "[[automacao_de_workflow|Automação de workflow]]"
    parametros:
      - chave: Porte
        valor: Grande produtor ou cooperativa
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para dados de produtores
        fonte: não verificado
      - chave: Volume típico
        valor: Milhões de leituras de sensores por dia
        fonte: editorial
  - id: agro-imagens-erp
    nome: Imagens de satélite e ERP
    descricao: Armazenamento de objetos, ERP e indicadores de safra.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Grande produtor ou cooperativa
        fonte: editorial
      - chave: Regulação aplicável
        valor: Legislação ambiental e rastreabilidade de produção
        fonte: não verificado
      - chave: Volume típico
        valor: Terabytes de imagens por safra
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Analisar safras e integrar a operação de campo ao ERP
## Descrição
Coletar dados de campo e máquinas, armazenar grandes volumes, analisar safras e integrar operação ao ERP.
## Quando aplicar
- Monitorar sensores de campo e frota
- Planejar safra e logística com dados
## Pilha por categoria
- [[serie_temporal|Série temporal]] - dados de sensores e telemetria
- [[objetos_cdn|Armazenamento de objetos e CDN]] - imagens de satélite e drones
- [[erp|ERP]] - gestão da operação
- [[bi_dashboards|BI e dashboards]] - indicadores de safra
- [[frameworks_mobile|Frameworks de mobile]] - aplicativo de campo
- [[aplicativos_self_hosted|Aplicativos self-hosted]] - serviços na fazenda sem internet estável
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** custo. Dados de campo crescem rápido, e o custo de armazenamento e de transferência decide a viabilidade.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** grande empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]

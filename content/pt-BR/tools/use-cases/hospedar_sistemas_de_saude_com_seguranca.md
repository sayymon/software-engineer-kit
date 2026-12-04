---
id: hospedar_sistemas_de_saude_com_seguranca
tipo: caso-de-uso
nome: Hospedar sistemas de saúde com segurança e indicadores
aliases:
  - saude-e-hospitais-media-empresa
  - Saúde e hospitais (média empresa)
descricao: Hospedar sistemas de saúde com segurança, identidade centralizada, segredos protegidos e indicadores para a gestão.
funcionalidadesNecessarias:
  - "[[saida_estruturada|Saída estruturada]]"
  - "[[geracao_de_texto|Geração de texto]]"
categorias:
  - "[[nuvem_publica_generalista|Nuvem pública generalista]]"
  - "[[banco_relacional|Banco relacional]]"
  - "[[autenticacao_identidade|Autenticação e identidade]]"
  - "[[senhas_segredos|Gerenciador de senhas]]"
  - "[[deteccao_de_segredos|Detecção de segredos vazados]]"
  - "[[gerenciamento_de_segredos|Gerenciamento de segredos e chaves]]"
  - "[[bi_dashboards|BI e dashboards]]"
  - "[[assinatura_eletronica|Assinatura eletrônica]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: privacidade-de-dados
porte:
  - media
segmentos:
  - saude
nicho: hospitais, laboratórios e operadoras regionais
nivel: caso
eixo: cenario
macro: "[[negocio_por_setor|Negócio por setor]]"
variacoes:
  - id: hospital-nuvem-dados
    nome: Nuvem e dados clínicos
    descricao: Banco relacional, identidade e auditoria.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    parametros:
      - chave: Porte
        valor: Hospital de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para dados de saúde
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de internações por ano
        fonte: editorial
  - id: hospital-assinatura-indicadores
    nome: Assinatura e indicadores
    descricao: Termos assinados e painéis de ocupação.
    funcionalidades:
      - "[[saida_estruturada|Saída estruturada]]"
      - "[[geracao_de_texto|Geração de texto]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Hospital de médio porte
        fonte: editorial
      - chave: Regulação aplicável
        valor: Resolução do CFM sobre prontuário e LGPD
        fonte: não verificado
      - chave: Volume típico
        valor: Centenas de documentos assinados por dia
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Hospedar sistemas de saúde com segurança e indicadores
## Descrição
Hospedar sistemas de saúde com segurança, identidade centralizada, segredos protegidos e indicadores para a gestão.
## Quando aplicar
- Proteger prontuários e exames
- Dar visão gerencial dos atendimentos
## Pilha por categoria
- [[nuvem_publica_generalista|Nuvem pública generalista]] - hospedagem com conformidade
- [[banco_relacional|Banco relacional]] - prontuário e agendas
- [[autenticacao_identidade|Autenticação e identidade]] - acesso por perfil
- [[senhas_segredos|Gerenciador de senhas e segredos]] - segredos de aplicações
- [[bi_dashboards|BI e dashboards]] - indicadores assistenciais
- [[assinatura_eletronica|Assinatura eletrônica]] - laudos e termos
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** privacidade-de-dados. Dados de saúde exigem LGPD e controle de acesso rigoroso, o que orienta a escolha acima de custo.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** média empresa
- **Macro:** [[negocio_por_setor|Negócio por setor]]

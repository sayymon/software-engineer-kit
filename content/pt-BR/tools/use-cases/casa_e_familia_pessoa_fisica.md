---
id: casa_e_familia_pessoa_fisica
tipo: caso-de-uso
nome: Casa e família (pessoa física)
aliases:
  - casa-e-familia-pessoa-fisica
descricao: Automatizar a casa, guardar fotos e documentos da família e proteger as contas de todos com ferramentas de uso doméstico.
funcionalidadesNecessarias: []
categorias:
  - "[[casa_inteligente|Casa inteligente]]"
  - "[[carro|Carro conectado]]"
  - "[[aplicativos_self_hosted|Aplicativos self-hosted]]"
  - "[[senhas_segredos|Gerenciador de senhas]]"
  - "[[deteccao_de_segredos|Detecção de segredos vazados]]"
  - "[[gerenciamento_de_segredos|Gerenciamento de segredos e chaves]]"
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: lock-in
porte:
  - pessoa-fisica
segmentos:
  - geral
nicho: casa conectada e arquivo da família
nivel: caso
eixo: cenario
macro: "[[vida_pessoal|Vida pessoal]]"
variacoes:
  - id: familia-casa-automatizada
    nome: Casa automatizada
    descricao: Luzes, sensores e rotinas sem depender de nuvem.
    funcionalidades:
      - "[[automacao_de_workflow|Automação de workflow]]"
      - "[[integracao_de_apis|Integração de APIs]]"
    parametros:
      - chave: Porte
        valor: Família ou pessoa física
        fonte: editorial
      - chave: Regulação aplicável
        valor: Nenhuma específica
        fonte: editorial
      - chave: Volume típico
        valor: Dezenas de dispositivos conectados
        fonte: editorial
  - id: familia-arquivo-fotos-senhas
    nome: Arquivo da família e senhas
    descricao: Fotos e documentos hospedados em casa e senhas compartilhadas com segurança.
    funcionalidades:
      - "[[busca_semantica|Busca semântica]]"
      - "[[geracao_de_embeddings|Geração de embeddings]]"
    excecao: ""
    parametros:
      - chave: Porte
        valor: Família ou pessoa física
        fonte: editorial
      - chave: Regulação aplicável
        valor: LGPD para dados pessoais da família
        fonte: não verificado
      - chave: Volume típico
        valor: Milhares de fotos e documentos
        fonte: editorial
tags:
  - caso-de-uso
  - ferramenta
---
# Casa e família (pessoa física)
## Descrição
Automatizar a casa, guardar fotos e documentos da família e proteger as contas de todos com ferramentas de uso doméstico.
## Quando aplicar
- Montar a casa inteligente
- Guardar fotos da família fora de serviços fechados
## Pilha por categoria
- [[casa_inteligente|Casa inteligente]] - automação dos ambientes
- [[carro|Carro conectado]] - integração do carro com o celular
- [[aplicativos_self_hosted|Aplicativos self-hosted]] - fotos e serviços próprios
- [[senhas_segredos|Gerenciador de senhas e segredos]] - contas compartilhadas da família
## Critérios de desempate
- **custo:** menor gasto total (assinatura, tokens, tempo)
- **privacidade-de-dados:** onde os dados são processados e se treinam o modelo
- **lock-in:** facilidade de trocar de fornecedor depois
- **Critério padrão deste caso:** lock-in. A casa dura anos, e trocar de ecossistema sem refazer tudo evita retrabalho futuro.
## Relacionamentos
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]
- **Porte:** pessoa física
- **Macro:** [[vida_pessoal|Vida pessoal]]

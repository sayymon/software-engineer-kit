# Implementation Plan

## Tasks

### Fase 1: fonte e decisões
- [ ] 1.1 Abrir a fonte primária do método (manual de práticas de contagem do IFPUG e a norma ISO/IEC 20926), registrar URL e data e listar o que segue "não verificado". _Requirement 1_
- [ ] 1.2 Dono responde E1 a E7. Registrar em `docs/registros/`. _Decisões para o dono_
- [ ] 1.3 Ler o PR #152 e confirmar `estrutura_do_time` e `por_contexto`. _Requirement 5_

### Fase 2: catálogo
- [ ] 2.1 Técnica `tec_analise_de_pontos_de_funcao` e nota abstrata em `content/pt-BR/`, com `npm run ids:lock`. _Requirement 1_
- [ ] 2.2 Artefato `contagem_de_pontos_de_funcao` e variável `faixa_de_pontos`. _Requirements 3, 4_

### Fase 3: fluxo
- [ ] 3.1 Ligar a técnica à subtarefa de refinamento da feature, com forma manual e forma com IA. _Requirement 2_
- [ ] 3.2 Pergunta de ligação com a estrutura do time. _Requirement 5_
- [ ] 3.3 Aviso de que a faixa não é prazo nem preço, e passos para converter com dado verificado. _Requirement 6_

### Fase 4: validação
- [ ] 4.1 Teste na área do guia e `npm run validate`. _Requirement 7_
- [ ] 4.2 `npm run guide:expected` e revisão do diff. _Requirement 7_
- [ ] 4.3 Registrar o MCP de contagem como candidato na spec `servidor-mcp`. _Fora do escopo_

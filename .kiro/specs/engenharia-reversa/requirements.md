# Requirements Document

Estado: concluída em 2026-11-30 (PR #18).

## Introduction

O kit não cobre engenharia reversa: não há categoria, conceito nem guia, e só `ctf_skills` cita o tema. Os agentes de código passaram a fazer essa análise (REA, Craft Anything), e já existe defesa contra eles (BLA) e remoção dessa defesa (LASIK). Esta spec entrega o ciclo: fundamentos, técnicas, ferramentas, casos de uso e um guia prático.

### Fontes primárias lidas em 2026-11-29 (README e metadados do GitHub)

| Nome | Repositório oficial | Papel | Licença | Ressalvas |
|---|---|---|---|---|
| REA | morluto/rea (npm `rea-agents`) | Análise por agentes via MCP e CLI: binários nativos, JavaScript e Electron, .NET, sites | MIT | Análise nativa usa Hopper, Ghidra, IDA ou Kuna, com licenças próprias |
| Craft Anything | storytold/craft-anything | Estuda o alvo e reconstrói um projeto novo; modos Clean room (padrão) e Deep | README: MIT OR Apache-2.0; API do GitHub: Apache-2.0 | Alfa inicial; Clean room não é sandbox do sistema |
| BLA | qybaihe/bla (npm `bla-agents`) | Endurece artefatos próprios contra agentes de análise | MIT | Ganhos de custo são estimativas internas do projeto; há forks com README copiado |
| LASIK | pktq/lasik (npm `lasik-agents`) | Remove estaticamente as proteções do BLA | MIT | Cobertura medida pelo próprio projeto; não é afiliado a BLA nem a REA |

Nenhuma das quatro foi instalada ou executada. Desempenho e cobertura declarados ficam como "não verificado".

### Fora de escopo

- Demanda nova em `content/guide/demandas/` e técnicas novas em `catalogos/tecnicas.yaml`.
- Passo a passo para contornar licença, DRM, anti-cheat ou proteção de software de terceiros.
- Notas de skill (`ai/skills/`).

## Requirements

### Requirement 1: Fundamentos e técnicas

1. THE kit SHALL ter notas `tipo: abordagem` para: `engenharia_reversa` (fundamentos e processo), `analise_estatica`, `analise_dinamica`, `descompilacao`, `reconstrucao_clean_room`, `ofuscacao_e_desofuscacao`.
2. THE nota `engenharia_reversa` SHALL cobrir os limites legais e de autorização (propriedade ou permissão, interoperabilidade, licença, DMCA §1201), com fonte oficial.
3. THE cada nota SHALL ter fontes com data; o que não tiver fonte fica "não verificado".

### Requirement 2: Ferramentas

1. THE categoria `engenharia_reversa_ferramentas` SHALL existir no grupo "Desenvolvimento e entrega" com as três faixas ou `excecao` registrada.
2. THE ferramentas `rea`, `craft_anything`, `bla`, `lasik`, `ghidra`, `jadx` e `frida` SHALL ter nota (sem row no backlog, que é só para ferramentas sem nota), com url oficial, preço, licença e `dataVerificacao`.
3. THE notas de BLA e LASIK SHALL se referenciar e declarar os usos autorizados.
4. THE notas SHALL citar o repositório e o pacote oficiais, porque há forks de nome igual.

### Requirement 3: Casos de uso

1. THE kit SHALL ter casos de uso para: entender sistema legado sem código-fonte; interoperabilidade e integração; análise de malware e de dependências suspeitas; auditoria de segurança autorizada e CTF; reconstrução clean room; proteção do próprio artefato.

### Requirement 4: Guia prático

1. THE guia `fazer_engenharia_reversa` SHALL seguir o formato dos guias existentes (raias, passos com `verificacao`, armadilhas, validação, fontes revisadas).
2. THE primeiro passo SHALL registrar autorização e escopo; sem eles o fluxo termina.
3. THE guia SHALL cobrir: triagem do alvo, análise em ambiente isolado, análise estática, análise dinâmica, registro de evidências e confirmação das hipóteses.

### Requirement 5: Qualidade

1. THE `npm run validate`, `npm test` e `npm run build` SHALL passar, com os ids novos no `ids.lock.json`.
2. THE conteúdo SHALL nascer em pt-BR, com overlay `en` conforme a convenção vigente.

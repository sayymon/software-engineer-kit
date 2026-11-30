---
id: engenharia_reversa_de_software
tipo: caso-de-uso
nome: Engenharia reversa de software
aliases: []
descricao: Entender, interoperar, auditar ou reconstruir software sem partir do código-fonte, dentro de um escopo autorizado.
funcionalidadesNecessarias: &id001
  - '[[edicao_de_codebase|Edição de codebase]]'
  - '[[raciocinio|Raciocínio]]'
categorias:
  - '[[engenharia_reversa_ferramentas|Engenharia reversa]]'
ferramentasRecomendadas:
  - '[[ghidra|Ghidra]]'
  - '[[rea|REA]]'
  - '[[frida|Frida]]'
modelosRecomendados: []
criteriosDesempate:
  - custo
  - privacidade-de-dados
  - lock-in
criterioPadrao: privacidade-de-dados
porte:
  - pessoa-fisica
  - pequena
  - media
  - grande
segmentos:
  - seguranca
  - desenvolvimento-software
nicho: ''
nivel: caso
eixo: tarefa
macro: '[[infraestrutura_devops_e_seguranca|Infraestrutura, DevOps e segurança]]'
faixasPadrao:
  maisBarata:
    - '[[ghidra|Ghidra]]'
    - '[[jadx|jadx]]'
    - '[[frida|Frida]]'
  custoBeneficio:
    - '[[rea|REA]]'
    - '[[craft_anything|Craft Anything]]'
  qualidadeMaxima: []
variacoes:
  - id: er-legado-sem-fonte
    nome: Sistema legado sem código-fonte
    descricao: Recuperar regras e contratos de um sistema que o time opera.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[ghidra|Ghidra]]'
      - '[[jadx|jadx]]'
      - '[[rea|REA]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
  - id: er-interoperabilidade
    nome: Interoperabilidade e integração
    descricao: Descobrir formatos e protocolos necessários para integrar.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[rea|REA]]'
      - '[[ghidra|Ghidra]]'
      - '[[frida|Frida]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
  - id: er-malware
    nome: Malware e dependências suspeitas
    descricao: Entender o que um artefato desconhecido faz, em ambiente isolado.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[ghidra|Ghidra]]'
      - '[[jadx|jadx]]'
      - '[[frida|Frida]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
  - id: er-auditoria-ctf
    nome: Auditoria autorizada e CTF
    descricao: Procurar falhas dentro de um escopo acordado ou estudar em desafios.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[ghidra|Ghidra]]'
      - '[[frida|Frida]]'
      - '[[rea|REA]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
  - id: er-clean-room
    nome: Reconstrução clean room
    descricao: Reimplementar comportamento observável em projeto novo.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[craft_anything|Craft Anything]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
  - id: er-protecao-propria
    nome: Proteção do próprio artefato
    descricao: Medir e elevar o custo de análise do próprio release.
    funcionalidades: *id001
    herdaFerramentas: false
    maisBarata:
      - '[[bla|BLA]]'
      - '[[lasik|LASIK]]'
      - '[[rea|REA]]'
    custoBeneficio: []
    qualidadeMaxima: []
    justificativaFerramentas: As ferramentas seguem o objetivo desta variação.
    excecao: Faixas pagas sem ferramenta verificada.
    verificadoEm: '2026-11-29'
tags:
  - caso-de-uso
  - ferramenta
---
# Engenharia reversa de software
## 📝 Descrição
Entender, interoperar, auditar ou reconstruir software sem partir do código-fonte, dentro de um escopo autorizado.
## 🧬 Variações
- **Sistema legado sem código-fonte** (`er-legado-sem-fonte`): Recuperar regras e contratos de um sistema que o time opera. Ferramentas: [[ghidra|Ghidra]], [[jadx|jadx]], [[rea|REA]].
- **Interoperabilidade e integração** (`er-interoperabilidade`): Descobrir formatos e protocolos necessários para integrar. Ferramentas: [[rea|REA]], [[ghidra|Ghidra]], [[frida|Frida]].
- **Malware e dependências suspeitas** (`er-malware`): Entender o que um artefato desconhecido faz, em ambiente isolado. Ferramentas: [[ghidra|Ghidra]], [[jadx|jadx]], [[frida|Frida]].
- **Auditoria autorizada e CTF** (`er-auditoria-ctf`): Procurar falhas dentro de um escopo acordado ou estudar em desafios. Ferramentas: [[ghidra|Ghidra]], [[frida|Frida]], [[rea|REA]].
- **Reconstrução clean room** (`er-clean-room`): Reimplementar comportamento observável em projeto novo. Ferramentas: [[craft_anything|Craft Anything]].
- **Proteção do próprio artefato** (`er-protecao-propria`): Medir e elevar o custo de análise do próprio release. Ferramentas: [[bla|BLA]], [[lasik|LASIK]], [[rea|REA]].
## 🔗 Relacionamentos
- **Fundamentos:** [[engenharia_reversa|Engenharia reversa]]
- **Guia prático:** [[fazer_engenharia_reversa|Como fazer engenharia reversa]]
- **Mapa:** [[hub_tools|Mapa de Ferramentas de Engenharia]]

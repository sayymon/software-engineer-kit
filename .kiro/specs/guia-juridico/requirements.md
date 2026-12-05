# Requirements: guia jurídico para quem constrói software

## Objetivo

Dar a quem constrói software uma trilha das questões jurídicas que importam em qualquer projeto, no momento certo do fluxo: quais perguntas fazer, com que fonte, e quem chamar. O kit não dá parecer jurídico e não afirma "a lei exige" sem artigo, URL e data. Origem: pedido do dono na PI Planning simulada de 2026-12-05 (D51).

Estado: rascunho

## Decisões do dono (2026-12-05, D51)

- **Como tratar a pesquisa: A.** Spec própria, com uma rodada de pesquisa em fonte primária para as lacunas. A pesquisa de privacidade (`docs/registros/reviews/privacidade-encarregado-e-jurisdicoes.md`) é a primeira peça. O levantamento novo vai para `docs/registros/reviews/guia-juridico-fontes.md`.
- **Alcance da primeira versão: A.** Brasil, União Europeia e Reino Unido, cada jurisdição verificada. O resto fica "não verificado" até haver fonte.
- **Papéis de perícia: A.** Entram nesta spec depois da leitura do Código de Processo Civil. Sem agente, como o gerente de engenharia.
- **Inteligência artificial:** o dono pediu incluir o marco legal da IA nas leis que importam. Entra como tema do guia, com a situação do projeto de lei brasileiro e o regulamento europeu a verificar na pesquisa.

## Diagnóstico

- Há uma pesquisa de privacidade com fatos verificados e lacunas declaradas. Nada dela entrou no guia (decisão D11).
- O kit já tem o tema de licenças (`content/pt-BR/fundamentals/licenses`), a raia de privacidade (`com_privacidade`, D26) e o papel de apoio de privacidade condicionado ao porte (D32).
- Não há trilha jurídica, nem papéis de perícia, nem tema de IA no guia.

## Requisitos

### 1. Trilha por momento da demanda
- THE guia SHALL organizar as perguntas por momento: refinamento, construção, operação, contrato e licença, disputa e perícia.
- THE cada pergunta SHALL citar o artigo que a sustenta, com URL e data de acesso, ou SHALL estar marcada "não verificado".
- THE guia SHALL NOT afirmar obrigação legal sem fonte primária.

### 2. Temas da primeira versão
- Privacidade (LGPD, GDPR, UK GDPR), incidente e retenção.
- Inteligência artificial: marco legal brasileiro (situação a verificar) e AI Act europeu.
- Marco Civil da Internet (guarda de registros e responsabilidade de provedores).
- Software e propriedade intelectual (programa de computador, direitos autorais, licenciamento, titularidade em contrato de trabalho ou prestação).
- Consumidor, quando o software é serviço digital.
- Prova digital, perícia e assistente técnico (Código de Processo Civil).

### 3. Jurisdição como variável
- THE variável `jurisdicao` (D14) SHALL apontar para a nota da jurisdição com fonte e data.
- THE conteúdo SHALL ser agnóstico de ferramenta e de empresa, na nota abstrata, e a nota concreta SHALL apontar para a abstrata.

### 4. Papéis de perícia
- THE perito judicial de TI e o assistente técnico SHALL entrar como papéis de apoio, humanos, sem agente, depois de as atribuições serem confirmadas no texto do Código de Processo Civil.
- THE papel SHALL aparecer só nas demandas em que há disputa, evidência ou perícia, e SHALL NOT entrar no seletor padrão.

### 5. Aviso e validação
- THE cada página do guia SHALL trazer o aviso "não é parecer jurídico".
- THE nada SHALL ser publicado antes da revisão por profissional habilitado, pendência já registrada para a pesquisa de privacidade.

### 6. Skill futura
- THE guia SHALL poder virar skill que faça as perguntas do momento da demanda e registre as respostas, conforme a visão de guias práticos como skills.

## Fora do escopo
- Parecer, contrato-modelo ou orientação para um caso concreto.
- Jurisdições além de Brasil, União Europeia e Reino Unido na primeira versão.
- Agente que atue como advogado ou perito.

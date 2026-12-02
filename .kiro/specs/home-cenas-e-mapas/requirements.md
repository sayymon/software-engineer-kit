# Requirements: cenas da home e mapas do kit

Estado: concluída em 2026-11-29 (PR #17).

## Objetivo

Deixar as três cenas da home (fluxos, catálogo, jornadas) com o mesmo comportamento da Área Fluxos: passar o ponteiro num chip muda a animação, clicar leva direto à página. E trocar "Camadas do kit" por uma seção de mapas do kit.

## Requisitos

### 1. Apresentação
- THE lede SHALL ser: "Kit com um catálogo curado para consultar e decidir, durante as demandas, quais ferramentas e fundamentos podem ser utilizados, e para apoiar as jornadas de aprendizado e a aplicação de engenharia de software e IA." (en equivalente).

### 2. Cena de fluxos
- THE rótulo acima do título SHALL ser "Software & AI" (hoje repete "Fluxos por demanda").
- THE frase "Escolha uma demanda para ver o caminho dela." e o botão "Abrir os fluxos" SHALL sair.
- WHEN o ponteiro ou o foco está num chip THE partículas SHALL formar o ícone da demanda e a legenda SHALL mostrar nome e descrição. WHEN clica THE página do fluxo SHALL abrir.

### 3. Cena do catálogo
- THE nuvem de pontos do catálogo SHALL sair. A cena SHALL funcionar como a de fluxos: ícone do grupo em foco (Fluxos, Artefatos e variáveis, Catálogo, Fundamentos, Aprendizado), clique leva à lista do grupo.
- THE botão "Ver em lista" SHALL sair (o chip já leva à lista). THE botão "Ver em 3D" SHALL ficar, e WHEN o ponteiro ou o foco está nele THE legenda SHALL explicar que abre uma perspectiva em 3D do Kit.

### 4. Cena de jornadas
- THE rótulo acima do título SHALL ser "Carreira e Aprendizado" (hoje repete "Jornadas e competências").
- THE animação SHALL começar só com o cérebro e mudar para o ícone do chip em foco (Jornadas, Competências, Certificações). O clique leva à página.
- THE botões "Ver em lista" e "Ver em 3D" SHALL sair.

### 5. Mapas do kit
- THE seção "Camadas do kit" SHALL dar lugar a "Mapas do kit", no mesmo padrão das cenas: chips por mapa, ícone em foco, clique leva ao mapa.
- Os mapas da seção dependem da escolha do mantenedor (ver design).

### 6. Comum
- WHEN movimento reduzido ou sem WebGL THE cenas SHALL mostrar texto e chips como links, sem animação.
- THE testes da área `home` SHALL cobrir cada requisito, e a suíte SHALL passar.

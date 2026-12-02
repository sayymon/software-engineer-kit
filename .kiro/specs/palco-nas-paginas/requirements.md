# Requirements: palco escuro nas listagens, mapas, jornadas e 404

Estado: concluída em 2026-11-29 (PR #17).

## Objetivo

Levar o padrão visual do Catálogo (palco escuro, circuito ao fundo, cartões) às páginas que ainda usam o visual antigo: as listagens de categoria, o índice de mapas, a Área Jornadas e a página de erro. Rotas existentes não mudam.

## Requisitos

### 1. Listagens de categoria no palco
Exemplo: `/pt-BR/ai/skills/`, `/pt-BR/tools/categories/`, `/pt-BR/ai/models/`.
- WHEN uma listagem de seção ou de camada é aberta THE página SHALL usar o palco escuro do Catálogo, com os mesmos tokens de cor, cartões e o circuito ao fundo.
- THE listagem SHALL ordenar os itens por nome, sem os títulos por letra inicial (A, B, C...).
- THE cartão SHALL mostrar nome, tipo e descrição curta, com o mesmo componente visual dos cartões do Catálogo.
- THE listagem SHALL oferecer uma busca local que filtra os cartões por nome e descrição sem recarregar a página. Sem JavaScript, a lista completa continua visível.
- WHEN a seção corresponde a um tipo do Catálogo THE página SHALL ter o link "Abrir no Catálogo" com o filtro desse tipo (`catalog/#tipo=<tipo>`).
- THE contagem de itens SHALL continuar visível.

### 2. Índice de mapas
- THE site SHALL publicar `/<locale>/hubs/`, hoje em 404.
- THE página SHALL listar todos os mapas (`tipo: hub`) em cartões no palco escuro, agrupados pela camada do mapa e na ordem de `ordem`.
- THE página SHALL entrar na Área Catálogo (menu marcado como Catálogo).

### 3. Página de erro 404
- WHEN uma rota não existe THE site SHALL exibir uma página no palco escuro com o título "Software Engineer" em partículas, a mesma animação da home, e um link para o índice (`/<locale>/`).
- THE página SHALL escolher o idioma pelo início do endereço (`/en/` exibe em inglês; o resto em pt-BR).
- WHEN movimento reduzido está ativo ou não há WebGL THE página SHALL mostrar o título estático com o mesmo link.
- THE build SHALL gerar `404.html` na raiz do `dist`, que o GitHub Pages serve para qualquer rota inexistente.

### 4. Área Jornadas no padrão do Catálogo
Página: `/pt-BR/journeys/`.
- THE Área Jornadas SHALL usar o palco escuro, a busca em destaque e os cartões do Catálogo.
- THE filtros atuais da ilha de jornadas (tipo, área, nível) SHALL continuar funcionando, com o visual dos filtros do Catálogo.
- THE conteúdo e os links das jornadas, competências e certificações SHALL continuar os mesmos.

### 6. Área Fluxos com a cena da home
Página: `/pt-BR/flows/`.
- THE Área Fluxos SHALL abrir com a cena de fluxos da home: circuito, partículas e os chips das demandas, sob o menu superior do Catálogo (título vivo e Áreas que orbitam, sem o satélite da própria Área).
- WHEN o ponteiro ou o foco do teclado está num chip THE partículas SHALL formar o ícone dessa demanda, na cor dela, e a legenda SHALL mostrar nome e descrição. O clique abre o fluxo.
- THE termos que flutuam SHALL ser sorteados entre os itens de "Estrutura das demandas" (decisões, raias, tarefas) e de "Papéis e ritos", cada um um link para a sua página, renovados enquanto a página fica aberta. Eles SHALL se espalhar pela tela abaixo do menu, fora do texto, e receber o clique. Em telas estreitas, sem espaço livre, ficam desligados.
- THE cena SHALL não ter frase de instrução sobre os chips.
- THE grupos atuais (Demandas, Estrutura das demandas, Papéis e ritos) SHALL continuar abaixo da cena, com os cartões do palco.
- WHEN movimento reduzido está ativo ou não há WebGL THE página SHALL mostrar a cena sem animação, com os chips como links.

### 5. Comum
- WHEN movimento reduzido está ativo THE circuito e os termos que flutuam SHALL ficar desligados, como já acontece na nota completa.
- THE páginas SHALL manter contraste AA, foco visível e layout sem rolagem horizontal em 360 px.
- THE `validate`, `test`, `build`, `smoke` e os testes de navegador SHALL passar, com testes novos para cada requisito.

# Requirements: experiência de decisão no Catálogo

Estado: concluída em 2026-11-28 (PR #12, v2.0.0).

## Objetivo

Transformar a Área Catálogo numa superfície escura de descoberta e decisão, alinhada ao palco do index, mantendo a API estática, o motor de facetas e as páginas canônicas existentes.

## Requisitos

### 1. Busca e filtros combináveis
- A busca permanece visível como entrada principal.
- Um controle **Filtros** abre um multiselect de dimensões derivadas de `facets.json`; cada dimensão selecionada oferece multiseleção de valores.
- Dimensões e valores mantêm os rótulos/contagens publicados; seleção de valores usa E entre dimensões e OU dentro da dimensão, preservando o hash e o histórico existentes.
- O controle permite ativar dimensões úteis já disponíveis, incluindo grupo, categoria, plataforma, linguagem, porte, segmento, contratação, preço, empresa e essencial, sem nomes de campos fixos no cliente.
- O preço usa faixas determinísticas derivadas apenas do preço declarado (`gratuito`, até US$ 10, US$ 10–50, acima de US$ 50, não verificado); não estima custos ausentes.

### 2. Navegação por categorias
- A lateral agrupa categorias por grupo e permite expandir/recolher grupos.
- A lateral inteira pode ser recolhida e reaberta por teclado; no celular abre como painel recolhível.
- Selecionar categoria filtra resultados e abre sua visão canônica sem duplicar conteúdo editorial.

### 3. Perspectivas de recomendação
- Uma categoria selecionada apresenta sempre as três faixas: **Mais barata**, **Melhor custo-benefício** e **Qualidade máxima**.
- Cada faixa usa exclusivamente `maisBarata`, `custoBeneficio` e `qualidadeMaxima` da categoria; referências não resolvidas não viram recomendações inventadas.
- Cada recomendação mostra nome, empresa quando disponível, preço/contratação/tags declarados e marca **Essencial** quando estiver em `essenciais`.
- Faixa sem opção válida continua visível com estado vazio explícito.

### 4. Atalhos contextuais
- Cards oferecem links canônicos disponíveis para empresa, guias práticos, stacks e padrões relacionados; plataformas disponíveis funcionam como atalho para filtrar.
- Links ausentes são omitidos; URLs externas são identificadas como externas e abertas com segurança.

### 5. Design e acessibilidade
- O catálogo usa paleta escura coerente com o palco do index, sem depender da preferência de esquema de cores do sistema.
- Controles têm foco visível, nomes acessíveis, estado selecionado anunciado e funcionamento por teclado.
- Em telas estreitas, busca/filtros quebram em linhas, sidebar colapsa e as três faixas viram uma coluna; movimento respeita `prefers-reduced-motion`.

## Fora de escopo
- Criar ratings, pontuações ou ordenação subjetiva novas.
- Alterar os dados-fonte do guia para preencher recomendações ausentes.
- Introduzir backend, conta ou estado fora do fragmento da URL.

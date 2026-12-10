# Requirements: atalhos do Catálogo

Estado: concluída em 2026-12-10 (aberta em 2026-12-08, aprovada pelo dono); as seis tarefas entraram na #219.

## Objetivo

Quem está lendo uma nota chega ao Catálogo já filtrado pelo assunto da página, sem procurar o filtro de novo. É um atalho: a página não passa a filtrar nada nela mesma.

## Requisitos

### 1. Atalho de categorias
- WHERE a página tem contexto de catálogo, THE site SHALL mostrar um botão "Categorias" à esquerda, no mesmo lugar e desenho do Catálogo.
- THE painel SHALL ter busca, a seção "Nesta página" (quando a nota aponta para categorias) e todas as categorias agrupadas.
- WHEN a pessoa escolhe uma categoria, THE site SHALL abrir o Catálogo filtrado por ela.

### 2. Atalho de filtros
- THE botão "Filtros", à direita, SHALL oferecer só os recortes que fazem sentido na página, cada um com a contagem, e o link do Catálogo completo.
- THE recorte sem nenhum item SHALL NOT aparecer.

### 3. Celular
- WHILE a tela é estreita, THE site SHALL juntar os dois num único botão "Explorar" (ícone de bússola e o nome), que abre uma folha de baixo para cima com as abas Categorias e Filtros.
- THE botão SHALL NOT usar os três riscos horizontais, que a pessoa lê como o menu do site.
- THE botão SHALL NOT cobrir o botão de som nem o conteúdo no fim da página.

### 4. Onde aparece
| Página | "Nesta página" | Recortes de Filtros |
|---|---|---|
| Ferramenta | categorias dela | mesmo caso de uso; mesma empresa |
| Categoria e caso de uso | a própria | ferramentas dela; só código aberto |
| Empresa | categorias das ferramentas dela | ferramentas da empresa |
| Técnica | categorias das ferramentas que a declaram | ferramentas que a declaram |
| Padrão | categorias das ferramentas que o declaram | nenhum (o Catálogo não filtra por padrão) |
| Tarefa de fluxo | categorias do Catálogo correspondentes às que a tarefa pede | ferramentas dessas categorias |
| Listagens do catálogo e stacks | nenhuma | o tipo da listagem |

- Sem contexto na tabela (jornadas, certificações, ritos, mapas, home, busca, diagrama do fluxo), THE atalhos SHALL NOT aparecer.
- Recorte que o Catálogo ainda não consegue filtrar pelo endereço sai da tabela ou ganha tarefa própria; não se promete link que não filtra.

### 5. Peso e acessibilidade
- THE atalhos SHALL NOT carregar o `catalog.json` (cerca de 2,8 MB em pt-BR). Links e contagens são calculados no build; a lista de categorias é um arquivo pequeno, carregado só ao abrir o painel.
- THE painéis SHALL funcionar por teclado, fechar com Esc, devolver o foco ao botão e respeitar "reduzir movimento".
- WITHOUT JavaScript, THE página SHALL ter ao menos o link para o Catálogo.

## Fora de escopo
- Levar o componente de filtro completo para as outras páginas.
- Filtrar o conteúdo da própria página.

## Decisões do dono (2026-12-08)
1. No celular, "Explorar" com ícone de bússola.
2. Entrega em dois PRs: primeiro Categorias, depois Filtros e a folha do celular.

# ADR 0003: Pipeline de Markdown próprio

- Status: aceita
- Data da decisão: na fundação, antes de 2026-11-24 (o primeiro commit público já tem `lib/content` e o registro em `docs/arquitetura/visao-geral.md`). Registrada em 2026-12-02.
- Escrito por: dono do projeto, com o agente

## Contexto

As notas do kit nasceram num repositório de notas pessoal, no Obsidian, escritas em Markdown com wikilinks. O kit tornou essas notas independentes desse repositório: o link passou a apontar para um id estável (`[[id]]`, travado no `content/ids.lock.json`), não para o nome de um arquivo. A forma `[[Título]]` ficou só como entrada de migração (`lib/schema/common.ts`). Hoje são 1.714 notas em Markdown e as entidades que nascem do YAML do guia, no mesmo espaço de ids, ligadas por 21.294 wikilinks.

O mesmo conteúdo é lido pelo site e fora dele: pelo `validate`, pela CLI do guia, pelos relatórios e pelos testes. O conteúdo nasce em pt-BR, e cada idioma pode ter uma tradução por cima (overlay) que só substitui os campos traduzíveis.

A decisão foi tomada pelo dono na fundação, quando o agente perguntou, com o argumento de ter versatilidade e controle sobre o processamento. Na prática, esse controle é: resolver wikilinks contra um índice que inclui entidades vindas do YAML, gerar ids nos títulos, transformar blocos `mermaid`, juntar overlays e rodar fora do Astro.

## Decisão

O conteúdo é lido, juntado aos overlays e transformado em HTML por um pipeline próprio em `lib/content`, com `unified` (remark e rehype) e plugins do kit para wikilinks, ids de títulos e diagramas Mermaid. O mesmo código e o mesmo índice (`SiteIndex`) servem ao site (páginas, API estática e Ecossistema 3D) e às ferramentas (`validate`, CLI do guia, relatórios e testes). As content collections do Astro não são usadas. Um wikilink `[[id]]` que não resolve para uma nota, uma entidade do guia ou uma âncora falha o build.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Content collections do Astro (modelo da época: pasta + schema, lidas com `getCollection`) | Descartada. Não expressava o overlay pt-BR + idioma nem a resolução de wikilinks contra um índice global que inclui entidades vindas do YAML. E só existe dentro do build do Astro. |
| B. Content Layer com loader customizado (Astro 5 em diante) | Não existia na decisão. Hoje cobriria a carga e parte da resolução, mas continua presa ao build do Astro, e o `validate`, a CLI e os testes precisam ler o mesmo conteúdo sem ele. |
| C. Pipeline próprio com `unified` em `lib/content` | Escolhida. Um código só lê, junta overlays, resolve wikilinks e renderiza, para o site e para as ferramentas. |

## Consequências

- Uma fonte e um índice para tudo: uma relação declarada numa nota aparece na página, na API (`graph.json`) e como aresta no Ecossistema 3D (`ecossistemaJson` monta o payload a partir do `SiteIndex`).
- Link quebrado não chega ao ar: o build falha e lista os 20 primeiros (`BrokenLinkError`).
- O overlay de idioma está pronto (campos traduzíveis, `source_hash` para detectar tradução desatualizada), mas `content/en` tem 0 notas: hoje o inglês só traduz a interface (ADR 0009). O `source_hash` é o gancho de uma futura etapa de tradução automática que traduza só o que mudou, a desenhar na spec de internacionalização.
- Custo aceito: o kit mantém o próprio pipeline (5 pacotes do ecossistema `unified`, o `gray-matter` para o front matter e os plugins próprios) e não ganha de graça o que o Astro oferece nas coleções: tipos gerados, recarga de conteúdo no `astro dev` e imagens otimizadas no Markdown.
- Condição de revisão: se um dia o Astro permitir ler o mesmo conteúdo fora do build, a opção B pode ser reavaliada por um ADR novo. O motivo que segue valendo é o uso pelas ferramentas.

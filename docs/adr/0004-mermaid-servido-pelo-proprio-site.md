# ADR 0004: Mermaid servido pelo próprio site e carregado só onde há diagrama

- Status: aceita
- Data da decisão: na fundação, antes de 2026-11-24 (arquivo único vendorizado), estendida em 2026-11-28 (build ESM dividida para os fluxos, #10). Registrada em 2026-12-02.
- Escrito por: dono do projeto, com o agente

## Contexto

As notas de padrões, os guias e os fluxos de demanda têm diagramas escritos em Mermaid. O desenho acontece no navegador, a partir do texto do diagrama, que também fica visível sem JavaScript. O Mermaid é a maior biblioteca que o site carrega, e a maioria das páginas não tem diagrama.

Na fundação, o dono descartou a CDN por latência: um script de outra origem obriga o navegador a abrir uma conexão nova. Desde 2020 os navegadores separam o cache por site, então baixar da CDN não aproveita o cache de outros sites, e o GitHub Pages já serve o kit por CDN.

Em 2026-11-28, a spec `experiencia-fluxos-catalogo` mediu o custo do arquivo único (979 kB gzip, com 0,94 a 1,01 s de carga e inicialização com CPU 4x mais lenta) e trouxe a build ESM dividida para os fluxos (cerca de 221 kB gzip medidos, sob demanda).

## Decisão

O Mermaid é servido pelo próprio site, sem CDN, com a versão travada: 12.4.0 no `package.json`, e o sha256 do arquivo vendorizado conferido por teste e registrado em `THIRD-PARTY-NOTICES.md`. Ele só é carregado em página que tem diagrama. Os fluxos de demanda usam a build ESM dividida, copiada do pacote npm no build e carregada sob demanda. As demais páginas usam o arquivo único vendorizado, que também é a reserva dos fluxos. O texto de cada diagrama fica no HTML, visível sem JavaScript.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. CDN de terceiros | Descartada: conexão a outra origem, sem ganho de cache entre sites. |
| B. Arquivo único vendorizado (`mermaid.min.js` commitado) | Escolhida na fundação. Hoje serve as 48 páginas de diagrama estático e é a reserva dos fluxos. |
| C. Build ESM dividida, copiada do pacote npm no build | Escolhida para os fluxos em 2026-11-28: carrega só o fluxograma, sob demanda. Exige servidor HTTP, porque `import()` não funciona por `file://`, o que a spec aceitou (`file://` não é requisito). |
| D. Renderizador próprio (layout dagre e SVG do kit) | Adiada: tiraria o Mermaid da página, mas é um esforço grande e arrisca diferença visual contra os diagramas de referência. Virou direção futura (ver Consequências). |

## Consequências

- Nenhuma conexão a terceiros para desenhar diagramas: sem origem externa no ar, sem terceiro vendo quem visita, e a versão só muda por um PR que atualiza o pacote, o arquivo e o hash juntos.
- Página sem diagrama não paga nada pelo Mermaid. Página de fluxo baixa a entrada de 11,7 kB gzip e os pedaços sob demanda (medido no build de 2026-12-02).
- Custo: as 48 páginas com diagrama estático baixam o arquivo único de 1,66 MB gzip, que cresceu 70% na subida para o Mermaid 12, e há duas cópias da mesma versão para manter (DT-22).
- Custo: a build ESM exige servidor HTTP, porque `import()` não funciona por `file://`. Abrir o site por arquivo não é requisito.
- Direção futura, decidida pelo dono em 2026-12-02: um renderizador próprio (layout dagre e SVG do kit) no lugar do Mermaid, com todos os diagramas clicáveis, não só os dos fluxos. Ele nasce na spec `renderizador-de-diagramas` e, quando entrar, um ADR novo substitui este.

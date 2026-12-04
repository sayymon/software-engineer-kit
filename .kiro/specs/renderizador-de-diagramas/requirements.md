# Renderizador de diagramas próprio, com todos os diagramas clicáveis

Estado: rascunho em 2026-12-02, decidido pelo dono como direção no ADR 0004. Nenhum código foi escrito.

## Contexto

O kit desenha os diagramas com o Mermaid, servido pelo próprio site ([ADR 0004](../../../docs/arquitetura/adr/0004-mermaid-servido-pelo-proprio-site.md)). Os 12 fluxos de demanda carregam a build ESM dividida (entrada de 11,7 kB gzip e os pedaços sob demanda) e têm clique com modal. As 48 páginas com diagrama estático (11 de padrões, guias e outras) carregam o arquivo único de 1,66 MB gzip e não são clicáveis (DT-24).

A spec `experiencia-fluxos-catalogo` já avaliou um renderizador próprio (opção O6: layout dagre, possivelmente num Worker, e SVG gerado pelo kit) com custo esperado de dezenas de kB gzip, e o adiou para uma spec posterior pelo esforço e pelo risco visual contra os diagramas de referência (`tests/mermaid-parity`).

## Escopo

1. Medir um protótipo: layout dagre sobre o Modelo_de_Grafo (`lib/flow-graph`), SVG do kit, peso em gzip e tempo de desenho contra o Mermaid nas mesmas páginas.
2. Definir o que "clicável" significa fora dos fluxos: o que abre ao clicar num nó de um diagrama de padrão ou de guia (nota ligada, âncora, modal com o resumo).
3. Decidir a convivência: troca de uma vez ou por tipo de página, e se o Mermaid sai do repositório no fim.
4. Manter o texto de cada diagrama no HTML para quem está sem JavaScript, e a acessibilidade (navegação por teclado, foco e texto alternativo).

## Critérios de aceite

- Todo diagrama do site é desenhado pelo renderizador do kit, e todo nó com destino é clicável e alcançável por teclado.
- Nenhuma página carrega o Mermaid, e as cópias dele saem do repositório (fecha a DT-24).
- O peso e o tempo de desenho medidos são menores que os do Mermaid nas mesmas páginas.
- A diferença visual contra os diagramas de referência foi revista e aceita pelo dono.
- Um ADR novo substitui o ADR 0004.
- `npm run validate`, `npm test`, `npm run test:browser` e `npm run smoke` passam.

## Origem

ADR 0004 (direção futura decidida pelo dono em 2026-12-02) e opção O6 do design de `experiencia-fluxos-catalogo`.

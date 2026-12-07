# Spike: marcar o papel nos nós do diagrama (2026-12-07)

Tarefa 3 da spec `experiencia-por-papel`. Medido no build local, demanda `bug`, visão geral (16 nós), Chromium, 1440 px.

- Funciona: acrescentar um `<g>` com círculo e letra dentro do próprio grupo SVG do nó. O selo acompanha zoom e arrasto sem camada HTML nem `::after` (que não existe em SVG).
- Esmaecer com `filter: grayscale(1)` e contorno tracejado deixa os dois grupos distinguíveis sem depender só de cor.
- Custo de aplicar: cerca de 9 ms nos 16 nós. Imagem: `selo-no-no.png`.

Não medido ainda: contraste do nó esmaecido (4,5:1 no texto e 3:1 na borda), o tema claro e o custo na visão `completo` com subtarefas. A imagem usa letras de exemplo alternadas, não o RACI real.

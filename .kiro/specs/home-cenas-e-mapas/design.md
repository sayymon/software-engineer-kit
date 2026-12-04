# Design: cenas da home e mapas do kit

## Cenas (itens 1 a 4)

As três cenas usam o mesmo mecanismo da cena de fluxos: um ícone em partículas no lado direito, num dos 4 layouts do sistema de partículas (0 título, 1 fluxos, 2 catálogo, 3 jornadas). `aplicarLayoutsSuave(indice)` já faz a transição de um ícone para outro.

- **Foco, não clique.** `pointerenter` e `focus` num chip trocam o ícone da cena e mostram a legenda (`.flow-legenda`, uma por cena). O clique segue o link. Some o `aria-pressed`, o `preventDefault` e os botões de ação que dependiam da escolha.
- **Ícone inicial.** Fluxos: o ícone neutro de hoje. Catálogo: camadas empilhadas. Jornadas: um cérebro. Cores: a do grupo no Ecossistema 3D quando existe, senão o azul do kit.
- **Fora:** `layoutCatalogo` e `layoutJornadas` deixam de ser usados pela home, assim como o carregamento de `api/catalog.json` e `api/home/jornadas.json` na rolagem. As funções e o endpoint ficam (têm testes e podem servir ao 3D); a limpeza vai para `docs/registros/dividas-tecnicas.md`.
- **Textos novos (pt-BR e en):** `home.flows.eyebrow` ("Software & AI"), `home.journeys.eyebrow` ("Carreira e Aprendizado"), legendas `home.catalog.cap.<grupo>`, `home.catalog.cap.3d` e `home.journeys.cap.<tipo>`.
- **3D no catálogo:** o botão "Ver em 3D" vira um chip com legenda própria; o foco nele mostra o ícone de globo.

## Mapas do kit (item 5)

Escolha do mantenedor em 2026-11-29: modelos de IA; técnicas e padrões; skills e casos de uso de IA; ferramentas, stacks e certificações.

| Mapa | Destino |
|---|---|
| Modelos de IA | `ai/models/` (por família) |
| Técnicas de engenharia | `fundamentals/techniques/` |
| Padrões de engenharia | `hubs/hub_patterns/` |
| Skills de agentes | `ai/skills/` |
| Casos de uso de IA | `ai/use-cases/` |
| Ferramentas de IA | `hubs/hub_ai_tools/` |
| Ferramentas de engenharia | `hubs/hub_tools/` |
| Stacks | `hubs/hub_stacks/` |
| Certificações | `hubs/hub_certifications/` |
| Algoritmos e estruturas de dados | `hubs/hub_fundamentals/` |

A seção fica no fim da página, onde as partículas mostram o layout 3. O foco num chip de mapa troca o layout 3 pelo ícone do mapa; ao voltar para a cena de jornadas, o layout 3 volta ao foco das jornadas. "Todos os mapas" leva a `/hubs/`.

"Modelos flagship" precisa de um critério que o conteúdo não tem (não há campo que marque o principal de cada família). Até decidir, o mapa leva à listagem por família.

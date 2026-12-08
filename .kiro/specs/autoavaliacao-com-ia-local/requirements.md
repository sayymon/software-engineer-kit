# Requirements: autoavaliação com IA local

Estado: ativa; o dono aprovou a busca semântica com Transformers.js em 2026-12-08. Detalhes do design em avaliação.

## Objetivo

No lugar da lista de caixas, a pessoa descreve o que faz e o que quer, e recebe um retrato das competências com próximos passos do próprio kit. O modelo roda no navegador.

## Requisitos

- THE texto da pessoa SHALL NOT sair do aparelho: sem servidor, sem telemetria do conteúdo.
- THE download do modelo SHALL só começar com aceite, mostrando o tamanho, e SHALL poder ser apagado.
- WHEN o aparelho não tem WebGPU ou memória suficiente, THE página SHALL oferecer um caminho que funcione sem modelo gerativo.
- THE sugestão SHALL apontar apenas para notas, jornadas, certificações e competências que existem no kit.
- THE resultado SHALL dizer que é uma orientação automática, que pode errar, e SHALL NOT dar nota de pessoa nem recomendar demissão ou contratação.
- THE resposta SHALL ficar só no navegador, com opção de apagar.

## Alternativas a decidir
| Caminho | Como funciona | Custo para a pessoa | Risco |
|---|---|---|---|
| A. Busca semântica (Transformers.js, WASM ou WebGPU) | Modelo pequeno de embeddings compara o relato com as notas | download de dezenas de MB (a medir) | baixo: não inventa texto |
| B. Conversa (WebLLM, WebGPU) | Modelo de linguagem entrevista e explica | download de centenas de MB ou GB (a medir) | alto: pode inventar; exige WebGPU |
| C. A e depois B | A como base; B como opção para quem aceitar | conforme a escolha | médio |

**Recomendação:** C, começando só pela A. Ela já entrega o valor principal (ligar o relato às notas do kit), funciona em mais aparelhos e não inventa.

## Decidido e em aberto
1. Caminho: **decidido**, começar pela busca semântica (A).
2. Onde fica: recomendação, uma página própria "Autoavaliação" ligada nas Jornadas e nas páginas de papel.
3. De onde vem o modelo: recomendação, hospedado junto do site ou em origem fixada com verificação de integridade; decidir depois de medir tamanho e licença.
4. Idioma: recomendação, pt-BR primeiro, com modelo multilíngue.

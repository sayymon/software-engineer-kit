# Design: autoavaliação com IA local

Proposta para avaliação do dono. A direção (busca semântica com Transformers.js) foi aprovada em 2026-12-08; os detalhes fecham depois do spike.

## Visão geral

```mermaid
flowchart LR
  subgraph build["No build (máquina de CI)"]
    A[Notas do kit: competências, jornadas, certificações] --> B[Texto curto por nota]
    B --> C[Modelo de embeddings, versão fixada]
    C --> D[(vetores.bin + indice.json)]
  end
  subgraph navegador["No navegador da pessoa"]
    E[Relato: o que faço e o que quero] --> F[Web Worker com o mesmo modelo]
    F --> G[Similaridade com os vetores]
    D --> G
    G --> H[Regras: papel, nível, o que já foi marcado]
    H --> I[Retrato e próximos passos com links do kit]
  end
```

O relato nunca sai do aparelho. O navegador só baixa arquivos: o modelo e os vetores.

## Componentes

| Peça | Onde | Responsabilidade |
|---|---|---|
| Gerador do índice | `tools/` | Monta o texto de cada nota e calcula os vetores |
| Ranqueamento | `lib/` | Funções puras: similaridade, agrupamento, limiar; testáveis sem modelo |
| Worker | `site/src/` | Carrega o modelo sob aceite e calcula o vetor do relato |
| Página | `site/src/` | Aceite com o tamanho, progresso, resultado, apagar |

## Fluxo na página

1. A pessoa escolhe o papel (opcional) e responde a duas ou três perguntas curtas, em texto livre.
2. A página mostra o tamanho do download e pede aceite.
3. WebGPU quando houver; senão WASM.
4. Resultado em três blocos: "o que o seu relato toca", "o que o papel pede e não apareceu" e "próximos passos".
5. Cada item mostra o trecho do relato que o puxou, para a pessoa conferir e descartar.

## Decisões

- O modelo não escreve texto: as frases são fixas e os itens são notas do kit.
- "Não apareceu no relato" não significa "você não sabe". O texto da página diz isso.
- Sem nota, pontuação ou nível atribuído à pessoa.
- O texto fica só na memória da página; guardar é opção explícita.

## Sem modelo (recusa, falha ou aparelho fraco)

Busca por palavras e a lista de competências do papel, sem download.

## A medir no spike, antes de decidir

| Pergunta | Como decidir |
|---|---|
| Qual modelo multilíngue | Comparar 2 ou 3 candidatos com 30 relatos escritos à mão e a resposta esperada |
| Tamanho, memória e tempo | Medir em computador e em celular intermediário |
| Licença do modelo | Precisa permitir redistribuição |
| De onde servir | Junto do site ou origem fixada com verificação de integridade; ver o limite do GitHub Pages |
| Política de conteúdo (CSP) | O que WASM e worker exigem |

Se a qualidade não superar a busca por palavras, a recomendação passa a ser não incluir o modelo.

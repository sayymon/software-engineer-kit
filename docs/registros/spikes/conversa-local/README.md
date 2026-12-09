# Spike: conversa guiada local

Spec: `.kiro/specs/autoavaliacao-com-ia-local/`. Não faz parte do site nem do build.

```bash
npm run build
node docs/registros/spikes/conversa-local/gerar-catalogo.mjs
python3 -m http.server 4330 --bind 127.0.0.1 --directory docs/registros/spikes/conversa-local
```

Abrir http://127.0.0.1:4330/ num navegador com WebGPU. A biblioteca vem de uma CDN em versão fixa, só para o spike; no produto ela entra no build.

## Como comparar

Em cada modelo, usar as respostas de exemplo (iguais para todos), depois uma conversa livre. Anotar de 1 a 5: entende a resposta, mantém o fio, português natural, não inventa. "Copiar conversa e medidas" gera o registro.

Primeira passada automática em 2026-12-08 (Chrome sem janela, um computador; tempos de carga incluem o download e dependem da rede). As notas de qualidade são do dono.

| Modelo | Pesos | Download e carga | Primeira palavra | Tokens/s | Entende | Fio | Português | Não inventa |
|---|---|---|---|---|---|---|---|---|
| Qwen3 0.6B | 335 MB | 90 s | 0,5 s | 58 | | | | |
| Qwen3.5 0.8B | 424 MB | 135 s | 0,7 s | 36 | | | | |
| Gemma 3 1B | 563 MB | 159 s | 0,5 s | 32 | | | | |
| Llama 3.2 1B (acima do teto) | 695 MB | 177 s | 0,7 s | 65 | | | | |

Primeira leitura (Claude, uma conversa por modelo): o Gemma 3 1B teve o melhor português e as perguntas mais úteis, mas é prolixo e floreia; os Qwen repetem a resposta e perguntam mal; o Llama se perde e se repete. Não foram medidos memória nem celular. A resposta de detalhe do teste é sempre a mesma, o que limita a avaliação do fio da conversa.

## Versão 2 (2026-12-08): guia do kit

`guia.mjs` (perfil, intenção por regras, busca, conferência da resposta) e `app.mjs` (roteiro, ações, modelo). O índice (`indice.json`, 1.064 itens) é gerado da API do site.

Os modelos não têm tool calling nativo no WebLLM (só modelos Hermes de 7 e 8 bilhões); a ação é executada pelo código a partir de uma intenção em JSON.

### Intenção: acertos

| Quem classifica | `casos.json` (24) | `casos-novos.json` (20) | Tempo por fala |
|---|---|---|---|
| Regras | 24 (ajustadas olhando estes casos: não é medida) | 7 | imediato |
| Gemma 3 1B, sem exemplos | 5 | 2 | 0,45 s |
| Gemma 3 1B, com 8 exemplos | 10 | 9 | 0,66 s |
| Qwen3 0.6B, com 8 exemplos | 15 | 10 | 0,49 s |

Leitura: nenhum chega perto do necessário (acima de 90%). Depois dessa medição, perguntas sobre o site e o MCP passaram a ir direto para texto fixo, porque o Gemma chegou a afirmar que o servidor MCP estava disponível.

`casos-novos.json` já foi visto: a próxima medição precisa de frases novas, de preferência escritas por outra pessoa.

## Versão 3 (2026-12-08): conversa guiada com classificador

O modelo generativo saiu. Botões conduzem; o texto livre é entendido por similaridade com `exemplos.json` (`classificador.mjs`, Transformers.js em WASM, sem WebGPU). Todo texto de resposta é fixo e os cartões vêm do índice. Quando a folga entre as duas primeiras intenções é menor que 0,005, o guia pergunta.

| Classificador | `casos-novos.json` (20) 1ª / entre as 3 | `casos-v3.json` (24) 1ª / entre as 3 | Tempo por fala |
|---|---|---|---|
| E5 small multilíngue (escolhido) | 18 / 20 | 19 / 23 | 15 a 18 ms |
| MiniLM multilíngue | 15 / 16 | 19 / 22 | 13 a 15 ms |

Com folga mínima de 0,005, o E5 age sozinho em 34 das 44 falas e acerta 32; nas outras, pergunta.

Ressalvas: o limite foi escolhido olhando estes mesmos conjuntos; frases e exemplos têm o mesmo autor; algumas frases do dono estão em `casos-v3.json` e há exemplos parecidos com elas. Falta medir com frases escritas por outras pessoas, e em celular. Download aproximado: 118 MB do modelo e 17 MB do tokenizador.

## Versão 4 (2026-12-08): assunto, tipo e contexto

Antes do classificador, `conversa.mjs` lê o que está escrito: tipo pedido (ferramentas, guias, padrões), assunto (GoF, IA, observabilidade e outros), preocupação de carreira e o contexto anterior ("tem de IA?"). Os itens saem ordenados pelo número de referências no grafo do kit. Pergunta sobre emprego recebe texto fixo, sem promessa.

`conversas.json` guarda as falas das conversas do dono e o que a resposta precisa conter (12 de 12). É teste de regressão, não medida de qualidade: a lógica foi escrita olhando essas falas.

Limite conhecido: o dicionário de assuntos é escrito à mão (10 assuntos). No produto, ele deve sair das categorias e dos apelidos das notas.


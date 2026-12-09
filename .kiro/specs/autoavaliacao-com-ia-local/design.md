# Design: autoavaliação com IA local

Direção definida depois dos protótipos em `docs/registros/spikes/conversa-local/` (2026-12-08).

## Ordem de entendimento

```mermaid
flowchart TD
  F[Fala ou botão] --> P{Pergunta de resposta certa? privacidade, autoria, o que faz, MCP, catálogo}
  P -- sim --> T[Texto fixo]
  P -- não --> L{Há assunto, tipo ou contexto?}
  L -- sim --> B[Itens do índice]
  L -- não --> C[Classificador por similaridade]
  C -- seguro --> A[Ação]
  C -- em dúvida --> Q[Pergunta com opções]
```

## Peças

| Peça | Responsabilidade |
|---|---|
| Dados da conversa | Roteiro, textos, exemplos por intenção e assuntos, em pt-BR com overlay en |
| Lógica pura | Leitura de assunto, tipo e contexto, busca e ordenação; testável sem navegador |
| Classificador | E5 small multilíngue em WASM, num Web Worker; devolve intenção e folga |
| Índice | Gerado no build a partir do que o site já publica |
| Página | Consentimento, conversa, apagar |

## O que os protótipos mostraram
- Modelos gerativos de até 700 MB inventaram, se perderam e acertaram cerca de metade das intenções: ficaram fora.
- E5 small: 18 de 20 e 19 de 24 de primeira, cerca de 135 MB, sem WebGPU. Medida com viés (mesmo autor para frases e exemplos).
- O guia não explica nem compara temas; isso continua fora do escopo.

## Regras
- Biblioteca no build, sem CDN: `tools/site/guia-biblioteca.ts` baixa Transformers.js e o motor WebAssembly do registro npm, confere o SHA-512 fixado no repositório e os serve de `vendor/guia/` (decisão do dono em 2026-12-09). Só o modelo vem do Hugging Face, numa revisão fixa.
- Sem nota, pontuação ou nível atribuído à pessoa.
- O texto da conversa não é enviado. Fica na aba (`sessionStorage`) para continuar entre páginas; a escolha de ativar o modelo fica em `localStorage`.

## Alinhamento com `servidor-mcp` (aprovado pelo dono em 2026-12-08)

- **Um vocabulário de perfil.** Os campos e valores são os de `mcp/src/profile.ts`: `size`, `start`, `jurisdiction`, `team`, `client`, `role`, `position` e `level`, validados contra o guia da release. A conversa do site não cria "começando, pleno, experiente"; o nível vem do cargo escolhido.
- **Lógica compartilhada em `lib/`**, pura, para o site e o MCP responderem igual: leitura de assunto e tipo, busca, ordenação e validação do perfil.
- O perfil do site fica só no navegador; o do MCP, só na máquina. Não há sincronização.
- Antes de mover código do `mcp/`, combinar com a sessão que o mantém.


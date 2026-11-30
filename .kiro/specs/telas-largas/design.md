# Design: telas largas e som ambiente

## Tipografia fluida

Em `site/src/styles/tokens.css`, a fonte da raiz cresce de 16 px em 1920 px para 22 px em 3440 px:

```css
@media (min-width: 120rem) {
  :root { --font-size-base: clamp(1rem, calc(1rem + (100vw - 120rem) * 0.003947), 1.375rem); }
}
```

O `0.003947` é a inclinação: 6 px a mais em 1520 px de largura (3440 − 1920). `--content-width` e `--prose-width` já são `rem` e crescem juntos. As medidas em `px` que importam em tela larga (painéis do palco, raio do glass) são revistas uma a uma. O canvas da home e o diagrama medem pelo `getBoundingClientRect`, que já devolve o tamanho real.

## Home

- O título passa a `clamp()` com teto maior em tela larga. A busca acompanha a fonte da raiz.
- `site/src/home/termos.ts` sorteia as posições numa faixa central. A faixa passa a ser a largura toda, com a mesma densidade por área.

## Notas

```
tela larga (>= 120rem)
┌────────────┬──────────────────────────────┬───────────┐
│ cena       │ painel da nota               │ índice    │
│            │  texto corrido até 46rem     │ (fixo)    │
│            │  listas longas em colunas    │ seções h2 │
└────────────┴──────────────────────────────┴───────────┘
```

- Listas com mais de 8 itens só de links ganham `columns: 2` (ou 3 acima de 160rem), sem quebrar item.
- O índice é montado no build a partir dos `h2` da nota e só aparece com 3 seções ou mais.

## Título duplicado

`site/src/render/entity.ts` desenha o `<h1>` com o nome. Na conversão do corpo, o primeiro `h1` que repete o nome (comparado sem acento e sem caixa) sai. Os demais ficam.

## Som

```
botão Som (cabeçalho e home)
  ├─ Ambiente gerado ── AudioContext
  │     drone (2 osciladores + filtro) + acorde lento + ruído leve
  │     AnalyserNode → energia (0..1) → evento "kit:som" → partículas e circuito
  └─ Rádio ── lista de vídeos → iframe youtube-nocookie criado no clique
```

- Um módulo novo `site/src/som/` carrega só no primeiro clique em "Som", sem custo para quem não usa.
- A energia é publicada como evento do `window` (`kit:som`, valor de 0 a 1, até 30 por segundo). `particulas.ts` e `circuito.ts` escutam se existirem na página.
- A preferência fica em `localStorage`, com `try/catch`.

## Ponto aberto: o som para a cada navegação

Como cada link recarrega a página e o navegador pede um gesto para tocar, o som para ao trocar de página. Opções:

1. **Retomar com um clique (proposta para esta entrega):** a página nova mostra "Continuar o som" no botão, com a última escolha pronta.
2. **Roteamento no cliente:** `<ClientRouter />` do Astro com `transition:persist` no player mantém o som entre páginas, mas muda a navegação do site inteiro e pode afetar as ilhas (fluxos, catálogo, 3D). Fica para uma spec própria, se a opção 1 não bastar.

## Testes

- Unidade: a regra do título duplicado, a escolha de colunas, o módulo de som com `AudioContext` falso (liga, desliga, publica energia).
- Navegador (área nova `telas-largas`): em 3440x1440 a fonte da raiz é 22 px e o painel cresce; em 1440 nada muda; um `h1` por nota; o iframe da rádio não existe antes do clique; nenhuma requisição ao YouTube no carregamento.

# Requirements: autoavaliação com IA local

Estado: ativa; em 2026-12-08, depois de quatro protótipos, a direção passou a ser conversa guiada com classificador por similaridade, sem modelo gerativo.

## Objetivo

No lugar da lista de caixas, a pessoa descreve o que faz e o que quer, e recebe um retrato das competências com próximos passos do próprio kit. O modelo roda no navegador.

## Requisitos

- THE texto da pessoa SHALL NOT sair do aparelho: sem servidor, sem telemetria do conteúdo.
- THE download do modelo SHALL só começar com aceite, mostrando o tamanho, e SHALL poder ser apagado.
- WHEN o aparelho não tem WebGPU ou memória suficiente, THE página SHALL oferecer um caminho que funcione sem modelo gerativo.
- THE sugestão SHALL apontar apenas para notas, jornadas, certificações e competências que existem no kit.
- THE resultado SHALL dizer que é uma orientação automática, que pode errar, e SHALL NOT dar nota de pessoa nem recomendar demissão ou contratação.
- THE resposta SHALL ficar só no navegador, com opção de apagar.

## Experiência: conversa guiada

- THE experiência SHALL ser uma conversa conduzida por botões, com texto livre sempre disponível.
- THE respostas SHALL ser textos fixos e itens do kit; nenhum modelo gera texto.
- THE guia SHALL ler assunto, tipo pedido e contexto antes de recorrer ao classificador.
- WHEN há dúvida, THE guia SHALL perguntar com opções, e não recusar.
- THE botões SHALL funcionar sem nenhum download.
- THE download do classificador (cerca de 160 MB: modelo de cerca de 130 MB e motor WebAssembly de cerca de 27 MB) SHALL só ser pedido e feito por ação da pessoa no SEK AI Bot, presente em todas as páginas (decisão do dono em 2026-12-09); depois de ativado, o navegador lembra a escolha e carrega do cache quando o bot é aberto; ao desativar, o site apaga o que guardou.
- THE saudação e os botões SHALL variar conforme a página aberta, e a pessoa SHALL poder começar uma conversa nova.

## Critérios de aceite vindos das conversas do dono (2026-12-08)

| Quando a pessoa | O guia deve |
|---|---|
| diz que está perdida e pergunta o que estudar | reconhecer em uma frase e propor um caminho em ordem: jornada, guias e só depois ferramentas |
| pergunta como tocar um projeto (com ou sem IA) | mostrar o fluxo da demanda e a jornada correspondente, com os primeiros passos |
| faz uma pergunta nova sobre o mesmo assunto | não repetir a resposta anterior; avançar ou perguntar o que falta |
| pergunta "o que é X?" | explicar com a descrição da nota X e o link |
| pergunta o que o guia faz, com qualquer saudação ou nenhuma | responder direto, sem perguntar se entendeu |
| pergunta quem criou o kit | responder o texto de autoria abaixo, sem elogio nem dado além dele |
| pergunta se algo é guardado | dizer a verdade: a conversa fica só na aba do navegador, para continuar entre as páginas, e some ao fechá-la; o modelo fica no cache do navegador e pode ser apagado; baixar arquivos faz pedidos ao servidor que os hospeda |
| fala de medo de perder o emprego | não prometer; mostrar o caminho do kit |
| pede "novidades" | dizer que não há essa área enquanto não houver |
| pergunta algo fora do kit | dizer que não sabe e oferecer o menu |

## Texto de autoria (aprovado pelo dono em 2026-12-08)

> O kit é de código aberto; o autor indicado na licença é Saymon Silva. Se ele ajudou, deixe uma estrela no repositório. Lá você também entende como o kit funciona e pode contribuir.

Links: o repositório (https://github.com/sayymon/software-engineering-kit) e o guia de contribuição (`CONTRIBUTING.md`).

## Dependências de conteúdo
- Os fluxos de demanda não têm descrição; sem ela não há como responder "o que é um chore?".
- A ordem "mais referenciado" não mede qualidade; caminhos de estudo precisam de ordem curada.
- A lista de assuntos deve sair das categorias e dos apelidos das notas, não de um dicionário à mão.

## Em aberto
- De onde servir o modelo e a biblioteca, com versão e integridade fixadas.
- Medição com frases de outras pessoas e em celular.

# Requirements: telas largas e som ambiente

## Objetivo

Aproveitar telas largas (acima de 1920 px, até ultrawide de 3440 px) com texto e layout que crescem junto com a tela, corrigir problemas de leitura vistos nas notas e dar ao site um som ambiente opcional, gerado no navegador ou tocado de uma rádio do YouTube.

Estado: concluída em 2026-12-01 (PR #25, v2.2.0). Aprovada em 2026-11-30 com tipografia fluida, som gerado + rádio e as três melhorias visuais.

## Diagnóstico (2026-11-30, capturas em 2000, 2560 e 3440 px)

- O texto-base é 16 px, o conteúdo para em 72rem (1216 px) e o título da home em 99 px, em qualquer largura. Em 3440 px o conteúdo ocupa um terço da tela e as laterais ficam vazias.
- O CSS usa `rem` na maior parte (de 69 a 214 por arquivo, contra 31 a 96 em `px`): escalar a fonte da raiz leva junto quase todo o layout.
- As 1698 notas em `content/pt-BR` começam com `# Título`, que repete o `<h1>` que `site/src/render/entity.ts` já desenha: o título aparece duas vezes.
- As tags da nota ficam em cerca de 11 px.
- Não há CSP nem roteamento no cliente: cada link recarrega a página, e o navegador só deixa tocar som depois de um gesto da pessoa naquela página.
- O áudio de um player do YouTube vem de outra origem: a página não consegue analisá-lo, então só o som gerado no site pode mover o visual.

## Requisitos

### 1. Tipografia fluida
- WHEN a janela passa de 1920 px de largura THE fonte da raiz SHALL crescer com a largura até 22 px em 3440 px, sem passar disso. Abaixo de 1920 px nada muda.
- THE largura do conteúdo SHALL crescer junto (em `rem`), e a medida do texto corrido SHALL continuar abaixo de 80 caracteres.
- THE canvas, os diagramas e o arrastar SHALL manter as coordenadas certas (sem `zoom` do CSS).

### 2. Home em tela larga
- THE título e a busca da home SHALL ganhar escala com a tela, e a cena dos termos SHALL ocupar as laterais com a mesma densidade do centro.

### 3. Notas com colunas e índice
- WHEN a tela é larga THE painel da nota SHALL alargar até cerca de 1800 px, as listas longas (mais de 8 links) SHALL ir para 2 ou 3 colunas e um índice das seções SHALL ficar fixo na lateral.
- Em telas comuns e no celular o layout atual SHALL continuar.

### 4. Correções
- THE `<h1>` SHALL aparecer uma vez: o primeiro título do corpo que repete o nome da nota sai na renderização, sem editar as 1698 notas.
- THE tags SHALL ficar legíveis (no mínimo 0.8rem). Os links do cabeçalho do palco seguem em alturas diferentes: é a animação `orbitar`, de propósito.

### 5. Som ambiente gerado
- THE site SHALL oferecer um botão "Som" que liga um ambiente gerado no navegador (Web Audio): um drone e um acorde lento no estilo lofi, sem arquivo de áudio e sem serviço externo.
- THE som SHALL começar desligado, nunca tocar sem um clique e ter volume.
- WHILE o som gerado toca THE partículas e os pulsos do circuito SHALL reagir à energia do som. WHEN a pessoa pede menos movimento THE visual SHALL ficar parado, e o som continua.

### 6. Rádio
- THE botão "Som" SHALL oferecer uma rádio com os vídeos indicados: rádio Claude, lofi e ondas de frequência.
- THE player SHALL carregar só no clique, pelo domínio `youtube-nocookie.com`. Antes do clique nenhuma requisição vai ao YouTube.
- THE rádio SHALL dizer que o visual não reage a ela.

### 7. Comum
- THE preferência (som ligado ou desligado, fonte, volume) SHALL ficar guardada no navegador, e a falta de armazenamento não SHALL quebrar a página.
- THE controles SHALL ter foco visível, nome acessível e textos em pt-BR e en.
- Testes novos entram em `tests/areas.ts`.

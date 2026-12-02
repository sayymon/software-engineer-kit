# ADR 0011: Conteúdo e URLs seguem a navegação

- Status: aceita, a executar depois da Fase 4 da spec `arquitetura-e-organizacao`
- Data da decisão: 2026-12-02
- Escrito por: dono do projeto, com o agente

## Contexto

As pastas de `content/` são as URLs do site. Elas seguem as camadas antigas (`tools`, `ai`, `fundamentals`, `stacks`, `guides`, `hubs`, `certifications`), mas a navegação passou a ter três áreas: Fluxos, Catálogo e Jornadas. Hoje 1.865 URLs por idioma ficam fora da área a que pertencem (1.037 em `tools`, 362 em `ai`, 355 em `fundamentals`, 46 em `certifications`, 37 em `guides`, 18 em `stacks` e 10 em `hubs`). A metodologia mora em `content/guide/`, fora de `content/pt-BR/`.

Mover arquivos não quebra os links internos: os 21.294 wikilinks apontam para ids (`[[id]]`), travados no `content/ids.lock.json`, não para caminhos. O site está no ar há poucos dias, então há poucos links externos e pouca indexação apontando para as URLs antigas. Esse custo só cresce com o tempo.

## Decisão

O conteúdo é organizado pelas três áreas da navegação, com pastas em inglês: `flows/`, `catalog/` e `journeys/`, e o tipo da nota dentro de cada área. A URL de cada página segue a nova pasta. Cada URL antiga continua existindo como uma página de redirecionamento gerada no build (`<meta http-equiv="refresh">` e `<link rel="canonical">` para a URL nova). Os arquivos mudam de pasta sem mudar o texto, e os ids não mudam. A organização interna de cada área é definida na spec da mudança.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Manter as pastas e as URLs antigas | Descartada: mantém dois eixos e as tabelas de tradução no código. |
| B. Mover sem redirecionamento | Descartada: quebra links externos e a indexação. |
| C. Mover com páginas de redirecionamento geradas no build | Escolhida: as URLs novas seguem a navegação e as antigas continuam levando ao lugar certo. |
| D. Separar URL de pasta (rota calculada pelo tipo) | Descartada: deixaria a pasta contando outra história que não a do site. |

## Consequências

- É uma porta de mão única: as URLs novas viram contrato público, e voltar exigiria outro ciclo de redirecionamentos.
- O build gera 3.730 páginas de redirecionamento (1.865 por idioma), que nunca saem: link externo não tem prazo de validade.
- O smoke passa a conferir que toda URL antiga redireciona para uma página que existe.
- A API estática (`/api/*.json`) muda os campos de URL, mas não os ids. Quem consome por id não é afetado (ADR 0005).
- A tradução do conteúdo e dos nomes de pasta fica para a spec de internacionalização.

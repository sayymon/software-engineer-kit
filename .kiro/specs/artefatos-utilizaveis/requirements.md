# Requirements: artefatos utilizáveis

Estado: rascunho. Aberta em 2026-12-04 a partir da avaliação holística por papel (`docs/registros/reviews/avaliacao-holistica-por-papel.md`, problema 2 e direção 4 do dono).

## Objetivo

Hoje o artefato diz o que é, mas não ajuda a fazê-lo. Sete dos 13 papéis da avaliação pediram o mesmo: um modelo para copiar e preencher (PRD, post-mortem, comunicado de incidente por fase, linha do tempo, matriz de severidade, Definition of Done, roteiro de review) e o caminho para a ferramenta ou a skill de agente que gera o artefato. Esta spec dá a cada artefato um modelo copiável, agnóstico, com fonte, e liga o artefato a quem o gera.

## Situação medida (2026-12-04, `main` em 51a58e45)

- Há 217 artefatos: 169 em `content/guide/catalogos/artefatos.yaml` e 48 no bloco `artefatos` das demandas. Todos com `status: rascunho`. Nenhum tem campo de modelo.
- Campos do artefato: `nome`, `descricao`, `exemplo`, `tipo`, `subtipo`, `destinatarios` (13) e `variantes` (2). O esquema é `Artefato` em `lib/flows/schema/guide.ts`.
- A página `/<locale>/flows/artefatos/<id>/` mostra descrição, tipo, subtipo, exemplo e as relações inversas (raias, tarefas, ritos). Conferido em `post_mortem`.
- 209 dos 217 artefatos aparecem em `entradas` ou `saidas` de nós, subtarefas e raias das 12 demandas e das raias comuns. Os mais usados: `linha_do_tempo_do_incidente` (60 referências), `relato_do_bug` (48), `entrega_integrada` (44, um pull request), `sinais_do_alerta` (37, evidência), `passos_de_reproducao` (36), `papeis_do_incidente` (35). Os ritos não entraram nessa contagem.
- Cabem em modelo de texto cerca de 143: `documento` (109), `acao/comunicacao` (18), `acao/card` (11), `pull_request` (3) e `adr` (2). Sinais, evidências, código, ambientes e testes não ganham modelo.
- Das 33 skills em `content/pt-BR/ai/skills/`, 8 declaram `artefatos` (o campo já existe no esquema `Skill`). As ferramentas não têm campo que aponte para artefato.
- Não existe artefato de matriz de severidade: ela é só a técnica `tec_matriz_severidade`, de três linhas.
- O roteiro de review já existe, rico, na técnica `tec_revisao_de_pr` (perspectivas, formato de comentário, boas práticas). Falta o modelo do registro, `revisao_dos_prs`.

## Requisitos

### 1. Modelo como arquivo Markdown do artefato
- THE kit SHALL guardar o modelo de um artefato num arquivo Markdown próprio, `content/pt-BR/templates/<id_do_artefato>.md`, um por artefato.
- THE modelo SHALL ser parte do artefato, não um conceito novo: não ganha id em `content/ids.lock.json`, nem página própria, nem entra no Catálogo.
- THE front matter SHALL declarar `artefato` (id existente), `formato` (`documento`, `mensagem`, `checklist` ou `tabela`), `blocos` (quando houver mais de um), `tecnicas` (como preencher), `fontes` com data, `status` e `dataRevisao`.
- WHEN o artefato tem `variantes` ou fases THE modelo SHALL ter um bloco por variante ou fase, cada um com cabeçalho de nível 2 igual ao rótulo declarado em `blocos`.
- THE campos a preencher SHALL usar `{{nome_do_campo}}`, e a orientação de preenchimento SHALL ficar em linha curta logo abaixo do campo, em itálico.

### 2. Modelo agnóstico e sem cópia
- THE modelo SHALL seguir a regra de conteúdo abstrato: sem nome de ferramenta, produto, empresa ou versão, sem travessão e sem emoji.
- THE corpo do modelo SHALL não ter wikilinks, porque é copiado para fora do kit. A ligação com técnicas fica no front matter, e a página mostra o link.
- WHEN uma técnica já descreve o conteúdo (por exemplo, as perspectivas de `tec_revisao_de_pr`) THE modelo SHALL apontar para ela e trazer só a estrutura do registro, sem copiar a lista.
- THE exemplos dentro do modelo SHALL ser fictícios e genéricos, no domínio já usado pelo kit (checkout, cupom, pagamentos), sem dado pessoal.

### 3. Modelo no site
- THE página do artefato SHALL ganhar a seção "Modelo", com o modelo renderizado, um bloco de texto bruto por bloco do modelo e o botão "Copiar" em cada um.
- THE página SHALL oferecer o download do arquivo bruto em `/<locale>/flows/artefatos/<id>/modelo.md`, que funciona sem JavaScript.
- THE botão "Copiar" SHALL ter nome acessível, anunciar o resultado e, sem JavaScript, o texto bruto SHALL continuar selecionável.
- WHEN uma subtarefa produz um artefato com modelo THE painel da subtarefa SHALL marcar essa saída com o link "modelo".
- WHEN o modelo está em `status: rascunho` THE página SHALL dizer isso junto do modelo.

### 4. Quem gera o artefato
- THE página do artefato SHALL listar, na seção "Gerado por", as skills que o declaram em `artefatos` e as ferramentas que o declaram no novo campo `artefatos`.
- THE nota de ferramenta SHALL aceitar `artefatos` (wikilinks para artefatos do guia), declarado pela ferramenta, nunca pelo artefato. A direção é do concreto para o abstrato.
- THE relação SHALL entrar só com evidência: a página oficial ou o arquivo da skill mostra que a ferramenta ou a skill produz aquele artefato. Sem evidência, a relação não entra.
- WHEN nenhuma skill ou ferramenta declara o artefato THE seção SHALL mostrar as categorias de ferramenta das subtarefas que o produzem, que já existem em `categorias_ferramenta`.

### 5. Validação
- THE `npm run validate` SHALL ganhar o check `modelos`, que falha quando: o arquivo aponta para artefato inexistente; há dois modelos para o mesmo artefato; os `blocos` não batem com os cabeçalhos de nível 2; o corpo tem wikilink; o artefato é de tipo sem modelo (sinal, evidência, código, ambiente, teste, commit).
- THE checks `nivel`, `estilo` e `public-terms` SHALL cobrir os arquivos de modelo.
- THE `npm run relatorio:modelos` SHALL listar a cobertura (artefatos com e sem modelo, por tipo) e a fila de prioridade do requisito 7.

### 6. Primeira leva
- THE primeira leva SHALL ter 10 modelos: os 8 de dor citada na avaliação e os 2 mais usados sem dor citada.
  1. `linha_do_tempo_do_incidente` (60 usos, dor)
  2. `comunicado_do_incidente` (21, dor), com os blocos investigando, identificado e monitorando
  3. `comunicado_de_resolucao` (5, dor), a fase resolvido
  4. `post_mortem` (10, dor)
  5. `registro_da_necessidade` (29, dor), com os blocos das três variantes, entre elas o PRD
  6. `definition_of_done` (9, dor), em checklist
  7. `revisao_dos_prs` (6, dor), o registro do review que aponta para `tec_revisao_de_pr`
  8. matriz de severidade (dor), conforme a decisão 2
  9. `relato_do_bug` (48)
  10. `entrega_integrada` (44), a descrição do pull request
- THE lista SHALL ser conferida com a contagem que inclui os ritos (requisito 7) antes da escrita. Se a ordem dos dois últimos mudar, vale a contagem.
- THE cada modelo SHALL ser escrito ou revisado pelo agente do papel responsável pelo artefato no RACI e aprovado por uma pessoa antes de sair de rascunho.
- THE matriz de severidade e os modelos do incidente SHALL usar uma definição única de SEV1 a SEV3, sem SEV4, porque "sem impacto ao cliente" é bug no modelo do kit. A divergência de SEV2 entre a matriz e o playbook do incidente, apontada pelo SRE, SHALL ser resolvida antes. Decidido em 2026-12-05 (D8); antes pedia SEV1 a SEV4.
- THE estratégia de branch, citada na mesma dor, SHALL ser tratada como técnica (seção do Tech Lead em `lacunas-por-papel`), porque não é um documento que o time preenche. O diagrama já existe no campo `estrategia_de_branch` das demandas.

### 7. Critério das próximas levas
- THE prioridade SHALL ser a soma: referências em `entradas` e `saidas` de nós, subtarefas, raias e ritos, mais 30 pontos quando o artefato aparece como dor num registro de review em `docs/registros/reviews/`.
- THE só os tipos que cabem em modelo (requisito 5) SHALL entrar na fila.
- THE cada leva SHALL ter até 10 modelos, na ordem da fila, e o relatório SHALL ser refeito antes de cada leva.

## Fora do escopo

- Tradução dos modelos para o overlay `en`. Até lá, a página em inglês mostra o modelo em português, com o aviso de fallback que já existe.
- Skills próprias do kit que preenchem um modelo. Elas dependem da visão "guias práticos viram skills" e da spec `servidor-mcp` (decisão 4).
- Expor os modelos pela API ou pelo servidor MCP. O arquivo `modelo.md` é o contrato estável que a spec `servidor-mcp` poderá ler.
- Exemplo preenchido completo além do `exemplo` que o artefato já tem.
- Publicar os artefatos (`publico: true`): é da sessão editorial (direção 5 do dono).

## Decisões para o dono

1. **Onde o modelo mora.**
   - A. Campo `modelo` (texto longo) no YAML do artefato. Simples, mas incha arquivos que já têm 1.246 linhas, mistura Markdown com YAML e dificulta o overlay `en`.
   - B. Arquivo Markdown por artefato em `content/pt-BR/templates/`. O mesmo arquivo serve ao site, ao download, à skill e ao MCP, e o overlay segue o padrão do resto do conteúdo.
   - C. Migrar o artefato para nota Markdown com corpo. Resolve tudo, mas muda o carregamento do guia inteiro.
   - Recomendação: B.
2. **Matriz de severidade.**
   - A. Artefato novo `matriz_de_severidade` (documento que o time mantém), entrada dos gates de severidade de bug e incidente, com id travado.
   - B. Modelo pendurado na técnica `tec_matriz_severidade`, sem artefato novo.
   - Recomendação: A. O time escreve e mantém a própria matriz, e o gate passa a dizer qual documento consultar. Técnica explica como montar, artefato é o que se preenche.
3. **Ligação com ferramentas.**
   - A. Campo `artefatos` na ferramenta, declarado com evidência, mais o recuo para as categorias quando ninguém declara.
   - B. Só o recuo pelas categorias, sem campo novo.
   - Recomendação: A. A categoria diz "ferramentas de página de status", mas só a ferramenta sabe se gera o comunicado.
4. **Skills próprias do kit.**
   - A. Esperar a spec `servidor-mcp` e a conversão dos guias em skills; nesta spec, só o arquivo `modelo.md` estável.
   - B. Publicar já uma skill genérica "preencher modelo do artefato" que lê o arquivo.
   - Recomendação: A, para não fixar o formato da skill antes do MCP.

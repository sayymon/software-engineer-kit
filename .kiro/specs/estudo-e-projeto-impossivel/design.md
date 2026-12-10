# Design: como estudar sem esquecer e o projeto impossível

## Leitura da fonte

Transcrição em inglês (tradução automática do YouTube) colada pelo dono em 2026-12-10. Pontos extraídos, na ordem do vídeo:

| Trecho | Ideia | Vai para |
|---|---|---|
| 0:00 | Estudar e esquecer; não é falta de memória, é o jeito de estudar e a falta de prática | Seção 1 |
| Escola | O sistema escolar mira a nota da prova, com memorização temporária; tecnologia pede entendimento e conexões | Seção 2 |
| Esquecer é função | O cérebro descarta o que não parece importante; cita a hipótese da homeostase sináptica | Seção 2, só com fonte primária |
| Critérios | Repetição, emoção, utilidade, contexto, resolução de problema e sobrevivência | Seção 2, como afirmação do autor |
| Necessidade | Perguntar por quê, para quê e qual problema antes de estudar; exemplo das duas pessoas e o contêiner | Seção 3 |
| Necessidades válidas | Problema real, meta de carreira, lacuna, papel ou senioridade almejada; evitar medo, impostor e vaidade | Seção 3 |
| Projeto impossível | Um projeto enorme (refazer uma plataforma de vídeo, mobilidade, mensagens, varejo) como laboratório pessoal | Seção 4 |
| Fabricar problemas | Volume de dados, carga artificial, matar instância, disparar requisições concorrentes | Seção 4 |
| Régua | Em três anos o projeto conta a evolução, não o número de cursos | Seção 4 |
| Todos os níveis | Júnior começa pela autenticação e pelo banco que conhece; a troca de banco vira migração de verdade | Seção 4 |
| Conselhos | Não parar de estudar por causa de IA; 80% fundamentos; hobby e descanso | Seção 6 |
| Fim | Divulgação de curso pago | Fora |

## Tipo e lugar da nota

| Opção | Prós | Contras |
|---|---|---|
| A. `abordagem` em `content/pt-BR/fundamentals/aprendizado/` (área nova) | Corpo livre em Markdown, como as outras abordagens; abstrata por natureza | Área nova com uma nota só |
| B. `guia-pratico` em `content/pt-BR/guides/` | Já é "como fazer" | O guia prático do kit é um fluxo com raias e tarefas, pesado para um método de estudo |
| C. Técnica no catálogo (`tec_projeto_impossivel` em `tecnicas.yaml`) | Entra nos fluxos | Técnica é uma ficha curta, sem espaço para o método e os exemplos |

Recomendação: **A**, id `estudo_por_necessidade_e_projeto_impossivel`, nome "Como estudar sem esquecer: necessidade e projeto impossível". Uma técnica curta (`tec_projeto_impossivel`, opção C) pode vir depois, se algum fluxo precisar apontar para ela.

## Nome do conceito

O vídeo chama de "projeto impossível" (impossible project). O dono lembrou como "projeto infinito", que descreve bem o outro lado: o projeto não termina. A nota usa "projeto impossível" como nome, para bater com a fonte, e explica que ele é também infinito.

## Fontes

- O vídeo, como `tipo: curso` (o esquema aceita `curso`, `artigo` e `livro`; não há `video`). Alternativa: acrescentar `video` ao enum, mudança pequena de esquema com teste.
- Para a seção 2, procurar fonte primária da hipótese da homeostase sináptica (Tononi e Cirelli). Sem ela, a seção fica só com o que é afirmação do autor, marcada como tal.

## Exemplos por papel (rascunho)

| Papel | Assunto | Experimento no projeto |
|---|---|---|
| Dev | Cache | Medir a latência de uma consulta lenta, pôr cache e tratar a invalidação |
| Dev | Mensageria | Separar dois serviços e fazer conversarem por eventos, com reprocessamento |
| QA | Teste de carga | Gerar carga artificial e achar o ponto em que o tempo de resposta degrada |
| SRE | Resiliência | Derrubar uma instância no meio de uma operação e observar o que se perde |
| Dados | Modelagem e índices | Inserir dezenas de milhões de registros e corrigir as consultas que ficarem lentas |
| Segurança | Autorização | Atacar o próprio projeto com o top de riscos e corrigir o que passar |
| Arquitetura | Decomposição | Extrair contextos delimitados do monólito e registrar as decisões em ADR |
| Júnior | Primeiro passo | Começar pela autenticação e pelo banco que já conhece |

## Ligações

- `site/src/common/render/comece.ts`: bloco `estudo` entre "primeira" e "trilha", com chaves `comece.estudo.titulo`, `comece.estudo.texto` e `comece.estudo.link` em pt-BR e en.
- Competências e jornadas citadas no requisito 2: referência à nota no campo de leitura recomendada de cada uma (conferir o campo na implementação).

## Testes

- `npm run validate` (estilo sem travessões e emojis, nível, fontes).
- Teste de unidade do "Comece por aqui": o bloco existe e o link resolve.
- Teste de navegador já existente do "Comece por aqui" (todos os links existem) cobre o link novo.

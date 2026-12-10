# Requirements: como estudar sem esquecer e o projeto impossível

Estado: concluída em 2026-12-10, com as três recomendações do design aprovadas pelo dono. Rascunho do mesmo dia, pedido pelo dono depois de assistir a "Como estudar programação e arquitetura sem esquecer tudo depois!" (canal Renato Augusto, 15/08/2026, 25 min); para revisão do dono.

## Objetivo

Quem estuda tecnologia esquece boa parte do que viu semanas depois, porque estuda como na escola (decorar para a prova) e não tem onde aplicar o que aprendeu (empresa sem autonomia, sistema legado). O kit ganha uma nota que ensina a estudar por necessidade e a praticar num **projeto impossível**: um projeto pessoal muito além da capacidade atual, que nunca termina e recebe cada assunto novo como um problema real. A nota é útil para todos os papéis, sobretudo os técnicos, e aparece no "Comece por aqui" e nos roteiros de estudo.

## Requisitos

### 1. A nota
- THE kit SHALL ter uma nota de abordagem, em pt-BR, com:
  1. o problema: estudar, esquecer e estudar de novo; a "obesidade mental" de acumular conteúdo sem uso;
  2. por que se esquece: o estudo de escola mira a prova, e o cérebro guarda o que vem com repetição, emoção, utilidade, contexto ou resolução de problema;
  3. estudar por necessidade: antes de abrir o material, responder por que estudar, o que se quer conseguir e que problema resolve; as necessidades válidas (problema real, objetivo de carreira, lacuna de conhecimento, papel ou senioridade almejada) e as que não sustentam o estudo (medo, síndrome do impostor, vaidade de perfil);
  4. o projeto impossível: o que é, por que um projeto pequeno por assunto não comporta temas avançados, como começar no nível atual, como fabricar os problemas (volume de dados, carga artificial, falha de instância, concorrência) e como ele vira a régua da evolução;
  5. exemplos por papel (ao menos Dev, QA, SRE, dados, segurança e arquitetura), cada um com um assunto estudado e o experimento no projeto;
  6. complementos: base em fundamentos (o vídeo recomenda 80% do estudo), descanso e um hobby (a consolidação acontece fora da hora de estudo), e estudar continua valendo com IA, porque é preciso saber o que perguntar e julgar a resposta;
  7. armadilhas: projeto pequeno demais, assunto sem experimento, medir progresso por cursos concluídos.
- THE nota SHALL ser agnóstica (regra `conteudo-agnostico`): nenhum produto, empresa ou versão. Os exemplos do vídeo com produtos viram a categoria (cache, mensageria, contêiner, banco relacional).
- THE nota SHALL citar o vídeo como fonte, com data, e marcar como afirmação do autor o que não tiver fonte primária. A hipótese da homeostase sináptica, citada no vídeo, entra só com fonte primária; sem ela, sai.
- THE nota SHALL NOT reproduzir divulgação de curso, links de afiliado nem o tom de opinião sobre quem diz que estudar não vale mais.

### 2. Onde aparece
- THE "Comece por aqui" SHALL ter um bloco "Como estudar" que leva à nota, nos dois idiomas.
- THE nota SHALL ser ligada a partir dos roteiros de estudo onde o estudo é o assunto: as competências (`competencia_fundamentos`, `competencia_distribuida`, `competencia_era_ia`, `competencia_soft_skills`) e as jornadas de estudo técnico (`jornada_system_design`, `jornada_staff`).
- THE ligação SHALL seguir a regra de nível: as notas concretas e os roteiros apontam para a nota; a nota não aponta para ferramenta.

### 3. Idioma
- THE nota SHALL ter overlay `en`, e as chaves novas da interface SHALL existir nos dois idiomas.

## Fora do escopo
- Um curso, trilha ou plano de estudos por cargo (os roteiros de carreira já existem).
- Uma demanda nova no guia para "estudar".

# Avaliação holística do kit por papel

Feita em 2026-12-04 por 13 agentes de papel, cada um no lugar de uma pessoa da área que chega para usar o kit, com temperamentos variados (cético, júnior perdido, de plantão, desgostoso). Cada um navegou pelo build da `main` (depois da spec `arrumacao-pos-arquitetura`), leu o conteúdo e comparou com referências da área. Este registro é a entrada das specs abertas depois dela. Os achados são das personas e foram verificados por amostra; o que não foi conferido na fonte está dito.

## Veredito

O kit integra processo, papéis, artefatos, técnicas, ferramentas, preço e fonte num fluxo só, algo que nenhuma referência faz. Mas responde "como o processo é modelado", e quem chega pergunta "o que eu faço agora".

## Pontos fortes (consenso)

| Ponto forte | Papéis |
|---|---|
| Fonte, data e "não verificado" explícitos em preço e benchmark | Dev, PM, DevOps, Dados, IA, Segurança |
| Integração ponta a ponta: RACI, gates, artefatos e ferramentas ligados | PM, Dados, IA, SRE, Tech Lead |
| Fluxos fortes: hotfix (bug), severidade e post-mortem (incidente), resposta a vulnerabilidade (segurança), migração com reconciliação (dados), laço OKR, A/B e meta (PM) | Tech Lead, SRE, Segurança, Dados, PM |
| Painel da tarefa com URL compartilhável, voltar do navegador, foco visível | Designer, QA |
| 0 links quebrados em 1.500 páginas, 0 erros de JavaScript, `prefers-reduced-motion` respeitado | QA, Designer |

## Problemas que se repetem

| # | Problema | Papéis |
|---|---|---|
| 1 | Falta o "o que eu faço agora": o fluxo mostra o processo inteiro (78 a 85 nós), sem visão por papel, caminho mínimo ou modo plantão | Dev, Tech Lead, PM, SRE, Suporte, Designer |
| 2 | Artefatos e técnicas rasos: sem template de PRD, post-mortem, comunicado de incidente; DoD, code review, estratégia de branch e matriz de severidade em fichas de 3 linhas | Tech Lead, SRE, Suporte, PM, Arquiteta, Segurança, QA |
| 3 | Conteúdo com `status: rascunho` e `publico: false` publicado sem aviso (técnicas, artefatos, ritos, as 17 stacks, o fluxo `teste_qa`) | Tech Lead, IA, RTE, QA, Arquiteta |
| 4 | Preço que engana: unidades diferentes comparadas (por recurso, host, DBU contra mês fixo), plano incompleto (Pulumi sem Free, HCP Terraform sem Essentials), freemium como "gratuito" (GitHub Actions, Harness, New Relic) | SRE, Dados, DevOps |
| 5 | Selos "qualidade máxima" e "custo-benefício" com critério "não verificado" (602 de 627 destaques) | IA, Segurança, PM, DevOps |
| 6 | Jargão sem definição (RACI, raia, gate, playbook, artefato, rito, SEV, hotfix, IC, Mermaid...) e valores crus na tela (`execucao`, `acao`, `evidencia`) | Dev, Suporte, PM, Designer, QA |

## Defeitos concretos

| Defeito | Onde | Quem viu |
|---|---|---|
| Consultas Dataview do Obsidian vazando como texto (`= this.descricao`, `Exemplo: = this.exemplo`) em 244 notas, desde o primeiro commit | `content/pt-BR/**` (padrões, stacks, guias) | Dev, Arquiteta, IA |
| Ids crus nas setas e no texto do diagrama (`dbg_orq_c1`, `estrategia_definida`, `aprovado_pelo_humano`) | `/flows/*`, guia de bug | Dev, QA |
| Slugs crus em notas de padrão ("Família distribuido-arquitetura", "Variações arq-escolha-dados") | `/fundamentals/patterns/*` | Arquiteta |
| Menu global se move sem parar e sem pausa (WCAG 2.2.2); o item atual some na própria página (Catálogo) | cabeçalho das páginas internas | Designer, QA |
| Diagrama abre ilegível: escala 42% no desktop, 25% no celular | `/flows/*` | Designer |
| Busca sem limiar: "xyzzyqwe" traz 47 resultados; "RACI" traz "Raciocínio"; "gate" traz gateways; trecho do resultado é despejo do índice | `/search/` | Dev, Designer, QA |
| Página de busca com outro tema e formulário sem estilo | `/search/` | Designer |
| `/en/`: 2.760 de 2.853 páginas em fallback; `<html lang="en">` com conteúdo em português sem `lang` no `main`; abas em português | `/en/**` | PM, Designer, QA |
| Troca de idioma perde o hash (raia e tarefa) | fluxo e catálogo | QA |
| Botões flutuantes "Som" e "Filtros" cobrem os cards (1400 px e 390 px); termos animados da Home cobrem o seletor de idioma no celular | `/catalog/`, Home | Designer, QA |
| Contadores divergentes ("2315 itens" contra "1955 de 1955") e dois sistemas de categoria (barra lateral e faceta com 178 valores) | `/catalog/` | Designer, QA |
| Botões sem nome acessível e Filtros sem `aria-expanded` | `/catalog/` | Designer |
| Ferramenta por técnica escolhida pela categoria (mutação sugere Jest, não Stryker) | painel da tarefa `tqa_est_t1` | QA |
| Drone duplicado ("Drone" e "Drone CI"); Kiro IDE em IaC; Postman em "bibliotecas HTTP" | Catálogo | DevOps, Dev |
| Mesmo item nas três faixas de preço (act, Argo CD); "Grátis" e "US$ 0" para a mesma coisa | categoria CI/CD | Designer |
| Ritos de programa presos a nós de uma feature e de um bug (PI Planning em `feat_orq_c6`, I&A em `bug_pre_t1`) | `content/guide/ritos.yaml` | RTE |
| "Avisar quem reportou e o suporte" com o próprio suporte como responsável | `bug.yaml` | Suporte |

## Erros de conteúdo

- OWASP LLM Top 10 "2026" na ordem de 2025, com `status_revisao: revisada` (`fundamentals/patterns/owasp_llm_top_10_2026.md`). (Segurança)
- CQRS trata consistência eventual como inerente e omite o alerta de complexidade de Fowler; Event Sourcing com alias "Event Store" e categoria CDC; Singleton confundido com escopo de DI; Observer igualado a pub-sub; notas abstratas citando fornecedor (PostgreSQL, Temporal, ArchUnit, RxJS, Spring). (Arquiteta)
- Stack RAG manda "preferir agente" com latência ruim; ChromaDB e Gemini Embedding em reranking; Sonnet com `construcao_de_agentes` duplicado e "assistente de voz". (IA)
- Stacks de dados: dbt e Airbyte como orquestração, Kinesis como processamento com estado, contradição em `compliance_dados`, `fontes: []` no streaming. (Dados)
- `api_transacional_eventos`: EventStoreDB como alternativa ao Debezium, SQS como streaming, CDC e saga obrigatórios. (Arquiteta)
- Matriz de severidade e playbook do incidente com exemplos divergentes de SEV2. (SRE)
- Caso de uso `resposta_a_incidentes` com funcionalidades de LLM (tracing de modelo, geração de texto). (SRE)
- Amplitude ligado a "Gestão de redes sociais"; categoria do front matter diferente da do corpo. (PM)

## Lacunas por área

| Área | Lacuna |
|---|---|
| Iniciante | Porta de entrada, trilha de fundamentos (Git, HTTP, SQL, testes, debug, code review) |
| PM | Discovery, entrevistas, roadmap, gate "meta não atingida: iterar, pivotar ou encerrar", PRD como artefato, RICE/OST/Story Mapping nos fluxos, ferramentas de produto |
| Tech Lead | Caminho mínimo por demanda, técnicas do dia a dia com `como_aplicar` e checklist, ritos de escala separados |
| Arquitetura | DDD estratégico (Bounded Context, Context Map), antipadrões nomeados, limiares de trade-off, Decisor com reversibilidade e custo de saída |
| Segurança | Modelagem de ameaças e requisitos ASVS no design, SAST/SCA/segredos por PR, EPSS e KEV, prazo por severidade e aceite de risco, avaliação de LGPD em paralelo à triagem |
| SRE e infra | Modo plantão (checklist linear, imprimível, sem JS), matriz de severidade de verdade, execução e verificação pós-mudança, drift, change freeze |
| Suporte | Abrir incidente a partir de relatos em volume, modelos de comunicado por fase (investigando, identificado, monitorando, resolvido), avisos ao relator durante o bug |
| Dados | Demanda de dados (backfill, ingestão, quebra de schema, incidente de qualidade), modelagem dimensional, observabilidade de dados, privacidade (pseudonimização, retenção) |
| QA | Exploratório no fluxo, gestão de teste e defeitos, dados e ambientes de teste, quarentena de instáveis, jornada de QA, ferramentas (Selenium, Appium, TestRail, Allure) |
| IA | Comparação de modelos lado a lado, medição independente, latência e TTFT, `llms.txt`, preço e benchmark na API, evals com intervalo de confiança |
| DevOps | Categoria de registro de contêiner, lacunas de CI/CD (Azure Pipelines, Cloud Build, TeamCity), stack de entrega contínua/GitOps |
| Escala | Dependência entre times, ciclo de PI separado das features, métricas de fluxo nos ritos, ritos para fluxo contínuo, papéis de escala |

## Frente às referências

| O kit ganha | O kit perde |
|---|---|
| Processo, RACI, ferramentas e preço integrados | Profundidade por prática (Google eng-practices, PagerDuty, Fowler, Azure Architecture Center) |
| Fonte e data em cada dado | Uso operacional: checklist e template (Atlassian Team Playbook, incident.io, Lenny's) |
| Decisão construir, comprar ou assinar com custo nos três prazos | Opinião clara do tipo adotar, testar ou evitar (Thoughtworks Radar) |
| Trabalho de agentes de IA dentro do fluxo | Cobertura de ferramentas (CNCF Landscape) e medição independente (Artificial Analysis) |
| | Caminho para iniciante (roadmap.sh, MDN, freeCodeCamp) |

Referências citadas pelas personas: Atlassian Team Playbook, Atlassian Incident Handbook, Lenny's Newsletter, SVPG, roadmap.sh, Google Engineering Practices, Thoughtworks Technology Radar, Shape Up, The Pragmatic Engineer, martinfowler.com, Azure Architecture Center, AWS Well-Architected, microservices.io, refactoring.guru, MDN, freeCodeCamp, Ministry of Testing, ISTQB CTFL, Google Testing Blog, OWASP (Top 10, ASVS, SAMM, LLM Top 10), NIST SSDF, Microsoft SDL, Snyk Learn, Google SRE Book e Workbook, PagerDuty Incident Response, incident.io, Statuspage, ITIL, Zendesk, dbt best practices, Fundamentals of Data Engineering, Data Engineering Zoomcamp, GOV.UK, Stripe Docs, Nielsen Norman Group, StackShare, CNCF Landscape, AlternativeTo, G2, Artificial Analysis, Hugging Face, LangChain, LlamaIndex, cookbooks da Anthropic e da OpenAI, Chip Huyen (AI Engineering), SAFe, LeSS, Team Topologies, Flight Levels.

## Direção do dono (2026-12-04)

1. PM: levantar o diferencial de cada concorrente e referência, avaliar o que trazer para o kit e cadastrar todos no catálogo, como fonte.
2. QA: listar todos os bugs e inconsistências para correção.
3. Designer, com PM e a visão do iniciante: experiência por papel antes ou depois dos fluxos, e visão por papel no Catálogo, nos fluxos por demanda e nas Jornadas. Filtro por papel ao lado da demanda, que muda a apresentação do fluxo ou destaca onde o papel deve focar. Ferramentas correlacionadas aos casos de uso e aos papéis que as usam.
4. Artefatos: confeccionar templates ou referenciar ferramentas e skills que geram esses artefatos.
5. Rascunhos: sessão editorial para migrar para publicado o que já não é rascunho.
6. Preço: análise exploratória e revisão dos mecanismos, em spec própria.
7. Selos: spec para os argumentos e critérios de "qualidade máxima", e também ferramentas, conceitos e técnicas a evitar, com critério e alternativa.
8. Jargão: todo termo de engenharia (RACI, gate, playbook) aponta para um item do catálogo.
9. Lacunas: os agentes que acharam cada lacuna atuam para saná-la e enriquecer o que identificaram.
10. Onde o kit perde: avaliar as oportunidades.

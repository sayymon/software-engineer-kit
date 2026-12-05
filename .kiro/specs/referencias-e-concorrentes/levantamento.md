# Levantamento: referências e concorrentes

Feito em 2026-12-04 pela PM, a partir da seção "Frente às referências" de `docs/registros/reviews/avaliacao-holistica-por-papel.md`. São as 50 referências citadas pelas 13 personas, com OWASP agrupando Top 10, ASVS, SAMM e LLM Top 10, e o Google SRE Book e o Workbook numa entrada só.

## Como ler

- **Entrega:** o que a referência oferece, conferido na página na data da consulta.
- **Diferencial:** o que ela faz melhor que o kit hoje.
- **O kit faz e ela não:** o que só o kit entrega frente a ela.
- **Trazer:** o que vale incorporar e por quê. "Citar" quer dizer só cadastrar como fonte e ligar às notas que a usam.
- **Esforço:** P (até um PR pequeno de conteúdo), M (vários PRs ou uma área de conteúdo), G (spec própria ou mudança de modelo).
- **Fonte:** URL e data da consulta. O que a página não confirmou está como "não verificado". Nenhum preço deste levantamento entra em `content/data/precos`: preço de referência segue o processo de `precos-refinados`.
- **Já citada no kit:** contagem de links do domínio no front matter `fontes:` de `content/pt-BR/**` em 2026-12-04.

O que o kit faz frente a quase todas, e por isso não se repete em cada tabela: processo por demanda com RACI, gates, artefatos e ferramentas ligados; fonte e data em cada dado; decisão construir, comprar ou assinar com custo em três prazos; trabalho de agentes de IA dentro do fluxo.

## Processo, produto e times

### 1. Atlassian Team Playbook

| Campo | Conteúdo |
|---|---|
| Entrega | Coleção de "plays": práticas de time em formato de oficina, com passo a passo |
| Diferencial | Uso operacional: cada prática vira uma sessão que o time roda hoje, com duração, participantes e passos (detalhe do formato não verificado: a página não carregou o corpo) |
| O kit faz e ela não | Liga a prática à etapa da demanda, ao papel e ao artefato que ela gera |
| Trazer | O formato de "rodar a técnica": duração, quem participa, preparação, passos e saída. Encaixa no campo `como_aplicar` das técnicas e nos ritos |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://www.atlassian.com/team-playbook, consultada em 2026-12-04 (corpo não carregou; formato e número de plays não verificados) |

### 2. Atlassian Incident Management Handbook

| Campo | Conteúdo |
|---|---|
| Entrega | Manual de gestão de incidentes de uma empresa de software |
| Diferencial | Narrativa de ponta a ponta de um processo real; papéis, severidade e modelos não verificados (corpo não carregou) |
| O kit faz e ela não | Liga incidente a bug, post-mortem e mudança, com RACI e ferramentas comparadas |
| Trazer | Citar como fonte do fluxo de incidente. Conferir se há modelos de comunicado para a spec `artefatos-utilizaveis` |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.atlassian.com/incident-management/handbook, consultada em 2026-12-04 (conteúdo não verificado) |

### 3. Lenny's Newsletter

| Campo | Conteúdo |
|---|---|
| Entrega | Newsletter de produto, crescimento e carreira para líderes de produto e fundadores |
| Diferencial | Exemplos reais e modelos de documento de produto usados por empresas (oferta de modelos e podcast não verificada na página) |
| O kit faz e ela não | Estrutura o trabalho de produto dentro do fluxo de engenharia, com gates e métricas ligadas |
| Trazer | Citar em artigos específicos (não no site inteiro). Inspiração para os templates de PRD e de métricas em `artefatos-utilizaveis` |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.lennysnewsletter.com/, consultada em 2026-12-04 (preço e acesso pago não verificados) |

### 4. SVPG (Silicon Valley Product Group)

| Campo | Conteúdo |
|---|---|
| Entrega | Artigos, livros, vídeos e podcast sobre discovery, estratégia e liderança de produto; vende treinamento e coaching |
| Diferencial | Opinião forte sobre times de produto empoderados e discovery contínuo |
| O kit faz e ela não | Põe discovery numa raia com papéis, perguntas-chave e saída verificável |
| Trazer | Citar nas técnicas de discovery e no gate de resultado de `com_mon` (ver `lacunas-por-papel/areas/pm.md`) |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.svpg.com/articles/, consultada em 2026-12-04 |

### 5. Shape Up

| Campo | Conteúdo |
|---|---|
| Entrega | Método de desenvolvimento de produto com apetite, aposta e ciclos de seis semanas com duas de pausa; livro gratuito na web |
| Diferencial | Opinião clara sobre como limitar escopo por tempo e não por estimativa |
| O kit faz e ela não | Mostra o fluxo inteiro da demanda, com papéis e ferramentas |
| Trazer | Técnica "apetite" e "pitch" como técnicas agnósticas ligadas ao fatiamento (`feat_cls_t2`). Citar como fonte |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://basecamp.com/shapeup, consultada em 2026-12-04 |

### 6. SAFe (Scaled Agile Framework)

| Campo | Conteúdo |
|---|---|
| Entrega | Modelo operacional para escalar práticas ágeis, versão 6.0 citada na página; artigos, glossário e base de conhecimento |
| Diferencial | Ritos de escala (PI Planning, I&A) e papéis de programa definidos |
| O kit faz e ela não | Liga ritos a demandas concretas e às ferramentas |
| Trazer | Citar nos ritos de escala. A correção dos ritos presos a nós de feature e bug é da spec `correcoes-da-avaliacao` |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://framework.scaledagile.com/, consultada em 2026-12-04 (acesso livre ao site não verificado) |

### 7. LeSS (Large-Scale Scrum)

| Campo | Conteúdo |
|---|---|
| Entrega | Framework para redesenhar a organização com times multifuncionais sobre um backlog único; quatro princípios |
| Diferencial | Alternativa enxuta ao SAFe, com regras curtas |
| O kit faz e ela não | Fluxo por demanda com ferramentas |
| Trazer | Citar como alternativa nos ritos de escala, para o kit não parecer preso a um só framework |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://less.works/, consultada em 2026-12-04 |

### 8. Team Topologies

| Campo | Conteúdo |
|---|---|
| Entrega | Quatro tipos de time (alinhado ao fluxo, habilitador, subsistema complicado, plataforma) e três modos de interação (colaboração, como serviço, facilitação) |
| Diferencial | Vocabulário para dependência entre times |
| O kit faz e ela não | Fluxo de demanda com papéis |
| Trazer | Fundamento "tipos de time e modos de interação", agnóstico, citado na lacuna de escala (dependência entre times) |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://teamtopologies.com/key-concepts, consultada em 2026-12-04 |

### 9. Flight Levels

| Campo | Conteúdo |
|---|---|
| Entrega | Três níveis de organização do trabalho: time, coordenação entre times, estratégia |
| Diferencial | Liga estratégia à execução sem impor framework |
| O kit faz e ela não | Detalhe por demanda e por papel |
| Trazer | Citar no fundamento de escala; o nível 2 encaixa na lacuna "dependência entre times" |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.flightlevels.io/, consultada em 2026-12-04 (autoria não confirmada na página) |

### 10. The Pragmatic Engineer

| Campo | Conteúdo |
|---|---|
| Entrega | Newsletter sobre como grandes empresas e startups trabalham, para engenheiros e líderes; mais de 1,1 milhão de assinantes declarados |
| Diferencial | Relato do mercado atual, com casos nomeados |
| O kit faz e ela não | Referência estruturada e navegável, com fonte e data por dado |
| Trazer | Citar artigos pontuais como evidência de prática. Não serve de fonte para dado estrutural |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://newsletter.pragmaticengineer.com/, consultada em 2026-12-04 (plano pago não verificado na página) |

## Engenharia, arquitetura e fundamentos

### 11. Google Engineering Practices

| Campo | Conteúdo |
|---|---|
| Entrega | Guia de code review em duas partes: de quem revisa e de quem envia a mudança; licença CC BY 3.0 |
| Diferencial | Profundidade e critério claro de aprovação ("a mudança melhora a saúde do código") |
| O kit faz e ela não | Põe o code review na demanda, com gate, RACI e ferramentas |
| Trazer | Reescrever a técnica de code review com `como_aplicar` e checklist inspirados nela, citando a fonte. A licença permite adaptar com atribuição |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://google.github.io/eng-practices/, consultada em 2026-12-04 |

### 12. Thoughtworks Technology Radar

| Campo | Conteúdo |
|---|---|
| Entrega | Retrato semestral e opinativo de técnicas, plataformas, ferramentas e linguagens em quatro anéis (Adopt, Trial, Assess, Caution); volume 35 em novembro de 2026 |
| Diferencial | Opinião clara com justificativa curta por item |
| O kit faz e ela não | Preço, alternativa por categoria e ligação ao fluxo |
| Trazer | O modelo de anel com justificativa. É o centro da spec `criterios-de-recomendacao` (selos e "a evitar"). Citar o volume quando um item do kit usar a avaliação dele como evidência |
| Esforço | G (coberto por `criterios-de-recomendacao`) |
| Já citada no kit | Não (martinfowler.com, do mesmo grupo, sim) |
| Fonte | https://www.thoughtworks.com/radar, consultada em 2026-12-04 |

### 13. martinfowler.com

| Campo | Conteúdo |
|---|---|
| Entrega | Artigos e bliki sobre arquitetura, ágil, refatoração, entrega, microsserviços, dados e testes |
| Diferencial | Profundidade e alertas de quando não usar (por exemplo, a complexidade de CQRS) |
| O kit faz e ela não | Catálogo comparável e ligado a ferramentas |
| Trazer | Já é fonte. Corrigir as notas de CQRS e Event Sourcing com o alerta dele está em `correcoes-da-avaliacao` |
| Esforço | P |
| Já citada no kit | Sim, 7 links |
| Fonte | https://martinfowler.com/, consultada em 2026-12-04 |

### 14. Azure Architecture Center

| Campo | Conteúdo |
|---|---|
| Entrega | Arquiteturas de referência, guias de escolha de tecnologia, árvores de decisão e padrões de nuvem |
| Diferencial | Árvore de decisão por tipo de serviço e arquitetura de referência completa |
| O kit faz e ela não | Agnóstico entre nuvens, com preço comparado entre provedores |
| Trazer | O formato "árvore de decisão" para o Decisor e para categorias. Citar padrões de nuvem já usados |
| Esforço | M |
| Já citada no kit | Sim, 11 links em learn.microsoft.com (inclui outras páginas da documentação) |
| Fonte | https://learn.microsoft.com/en-us/azure/architecture/, consultada em 2026-12-04 |

### 15. AWS Well-Architected Framework

| Campo | Conteúdo |
|---|---|
| Entrega | Seis pilares (excelência operacional, segurança, confiabilidade, eficiência de desempenho, custo, sustentabilidade), lentes por setor e uma ferramenta de revisão gratuita no console |
| Diferencial | Revisão periódica com perguntas por pilar e risco alto marcado |
| O kit faz e ela não | Neutro entre provedores e ligado à demanda |
| Trazer | Os pilares como perguntas-chave agnósticas na raia de arquitetura. Citar como fonte |
| Esforço | M |
| Já citada no kit | Não no domínio principal (builder.aws.com, 2 links) |
| Fonte | https://aws.amazon.com/architecture/well-architected/, consultada em 2026-12-04 |

### 16. microservices.io

| Campo | Conteúdo |
|---|---|
| Entrega | Linguagem de padrões de microsserviços (cerca de 50 padrões); conteúdo premium, consultoria e cursos pagos |
| Diferencial | Padrões encadeados por problema e consequência |
| O kit faz e ela não | Liga o padrão à demanda e à ferramenta |
| Trazer | Já é fonte. O encadeamento "problema, força, padrão resultante" pode inspirar o campo de relações dos padrões |
| Esforço | P |
| Já citada no kit | Sim, 11 links |
| Fonte | https://microservices.io/patterns/, consultada em 2026-12-04 |

### 17. refactoring.guru

| Campo | Conteúdo |
|---|---|
| Entrega | Catálogo de refatorações, code smells e padrões de projeto com código em dez linguagens; livro e curso pagos |
| Diferencial | Exemplo visual e código lado a lado |
| O kit faz e ela não | Liga padrão a decisões e a ferramentas |
| Trazer | Já é fonte. A correção de Singleton e Observer está em `correcoes-da-avaliacao` |
| Esforço | P |
| Já citada no kit | Sim, 22 links |
| Fonte | https://refactoring.guru/, consultada em 2026-12-04 |

### 18. Stripe Docs

| Campo | Conteúdo |
|---|---|
| Entrega | Documentação por caso de uso ("aceitar pagamentos", "vender assinaturas"), início rápido, referência de API, páginas em Markdown e skills para agentes |
| Diferencial | Entrada pelo que a pessoa quer fazer e conteúdo pronto para agente (cada página tem versão `.md`) |
| O kit faz e ela não | Fala de engenharia em geral, não de um produto |
| Trazer | O padrão de página em Markdown para agentes reforça a spec `servidor-mcp`. Citar como exemplo de documentação no fundamento de documentação técnica |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://docs.stripe.com/, consultada em 2026-12-04 |

## Iniciante e aprendizado

### 19. roadmap.sh

| Campo | Conteúdo |
|---|---|
| Entrega | 93 roadmaps (31 por papel, 62 por habilidade), boas práticas, guias, projetos e cursos |
| Diferencial | Caminho visual para iniciante, por papel |
| O kit faz e ela não | Liga o aprendizado ao trabalho real (fluxo, ferramenta, certificação) |
| Trazer | Trilha de fundamentos do iniciante (Git, HTTP, SQL, testes, debug, code review) nas Jornadas, com a ordem de leitura. Citar como fonte das jornadas |
| Esforço | G (porta de entrada do iniciante, sem dono hoje) |
| Já citada no kit | Não (existe a categoria `roadmaps_aprendizado`) |
| Fonte | https://roadmap.sh/, consultada em 2026-12-04 (gratuidade não confirmada na página) |

### 20. MDN Web Docs

| Campo | Conteúdo |
|---|---|
| Entrega | Referência de HTML, CSS, JavaScript e APIs da web, área de aprendizado, compatibilidade de navegador e um servidor MCP; licença Creative Commons |
| Diferencial | Referência canônica e área "aprender desenvolvimento web" |
| O kit faz e ela não | Engenharia além da web, com processo |
| Trazer | Já é fonte. Apontar a área de aprendizado na trilha do iniciante |
| Esforço | P |
| Já citada no kit | Sim, 2 links |
| Fonte | https://developer.mozilla.org/en-US/, consultada em 2026-12-04 (variante da licença não confirmada na página) |

### 21. freeCodeCamp

| Campo | Conteúdo |
|---|---|
| Entrega | Currículo gratuito com projetos e certificados (não verificado: a página voltou vazia) |
| Diferencial | Prática guiada com projeto |
| O kit faz e ela não | Trabalho real de equipe |
| Trazer | Citar na trilha do iniciante depois de conferir |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.freecodecamp.org/, consultada em 2026-12-04 (não verificado) |

### 22. Data Engineering Zoomcamp

| Campo | Conteúdo |
|---|---|
| Entrega | Curso gratuito em sete módulos (contêiner e IaC, orquestração, data warehouse, analytics engineering, plataforma agêntica, batch, streaming); coorte com início em 2027-01-18 ou ritmo livre |
| Diferencial | Projeto prático de ponta a ponta |
| O kit faz e ela não | Demanda de dados com gates, RACI e comparação de ferramentas |
| Trazer | Citar na jornada de dados como curso |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://github.com/DataTalksClub/data-engineering-zoomcamp, consultada em 2026-12-04 |

### 23. Fundamentals of Data Engineering

| Campo | Conteúdo |
|---|---|
| Entrega | Livro sobre o ciclo de vida da engenharia de dados (não verificado: a página respondeu 403) |
| Diferencial | Modelo de ciclo de vida e "correntes subjacentes" (não verificado) |
| O kit faz e ela não | Fluxo operável e ferramentas |
| Trazer | Citar como livro na demanda de dados |
| Esforço | P |
| Já citada no kit | Não verificado |
| Fonte | https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/, consultada em 2026-12-04 (403, não verificado) |

### 24. AI Engineering (Chip Huyen)

| Campo | Conteúdo |
|---|---|
| Entrega | Livro de 2025 sobre construir aplicações sobre modelos de fundação: avaliação, padrões de aplicação, dados |
| Diferencial | Avaliação de modelos com método |
| O kit faz e ela não | Catálogo de modelos com preço e fonte |
| Trazer | Citar nas técnicas de avaliação (evals) e na demanda de IA |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://huyenchip.com/books/, consultada em 2026-12-04 |

## Qualidade e testes

### 25. Ministry of Testing

| Campo | Conteúdo |
|---|---|
| Entrega | Comunidade de qualidade com eventos, cursos sob demanda, certificado de engenharia de qualidade e assinatura (preço não exibido) |
| Diferencial | Prática de teste exploratório e comunidade |
| O kit faz e ela não | Teste ligado à demanda e à ferramenta |
| Trazer | Citar na técnica de teste exploratório e na jornada de QA (lacuna de QA) |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.ministryoftesting.com/, consultada em 2026-12-04 |

### 26. ISTQB CTFL

| Campo | Conteúdo |
|---|---|
| Entrega | Certificação de entrada em teste, versão 4.0, syllabus 4.0.1 para download |
| Diferencial | Vocabulário padrão de teste |
| O kit faz e ela não | Aplicação no fluxo |
| Trazer | Certificação na jornada de QA (`certificacoes-jornadas-competencias`) e glossário como fonte de `glossario-de-engenharia` |
| Esforço | P |
| Já citada no kit | Não verificado |
| Fonte | https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/, consultada em 2026-12-04 |

### 27. Google Testing Blog

| Campo | Conteúdo |
|---|---|
| Entrega | Artigos de teste, com a série "Testing on the Toilet" (114 posts); último post em 2026-10-05 |
| Diferencial | Dicas curtas e acionáveis |
| O kit faz e ela não | Estrutura por demanda |
| Trazer | Citar posts pontuais nas técnicas de teste |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://testing.googleblog.com/, consultada em 2026-12-04 |

## Segurança

### 28. OWASP (Top 10, ASVS, SAMM, LLM Top 10)

| Campo | Conteúdo |
|---|---|
| Entrega | Organização sem fins lucrativos com recursos livres. Top 10 edição 2025; ASVS 5.0.0 de 2025-05-30; SAMM, modelo de maturidade; Top 10 para LLM edição 2025 (há link para uma edição 2026 cujo conteúdo não carregou) |
| Diferencial | Padrões de verificação e maturidade aceitos pelo mercado |
| O kit faz e ela não | Põe o requisito na demanda e na ferramenta |
| Trazer | Já é fonte. ASVS como requisito no design (lacuna de segurança). A nota "LLM Top 10 2026" com a ordem de 2025 é corrigida em `correcoes-da-avaliacao` |
| Esforço | M |
| Já citada no kit | Sim, 32 links (owasp.org, cheatsheetseries, mas) |
| Fonte | https://owasp.org/www-project-top-ten/, https://asvs.owasp.org/, https://owaspsamm.org/, https://genai.owasp.org/llm-top-10/, consultadas em 2026-12-04 (níveis do ASVS e funções do SAMM não confirmados nas páginas) |

### 29. NIST SSDF

| Campo | Conteúdo |
|---|---|
| Entrega | Conjunto de práticas de desenvolvimento seguro, SP 800-218 versão 1.1 |
| Diferencial | Referência regulatória de práticas |
| O kit faz e ela não | Liga a prática à etapa e à ferramenta |
| Trazer | Já é fonte (csrc.nist.gov). Mapear práticas a tarefas da demanda de segurança |
| Esforço | M |
| Já citada no kit | Sim, 13 links em csrc.nist.gov |
| Fonte | https://csrc.nist.gov/projects/ssdf, consultada em 2026-12-04 |

### 30. Microsoft SDL

| Campo | Conteúdo |
|---|---|
| Entrega | Ciclo de desenvolvimento seguro com 10 práticas (lista não exibida na página) |
| Diferencial | Práticas por fase do ciclo |
| O kit faz e ela não | Agnóstico e com ferramentas comparadas |
| Trazer | Citar junto do SSDF na demanda de segurança |
| Esforço | P |
| Já citada no kit | Não verificado |
| Fonte | https://www.microsoft.com/en-us/securityengineering/sdl, consultada em 2026-12-04 |

### 31. Snyk Learn

| Campo | Conteúdo |
|---|---|
| Entrega | Lições interativas gratuitas por vulnerabilidade e linguagem. A página avisa que a plataforma sai do ar depois de 2027-01-15 |
| Diferencial | Aprendizado prático por vulnerabilidade |
| O kit faz e ela não | Continuidade |
| Trazer | Não cadastrar como fonte duradoura. Se alguma nota já a citar, trocar por OWASP Cheat Sheets |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://learn.snyk.io/, consultada em 2026-12-04 |

## Operação, incidente e suporte

### 32. Google SRE Book e SRE Workbook

| Campo | Conteúdo |
|---|---|
| Entrega | Quatro livros listados (SRE 1a e 2a edição, Workbook, Building Secure and Reliable Systems); três com leitura online |
| Diferencial | Profundidade em SLO, orçamento de erro, plantão e post-mortem |
| O kit faz e ela não | Liga SLO e post-mortem à demanda e às ferramentas |
| Trazer | Já é fonte. Base para a matriz de severidade e o modo plantão (lacuna de SRE) |
| Esforço | P |
| Já citada no kit | Sim, 3 links |
| Fonte | https://sre.google/books/, consultada em 2026-12-04 (gratuidade da leitura não declarada na página) |

### 33. PagerDuty Incident Response

| Campo | Conteúdo |
|---|---|
| Entrega | Versão aberta da documentação interna de resposta a incidente: plantão, antes, durante e depois, papéis (comandante, escriba, adjunto), severidade, modelo de post-mortem e treinamento |
| Diferencial | Checklist operacional e modelo de post-mortem prontos |
| O kit faz e ela não | Integração com bug, mudança e ferramentas comparadas |
| Trazer | Citar como fonte; inspirar (sem copiar: "All rights reserved" no rodapé) o modelo de post-mortem e o checklist de plantão em `artefatos-utilizaveis` |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://docs.pagerduty.com/ops-guides/incident-response-guide, consultada em 2026-12-04 (o endereço antigo response.pagerduty.com redireciona para ele) |

### 34. incident.io Guide

| Campo | Conteúdo |
|---|---|
| Entrega | Guia de plantão, severidade, resposta, comunicação interna e com cliente, post-mortem e uso de dados de incidente |
| Diferencial | Comunicação durante o incidente e aprendizado com dados |
| O kit faz e ela não | Neutro entre ferramentas de incidente |
| Trazer | Citar no fluxo de incidente e na lacuna de suporte (comunicado por fase) |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://incident.io/guide, consultada em 2026-12-04 |

### 35. Statuspage

| Campo | Conteúdo |
|---|---|
| Entrega | Ferramenta de página de status. Plano gratuito de página pública (100 assinantes, 25 componentes, dois membros); modelos de incidente só nos planos privados pagos |
| Diferencial | Modelos de comunicado prontos por fase |
| O kit faz e ela não | Compara com alternativas e liga ao fluxo |
| Trazer | Já é ferramenta (`atlassian_statuspage`). As fases de comunicado (investigando, identificado, monitorando, resolvido) viram template agnóstico em `artefatos-utilizaveis`. Preço segue o processo de preços |
| Esforço | P |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://www.atlassian.com/software/statuspage, consultada em 2026-12-04 |

### 36. ITIL

| Campo | Conteúdo |
|---|---|
| Entrega | Framework de gestão de serviços de TI. Versão atual e dono não confirmados na página consultada |
| Diferencial | Vocabulário de mudança, problema e incidente aceito em empresas grandes |
| O kit faz e ela não | Leve e ligado à engenharia |
| Trazer | Citar no glossário (problema contra incidente, mudança padrão) |
| Esforço | P |
| Já citada no kit | Não verificado |
| Fonte | https://www.axelos.com/certifications/itil-service-management, consultada em 2026-12-04 (versão não verificada) |

### 37. Zendesk (blog e materiais)

| Campo | Conteúdo |
|---|---|
| Entrega | Artigos de atendimento, help desk, base de conhecimento e uma seção de ferramentas e modelos |
| Diferencial | Visão do suporte sobre o volume de relatos |
| O kit faz e ela não | Liga o relato ao bug e ao incidente |
| Trazer | Já é ferramenta. Material editorial do fornecedor não vira fonte de técnica; usar só se um artigo for a melhor evidência disponível |
| Esforço | P |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://www.zendesk.com.br/blog/, consultada em 2026-12-04 |

## Dados

### 38. dbt best practices

| Campo | Conteúdo |
|---|---|
| Entrega | Guias "como estruturamos" (5 partes) e "como estilizamos" (6 partes), mais métricas, CDC e materializações |
| Diferencial | Convenção concreta de projeto de transformação |
| O kit faz e ela não | Neutro entre ferramentas |
| Trazer | Citar no guia prático concreto de transformação. Nota abstrata usa só a técnica (camadas de modelagem) |
| Esforço | P |
| Já citada no kit | Sim, 1 link |
| Fonte | https://docs.getdbt.com/best-practices, consultada em 2026-12-04 |

## Design e UX

### 39. GOV.UK Design System

| Campo | Conteúdo |
|---|---|
| Entrega | Estilos, componentes acessíveis e padrões de tarefa comum; Open Government Licence v3.0 |
| Diferencial | Padrão de tarefa com evidência de pesquisa |
| O kit faz e ela não | Processo da demanda |
| Trazer | Citar no fundamento de acessibilidade e nos padrões de interface. Referência para o próprio site do kit |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://design-system.service.gov.uk/, consultada em 2026-12-04 |

### 40. Nielsen Norman Group

| Campo | Conteúdo |
|---|---|
| Entrega | Artigos e vídeos de UX, as 10 heurísticas de usabilidade, cursos, certificação e assinatura anual de US$ 249 (preço visto na página, não entra em `content/data/precos`) |
| Diferencial | Método de teste de usabilidade e heurísticas |
| O kit faz e ela não | Liga a pesquisa à demanda |
| Trazer | Citar nas técnicas de teste de usabilidade e avaliação heurística (ver `lacunas-por-papel/areas/pm.md`) |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.nngroup.com/articles/, consultada em 2026-12-04 |

## Catálogos e comparadores de ferramentas

### 41. CNCF Landscape

| Campo | Conteúdo |
|---|---|
| Entrega | Mapa interativo de projetos e produtos nativos de nuvem, gerado de `landscape.yml`; critério de entrada (cerca de 300 estrelas e encaixe numa categoria existente); dados em Apache-2.0 e o arquivo também em CC BY 4.0 |
| Diferencial | Cobertura ampla com critério de inclusão público e dado aberto |
| O kit faz e ela não | Preço, caso de uso, ligação ao fluxo, opinião |
| Trazer | Usar o `landscape.yml` como fonte de descoberta para `expandir-catalogo-ferramentas` (licença permite com atribuição). Critério de inclusão público inspira o do kit |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://github.com/cncf/landscape, consultada em 2026-12-04 (a página https://landscape.cncf.io/ não renderizou) |

### 42. StackShare

| Campo | Conteúdo |
|---|---|
| Entrega | Stacks de empresas e comparação de ferramentas (não verificado: a página respondeu 429) |
| Diferencial | Stack real por empresa |
| O kit faz e ela não | Stacks com justificativa e preço |
| Trazer | Nada até conferir que o site segue ativo |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://stackshare.io/, consultada em 2026-12-04 (não verificado) |

### 43. AlternativeTo

| Campo | Conteúdo |
|---|---|
| Entrega | Alternativas a aplicativos indicadas pela comunidade, com cerca de 2,8 milhões de opiniões e mais de 166 mil apps; filtros de plataforma e licença |
| Diferencial | Volume e "alternativa a X" como entrada |
| O kit faz e ela não | Critério editorial, preço com fonte, caso de uso |
| Trazer | A entrada "alternativa a X" na página da ferramenta (o kit já tem categoria; falta a pergunta). Não usar avaliação de comunidade como evidência de selo |
| Esforço | M |
| Já citada no kit | Não |
| Fonte | https://alternativeto.net/, consultada em 2026-12-04 |

### 44. G2

| Campo | Conteúdo |
|---|---|
| Entrega | Marketplace de software com avaliações de usuários, categorias, comparação e relatórios Grid |
| Diferencial | Volume de avaliações por categoria |
| O kit faz e ela não | Sem viés de fornecedor pagante, com fonte oficial de preço |
| Trazer | Só como sinal, nunca como critério de selo (registrar em `criterios-de-recomendacao`) |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://www.g2.com/, consultada em 2026-12-04 |

## IA

### 45. Artificial Analysis

| Campo | Conteúdo |
|---|---|
| Entrega | Índice de inteligência (v5.0.2, nove avaliações), velocidade, custo por tarefa e ranking de provedores de API por velocidade, latência e preço; página de metodologia |
| Diferencial | Medição independente e repetida, com metodologia publicada |
| O kit faz e ela não | Liga o modelo ao caso de uso e ao fluxo |
| Trazer | Já é ferramenta. Usar como fonte de benchmark com data na comparação de modelos (lacuna de IA). Confirmar se a licença permite republicar números |
| Esforço | M |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://artificialanalysis.ai/, consultada em 2026-12-04 (TTFT não confirmado na página inicial; licença não verificada) |

### 46. Hugging Face

| Campo | Conteúdo |
|---|---|
| Entrega | Hub com mais de 2 milhões de modelos, 500 mil datasets e 1 milhão de Spaces |
| Diferencial | Cartão de modelo e licença na fonte |
| O kit faz e ela não | Comparação curada por caso de uso |
| Trazer | Já é ferramenta. Já é fonte de licença em `precos:licencas` |
| Esforço | P |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://huggingface.co/, consultada em 2026-12-04 |

### 47. LangChain (docs)

| Campo | Conteúdo |
|---|---|
| Entrega | Frameworks abertos de agente (LangChain, LangGraph, Deep Agents), plataforma de teste e monitoramento e cursos gratuitos |
| Diferencial | Tutoriais de agente executáveis |
| O kit faz e ela não | Neutro entre frameworks |
| Trazer | Já é ferramenta. Cursos citados na jornada de IA |
| Esforço | P |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://docs.langchain.com/, consultada em 2026-12-04 |

### 48. LlamaIndex

| Campo | Conteúdo |
|---|---|
| Entrega | Framework de dados para aplicações com LLM (não verificado: páginas responderam 403) |
| Diferencial | Guias de RAG (não verificado) |
| O kit faz e ela não | Neutro entre frameworks |
| Trazer | Já é ferramenta. Conferir depois |
| Esforço | P |
| Já citada no kit | Sim, como ferramenta |
| Fonte | https://www.llamaindex.ai/ e https://developers.llamaindex.ai/, consultadas em 2026-12-04 (403, não verificado) |

### 49. Claude Cookbooks (Anthropic)

| Campo | Conteúdo |
|---|---|
| Entrega | Notebooks copiáveis: classificação, RAG, resumo, uso de ferramentas, visão, subagentes, cache de prompt, avaliações, custo e latência; licença MIT |
| Diferencial | Código pronto por técnica |
| O kit faz e ela não | Neutro entre provedores |
| Trazer | Citar por notebook nos guias práticos de IA. Licença MIT permite adaptar com atribuição |
| Esforço | P |
| Já citada no kit | Sim, 11 links em anthropic.com e platform.claude.com (outras páginas) |
| Fonte | https://github.com/anthropics/claude-cookbooks, consultada em 2026-12-04 |

### 50. OpenAI Cookbook

| Campo | Conteúdo |
|---|---|
| Entrega | Código de exemplo e tutoriais para a API, em Python; licença MIT |
| Diferencial | Exemplos por tarefa |
| O kit faz e ela não | Neutro entre provedores |
| Trazer | Citar por exemplo nos guias práticos de IA, ao lado do item 49 |
| Esforço | P |
| Já citada no kit | Não |
| Fonte | https://github.com/openai/openai-cookbook, consultada em 2026-12-04 |

## Resumo da verificação

- Abertas e conferidas: 43 de 50.
- Não verificadas (página vazia, 403 ou 429): freeCodeCamp, Fundamentals of Data Engineering, StackShare, LlamaIndex. Conteúdo parcial (corpo não carregou): Atlassian Team Playbook, Atlassian Incident Handbook, ITIL.
- Achado: Snyk Learn sai do ar depois de 2027-01-15, segundo a própria página. Não entra como fonte.
- Achado: o endereço do guia da PagerDuty mudou (redirecionamento 301).

## Oportunidades do "onde o kit perde"

Prioridade por WSJF simplificado: valor para o mantenedor e para quem chega, urgência (quanto a avaliação repetiu), redução de risco de confiança, dividido pelo esforço. Notas de 1 a 5.

| # | Oportunidade | Referências | Valor | Urgência | Risco | Esforço | WSJF | Spec que cobre |
|---|---|---|---|---|---|---|---|---|
| 1 | Uso operacional: checklist, template e "como rodar" | Team Playbook, PagerDuty, incident.io, Statuspage, Lenny's | 5 | 5 | 3 | 3 | 4,3 | `artefatos-utilizaveis` (templates); `experiencia-por-papel` (modo plantão, o que faço agora); `lacunas-por-papel` (técnicas com `como_aplicar`) |
| 2 | Opinião clara: adotar, testar, evitar | Thoughtworks Radar, G2 (como contraexemplo) | 5 | 4 | 5 | 3 | 4,7 | `criterios-de-recomendacao` |
| 3 | Profundidade por prática | Google eng-practices, PagerDuty, Fowler, Azure Architecture Center, Well-Architected | 4 | 4 | 3 | 4 | 2,8 | `lacunas-por-papel` (cada papel aprofunda as técnicas que achou rasas); `correcoes-da-avaliacao` (erros de conteúdo) |
| 4 | Caminho para iniciante | roadmap.sh, MDN, freeCodeCamp | 4 | 3 | 2 | 4 | 2,3 | Parcial: `glossario-de-engenharia` (jargão) e `experiencia-por-papel` (entrada por papel). **Sem dono:** a trilha de fundamentos (Git, HTTP, SQL, testes, debug, code review) e a porta de entrada |
| 5 | Medição independente | Artificial Analysis, Hugging Face | 3 | 3 | 4 | 3 | 3,3 | Parcial: `lacunas-por-papel` (área IA: comparação lado a lado). **Sem dono:** benchmark com data como dado estruturado (análogo a `content/data/precos`) |
| 6 | Cobertura de ferramentas | CNCF Landscape, AlternativeTo, StackShare | 3 | 2 | 2 | 3 | 2,3 | `expandir-catalogo-ferramentas` (existente) com o `landscape.yml` como fonte de descoberta; `lacunas-por-papel` (ferramentas por área) |
| 7 | Preço comparável e honesto | (achado das personas, sem referência que faça melhor) | 5 | 4 | 5 | 3 | 4,7 | `precos-revisao-dos-mecanismos` |
| 8 | Conteúdo publicado sem revisão | (achado das personas) | 4 | 4 | 4 | 2 | 6,0 | `sessao-editorial` |
| 9 | Todas as referências como fonte no catálogo | as 50 | 3 | 2 | 3 | 3 | 2,7 | `referencias-e-concorrentes` (esta) |

Sem dono hoje, para o dono decidir se abre spec:

1. **Trilha do iniciante:** porta de entrada e trilha de fundamentos, com roadmap.sh, MDN e freeCodeCamp como fontes. Candidata a spec `trilha-do-iniciante`.
2. **Benchmark como dado:** modelo de dado para benchmark com fonte, data, metodologia e licença de republicação, como `content/data/precos` faz para preço. Candidata a spec `benchmarks-com-fonte`.
3. **Entrada "alternativa a X"** na página da ferramenta (AlternativeTo). Pequena; pode entrar em `experiencia-por-papel` ou em `criterios-de-recomendacao` se o dono preferir.

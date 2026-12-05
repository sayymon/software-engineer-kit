# Pesquisa: cargos de mercado em engenharia de software e tecnologia

Data da pesquisa: 2026-12-05. Todas as datas de acesso abaixo são 2026-12-05, salvo indicação.

## 1. Resumo

**O que foi pesquisado.** Títulos de cargo usados em vagas e escadas de carreira de tecnologia, no Brasil e fora dele, agrupados por trilha, com níveis de senioridade, escopo de impacto, papéis do kit que cada cargo exerce e as empresas que publicam escada de carreira com aquele cargo. Também os formatos de processo seletivo que as próprias empresas descrevem e os títulos oficiais da CBO.

**Fontes primárias lidas.** Handbook da GitLab (job families e páginas de contratação), Dropbox Engineering Career Framework, Etsy Engineering Career Ladder, Monzo (frameworks em PDF), CircleCI (posts do blog), StaffEng, Spotify Engineering (post de 2016), Nubank Engineering (post de 2025), Kovi (repositório público no GitHub), Shopify Engineering, Meta Careers, Amazon (aboutamazon.com), Scrum Guide 2020, Scaled Agile Framework, Stack Overflow Developer Survey 2025, CBO 2002 (arquivos CSV oficiais do Ministério do Trabalho e Emprego), Robert Half Guia Salarial (página de tecnologia) e Michael Page Guia Salarial 2026 Tecnologia.

**Limitações.**

- Nenhuma escada pública foi encontrada para Stripe, Shopify (só processo seletivo), Mercado Livre e Google. Ver seção 6.
- O índice progression.fyi hoje redireciona para outro domínio (careerminds.com) e não serviu como índice.
- A página "How we hire" do Google não expôs o conteúdo das etapas na leitura automática. O processo do Google fica como não verificado.
- O Stack Overflow Developer Survey não separa o Brasil na página de metodologia. Os percentuais citados são globais.
- Os níveis de uma empresa não são equivalentes aos de outra. "Senior" na GitLab, IC4 na Dropbox e L4 na Kovi não significam o mesmo escopo. A tabela usa a escada mais comum como referência e cita a fonte de cada nível.
- A pesquisa registra títulos e escopo. Faixas salariais ficaram fora de propósito (as fontes salariais foram usadas só para confirmar títulos usados no Brasil).

## 2. Cargos por trilha

### Legenda de fontes

Cada linha cita fontes por código. URLs e datas na seção 3 e na lista abaixo.

| Código | Fonte | URL |
|---|---|---|
| GL | GitLab, job families (índice) | https://handbook.gitlab.com/job-families/ |
| GL-ENG | GitLab, job families de engenharia | https://handbook.gitlab.com/job-families/engineering/ |
| GL-CF | GitLab, Engineering Career Framework | https://handbook.gitlab.com/handbook/engineering/careers/matrix/ |
| DBX | Dropbox Engineering Career Framework | https://dropbox.github.io/dbx-career-framework/ |
| ETSY | Etsy Engineering Career Ladder | https://etsy.github.io/Etsy-Engineering-Career-Ladder/ |
| MZ | Monzo, Engineering Progression Framework v4.0 (atualizado em 2025-02-13) | https://monzo.com/documents/engineering-progression-framework-v4-0.pdf |
| MZ-EM | Monzo, Engineering Manager Progression Framework v2.0 | https://monzo.com/documents/engineering-manager-framework-v2-0.pdf |
| CCI | CircleCI, "Why we re-designed our engineering career paths" (2018-12-11) | https://circleci.com/blog/why-we-re-designed-our-engineering-career-paths-at-circleci/ |
| SE | StaffEng, Staff archetypes | https://staffeng.com/guides/staff-archetypes/ |
| NU | Nubank Engineering, meetup sobre carreira (2025-06-25) | https://building.nu.com/meetup-platform-architecture-career-growth/ |
| KOVI | Kovi, Career Ladder (repositório público) | https://github.com/kovihq/CareerLadder |
| SPOT | Spotify Engineering, "Spotify Technology Career Steps" (2016-02-15) | https://engineering.atspotify.com/2016/2/spotify-technology-career-steps |
| SG | Scrum Guide 2020 | https://www.scrumguides.org/scrum-guide.html |
| SAFE | SAFe, Release Train Engineer | https://framework.scaledagile.com/release-train-engineer/ |
| SO | Stack Overflow Developer Survey 2025, tipo de desenvolvedor | https://survey.stackoverflow.co/2025/developers |
| CBO | CBO 2002, arquivos oficiais do MTE (ocupação e sinônimos) | https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads |
| RH | Robert Half, Guia Salarial Tecnologia (edição 2027 na página) | https://www.roberthalf.com/br/pt/insights/guia-salarial/tecnologia |
| MP | Michael Page, Guia Salarial 2026 Tecnologia (PDF hospedado pelo Sindpd, não pela Michael Page) | https://sindpd.org.br/wp-content/uploads/2026/06/guia-salarial-2026-tecnologia-michael-page-brasil.pdf |

Os caminhos de job family da GitLab citados na tabela ficam sob `https://handbook.gitlab.com/job-description-library/`.

### 2.1 Individual contributor de engenharia

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| estagiario_de_engenharia | Estagiário de engenharia de software | Software Engineering Intern | estágio | Aprende o ofício com tarefas guiadas dentro de um time. | dev | GL-ENG (`engineering/software-engineer-intern/`), GL-CF (Intern) |
| engenheiro_de_software | Engenheiro(a) de software, desenvolvedor(a) | Software Engineer, Developer | júnior (associate, I), pleno (intermediate, II), sênior | Projeta, implementa, testa e opera software. Júnior trabalha no escopo do time com orientação específica; pleno com orientação de alto nível; sênior entrega impacto contínuo em um time ou sistema e começa a influenciar outros times. | dev | DBX (IC1 a IC4), GL-CF (Associate, Intermediate, Senior), ETSY (Engineer I, II, Senior), MZ (Associate, Engineer I a III, Senior), KOVI (L2 Junior, L3 Pleno, L4 Senior), CBO 2124-05 |
| engenheiro_backend | Desenvolvedor(a) back-end | Backend Engineer | associate, intermediate, senior, staff | Desenvolve serviços, APIs e lógica de servidor. | dev | GL-ENG (`engineering/development/backend/`), SO (14,2% "Developer, back-end") |
| engenheiro_frontend | Desenvolvedor(a) front-end | Frontend Engineer | associate, intermediate, senior, staff | Desenvolve a interface web e a experiência no navegador. | dev, designer (apoio) | GL-ENG (`engineering/development/frontend/`), SO (4,3%) |
| engenheiro_fullstack | Desenvolvedor(a) full stack | Fullstack Engineer | associate, intermediate | Atua de ponta a ponta, do front-end ao back-end. | dev | GL-ENG (`engineering/development/fullstack/`), SO (27%, maior grupo) |
| engenheiro_mobile | Desenvolvedor(a) mobile | Mobile Developer, Mobile Engineer | júnior a sênior (não verificado em escada pública) | Desenvolve aplicativos para iOS e Android. | dev | SO (3%). Escada específica: não verificado |
| engenheiro_embarcados | Desenvolvedor(a) de sistemas embarcados | Embedded Software Engineer | júnior a sênior (não verificado em escada pública) | Desenvolve software para dispositivos e hardware. | dev | SO (2,8%), CBO 2122-10 e 2122-15 (engenharia de computação) |
| desenvolvedor_desktop_corporativo | Desenvolvedor(a) de aplicações corporativas e desktop | Desktop or Enterprise Applications Developer | júnior a sênior | Desenvolve e sustenta sistemas corporativos e aplicações desktop. | dev | SO (4,3%), CBO 3171-10 (técnico) e 2124-05 |
| desenvolvedor_de_jogos | Desenvolvedor(a) de jogos | Game Developer | júnior a sênior | Desenvolve jogos e computação gráfica. | dev | SO (0,9%), CBO 3171-20 (sinônimo "Desenvolvedor de jogos") |
| staff_engineer | Engenheiro(a) staff | Staff Engineer | staff, senior staff | Multiplicador técnico de um ou mais times: lidera problemas complexos e pouco definidos, define direção técnica de um domínio. StaffEng descreve quatro arquétipos: Tech Lead, Architect, Solver e Right Hand. | dev, tech_lead, arquiteto | SE, DBX (IC5), GL-CF (Staff, Senior Staff), ETSY (Staff I e II, Senior Staff), MZ (Staff L60, Senior Staff L70), NU (staff, senior staff) |
| principal_engineer | Engenheiro(a) principal | Principal Engineer | principal, senior principal | Define visão técnica entre departamentos para os problemas mais difíceis; faz escolhas sem resposta única com efeito amplo na organização. | arquiteto, tech_lead | DBX (IC6, IC7 Senior Principal), GL-ENG (`engineering/engineering-management/`), ETSY (Principal), MZ (L80), NU, CCI (E6), KOVI |
| distinguished_engineer | Engenheiro(a) distinto(a) | Distinguished Engineer | distinguished, senior distinguished | Referência técnica da empresa inteira e do setor, com impacto de vários anos. | arquiteto | GL-ENG (Distinguished, Senior Distinguished), MZ (L90), NU |
| engineering_fellow | Fellow de engenharia | Engineering Fellow | fellow | Topo da trilha técnica: define rumo técnico da empresa e representa a empresa externamente. | arquiteto | GL-ENG (`engineering/fellow/`) |
| arquiteto_de_software | Arquiteto(a) de software ou de soluções | Software Architect, Solutions Architect | pleno, sênior (muitas empresas trocaram o título por staff ou principal) | Cuida da saúde técnica de um domínio crítico e das decisões de arquitetura e integração. StaffEng nota que o título "Architect" ficou menos comum. | arquiteto | SO (6,1% "Architect, software or solutions"), CBO 2124-25 (Arquiteto de soluções de TI; sinônimo "Arquiteto de sistemas de TI"), SE, MP ("Arquiteto de Sistemas") |
| tech_lead | Líder técnico(a), tech lead | Tech Lead | papel exercido a partir de sênior ou staff | Define a direção técnica e a execução de um time, delegando e destravando. Em várias escadas é papel, não nível. | tech_lead, dev | SE (arquétipo Tech Lead), DBX (IC3 "may be a technical lead"), NU ("lead" entre senior e staff), MZ (diz que sênior e tech lead não são a mesma coisa) |

### 2.2 Gestão de engenharia

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| tech_lead_manager | Líder técnico com gestão de pessoas | Tech Lead Manager (TLM) | transição | Acumula liderança técnica e gestão de pessoas de um time pequeno. | tech_lead, gerente_de_engenharia | SE (citado como papel da trilha de gestão) |
| coordenador_de_desenvolvimento | Coordenador(a) de desenvolvimento ou de tecnologia | Engineering Supervisor (equivalente aproximado a Engineering Manager) | coordenador | Coordena um ou mais times de desenvolvimento. Título comum no Brasil; nas escadas internacionais corresponde ao primeiro nível de gestão. | gerente_de_engenharia | CBO 1425-10 (sinônimo "Coordenador de desenvolvimento de TI"), MP ("Supervisor / Coordenador de Tecnologia") |
| engineering_manager | Gerente de engenharia | Engineering Manager | manager | Responde pelos resultados técnicos e de entrega de 1 a 2 times e pelo desenvolvimento das pessoas. | gerente_de_engenharia | DBX (M3, M4), GL-ENG (`engineering/development/management/engineering-manager/`), MZ-EM (Level 50), CBO 1425-10 (Gerente de desenvolvimento de sistemas), MP |
| senior_engineering_manager | Gerente de engenharia sênior | Senior Engineering Manager | senior manager | Lidera uma área de 2 a 4 times, normalmente com gestores abaixo. | gerente_de_engenharia | DBX (M5), GL-ENG (Senior Manager, Engineering), MZ-EM (Level 60) |
| head_de_engenharia | Head de engenharia | Head of Engineering | head | Lidera a engenharia de uma unidade ou de uma empresa menor. Título usado em vagas no Brasil; não aparece como nível nas escadas públicas lidas. | gerente_de_engenharia | não verificado |
| diretor_de_engenharia | Diretor(a) de engenharia | Engineering Director, Director of Engineering | director, senior director | Lidera uma organização de vários times e gestores; responde por estratégia, orçamento e talentos do grupo. | gerente_de_engenharia, stakeholder | DBX (M6, M7), GL-ENG (Director, Senior Director), MZ-EM (Level 70 e 80), MP ("Diretor de Engenharia de Software"), KOVI |
| vp_de_engenharia | VP de engenharia | VP of Engineering | VP, EVP | Responde por uma organização de engenharia grande e materialmente importante. | stakeholder, gerente_de_engenharia | GL-ENG (VP of Development, Executive VP of Engineering), MZ-EM (Level 90, em construção), KOVI |
| cto | Diretor(a) de tecnologia, CTO | Chief Technology Officer | C-level | Responde pela tecnologia da empresa e pela estratégia técnica no nível executivo. | stakeholder | MZ-EM (Level 100), RH (CTO), KOVI, CBO 1236-05 (sinônimo "Diretor de tecnologia") |
| cio | Diretor(a) de tecnologia da informação, CIO | Chief Information Officer | C-level | Responde por TI corporativa, sistemas internos e infraestrutura do negócio. | stakeholder | CBO 1236-05 (Diretor de tecnologia da informação), RH (CIO), MP ("Diretor de Tecnologia (CIO)") |

### 2.3 Qualidade

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| analista_de_testes | Analista de testes, analista de QA | QA Analyst, Tester | júnior, pleno, sênior | Planeja e executa testes, registra defeitos com evidência. | qa | CBO 2124-30 (Analista de testes de TI; sinônimos "Analista de qualidade de TI" e "Analista de testes automatizados de TI"), SO (0,8% "Developer, QA or test") |
| quality_engineer | Engenheiro(a) de qualidade | Quality Engineer (QE) | IC2 a IC5 (staff) | Define estratégia de qualidade e testes de um produto ou sistema. | qa | DBX (QE IC2 a IC5) |
| sdet | Engenheiro(a) de software em teste, SDET | Software Development Engineer in Test, Software Engineer in Test | IC2 a IC5; intermediate, senior, staff | Escreve código de automação de testes e ferramentas de qualidade. A GitLab registra, em 2026-05-22, a transição do título SET para "Backend Engineer, Quality". | qa, dev | DBX (SDET IC2 a IC5), GL-ENG (`engineering/software-engineer-in-test/`), GL-CF |
| gerente_de_qualidade | Gerente de qualidade de software | Quality Engineering Manager | gerente | Lidera times de qualidade e a política de testes. | qa, gerente_de_engenharia | MP ("Gerente de Qualidade de Software") |

### 2.4 Dados

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| engenheiro_de_dados | Engenheiro(a) de dados | Data Engineer | júnior, intermediate, senior, staff, principal | Constrói e opera pipelines, modelos e plataformas de dados. | engenheiro_de_dados | DBX (DE IC1 a IC5), GL (`marketing/enterprise-data/data-engineer/`), SO (1,7%), KOVI |
| analytics_engineer | Engenheiro(a) de analytics | Analytics Engineer | associate, intermediate, senior, staff, principal | Modela dados para consumo analítico, entre a engenharia de dados e a análise. | engenheiro_de_dados | GL (`marketing/enterprise-data/analytics-engineer/`) |
| analista_de_dados | Analista de dados, analista de BI | Data Analyst, BI Analyst | estágio, júnior, intermediate, senior, staff | Responde perguntas de negócio com dados, painéis e relatórios. | engenheiro_de_dados, pm (apoio) | GL (`marketing/enterprise-data/data-analyst/`), SO (0,9%), RH ("Analista de dados e BI"), KOVI |
| cientista_de_dados | Cientista de dados | Data Scientist | intermediate, senior, staff, principal | Usa estatística e modelos para prever, explicar e otimizar. | engenheiro_de_dados, engenheiro_de_ia | GL (`marketing/enterprise-data/data-science/`), SO (1,2%), CBO 2112-20 (Cientista de dados), KOVI |
| arquiteto_de_dados | Arquiteto(a) de dados | Data Architect | intermediate, senior, staff, principal, distinguished | Define modelos, padrões e arquitetura de dados da empresa. | engenheiro_de_dados, arquiteto | GL (`marketing/enterprise-data/data-architect/`) |
| analista_de_produto_dados | Analista de produto | Product Analyst | intermediate, senior, staff; manager | Mede uso e impacto do produto e apoia decisões de produto. | pm, engenheiro_de_dados | GL (`product/product-analyst/`) |
| dba | Administrador(a) de banco de dados, DBA | Database Administrator, Database Engineer | júnior a sênior | Administra, ajusta e protege bancos de dados. | engenheiro_de_dados, sre | CBO 2123-05 (sinônimo "DBA"), GL-ENG (`engineering/database-engineer/`), SO (0,4%) |
| gerente_de_dados | Gerente de dados, de engenharia de dados ou de data science | Data Engineering Manager, Data Science Manager | gerente, diretor | Lidera times de dados. | engenheiro_de_dados, gerente_de_engenharia | RH (Gerente de Dados), MP (Gerente de Engenharia de Dados, Gerente de Data Science, Diretor de Dados), GL (`marketing/enterprise-data/manager-data/`) |

### 2.5 Infraestrutura, plataforma, SRE e DevOps

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| sre | Engenheiro(a) de confiabilidade, SRE | Site Reliability Engineer, Reliability Engineer | associate, intermediate, senior, staff, principal, senior principal | Garante disponibilidade, desempenho e resposta a incidentes com engenharia (SLOs, automação, plantão). | sre | DBX (Reliability Engineer IC1 a IC7), GL-ENG (`engineering/infrastructure/site-reliability-engineer/`), SO (0,1%) |
| dbre | Engenheiro(a) de confiabilidade de banco de dados | Database Reliability Engineer (DBRE) | intermediate, senior, staff | SRE especializado em bancos de dados. | sre, engenheiro_de_dados | GL-ENG (`engineering/infrastructure/database-reliability-engineer/`) |
| engenheiro_devops | Engenheiro(a) DevOps | DevOps Engineer | júnior a sênior (não verificado em escada pública) | Automatiza build, entrega, infraestrutura como código e operação. | devops | SO (2,3% "DevOps engineer or professional"). Escada específica: não verificado |
| engenheiro_de_cloud | Engenheiro(a) de cloud, de infraestrutura cloud | Cloud Infrastructure Engineer, Cloud Native Engineer | júnior a sênior | Projeta e opera infraestrutura em nuvem e contêineres. | devops, sre | SO (1% "Cloud infrastructure engineer"), GL-ENG (`engineering/cloud-native-engineer/`) |
| engenheiro_de_plataforma | Engenheiro(a) de plataforma | Platform Engineer | júnior a staff | Constrói a plataforma interna (ferramentas, ambientes, caminhos padrão) usada pelos times de produto. | devops, sre | não verificado em escada pública (a GitLab agrupa esse trabalho em "Engineering Infrastructure Roles" e nas especializações de SRE) |
| engenheiro_de_monitoramento | Engenheiro(a) de monitoramento e observabilidade | Monitoring Engineer | não detalhado | Cuida de métricas, logs, alertas e observabilidade. | sre | GL-ENG (`engineering/monitoring-engineer/`, `engineering/monitoring-manager/`) |
| administrador_de_sistemas | Administrador(a) de sistemas, analista de infraestrutura | System Administrator | júnior a sênior | Administra servidores, sistemas operacionais e serviços. | devops, sre | CBO 2123-15, CBO 2124-10 (sinônimo "Analista de infraestrutura"), SO (1%) |
| administrador_de_redes | Administrador(a) ou analista de redes | Network Administrator, Network Engineer | júnior a sênior | Projeta e opera redes e comunicação de dados. | devops | CBO 2123-10, CBO 2124-10 |
| gerente_de_infraestrutura | Gerente ou coordenador(a) de infraestrutura | Infrastructure Manager | coordenador, gerente, diretor | Lidera times de infraestrutura e operação. | gerente_de_engenharia, sre | CBO 1425-05 (sinônimo "Coordenador de infraestrutura de TI"), RH (Gerente de Infraestrutura; "Coordenador de infraestrutura"), MP (Diretor de Infraestrutura), GL-ENG (`engineering/infrastructure/engineering-management/`) |

### 2.6 Segurança

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| engenheiro_de_seguranca | Engenheiro(a) de segurança | Security Engineer | associate, intermediate, senior, staff, principal, distinguished | Protege produtos e infraestrutura. A GitLab lista especialidades: Application Security, Product Security, Detection Engineering, SIRT, Trust & Safety, Security Assurance, Security Architect. | seguranca | DBX (SE IC2 a IC6), GL (`security/security-engineer/`), SO (1,1%) |
| engenheiro_de_appsec | Engenheiro(a) de segurança de aplicações | Application Security Engineer | intermediate, senior, staff; manager, senior manager | Revisa código e arquitetura, trata vulnerabilidades e treina times em desenvolvimento seguro. | seguranca, dev (apoio) | GL (`security/application-security/`) |
| analista_de_seguranca | Analista de segurança da informação | Security Analyst, Information Security Analyst | analyst, senior, staff | Opera controles, monitora eventos, conformidade e antiabuso. | seguranca | CBO 2123-20 (Administrador em segurança da informação; sinônimos "Analista em segurança da informação" e "Especialista em segurança da informação"), GL (`security/security-analyst/`), RH |
| red_team | Engenheiro(a) de red team | Red Team Engineer | intermediate, senior, staff, principal; manager | Simula ataques reais para testar defesas. | seguranca | GL (`security/red-team/`) |
| resposta_a_incidentes_seguranca | Engenheiro(a) de resposta a incidentes de segurança | Security Incident Response Engineer (SIRT) | não detalhado | Detecta, investiga e contém incidentes de segurança. | seguranca, sre | GL (`security/security-incident-response-team/`) |
| pesquisador_de_vulnerabilidades | Pesquisador(a) de vulnerabilidades | Vulnerability Research Engineer, Security Research Engineer | não detalhado | Pesquisa falhas novas e técnicas de exploração. | seguranca | GL-ENG (`engineering/vulnerability-research-engineer/`), GL (`security/security-research/`) |
| seguranca_de_ia | Especialista em segurança de IA | AI Security | director, senior director (na GitLab) | Trata riscos de segurança específicos de sistemas com IA. | seguranca, engenheiro_de_ia | GL (`security/ai-security/`) |
| grc_seguranca | Analista de governança, risco e conformidade em segurança | Security Assurance, Security GRC | analyst a staff | Cuida de conformidade, auditorias e gestão de riscos de segurança. | seguranca | GL (`security/security-assurance-job-family/`), RH ("segurança da informação e de GRC de TI") |
| gerente_de_seguranca | Gerente ou coordenador(a) de segurança da informação | Security Manager, Director of Security | coordenador, gerente, sênior, diretor, VP | Lidera times e programa de segurança. | seguranca, gerente_de_engenharia | CBO 1425-25 (sinônimos "Coordenador de segurança da informação", "Gerente de cyber security"), GL (`security/security-leadership/`), RH, MP |
| ciso | Diretor(a) de segurança da informação, CISO | Chief Information Security Officer, CSO | C-level | Responde pela segurança da empresa no nível executivo. | stakeholder, seguranca | GL (seção "Chief Information Security Officer"), RH (CSO), MP (Diretor de Segurança da Informação) |

### 2.7 Produto

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| product_manager | Gerente de produto, PM | Product Manager | PM, senior, staff, principal | Define problema, público, métricas e prioridade; decide o quê e por quê. | pm | GL (`product/product-manager/`), SO (0,4%), MP, RH |
| product_owner | Product Owner | Product Owner | papel (não é escada própria nas fontes lidas) | No Scrum, é responsável por maximizar o valor do produto resultante do trabalho do time. No Brasil aparece como cargo. | pm | SG ("accountable for maximizing the value of the product"), MP (Product Owner) |
| group_product_manager | Gerente de grupo de produto | Group Product Manager (GPM) | GPM, senior GPM | Lidera vários PMs e uma área de produto. | pm, stakeholder | GL (`product/product-management-leadership/`) |
| diretor_de_produto | Diretor(a) de produto | Director of Product Management | director, senior director | Responde pela estratégia de produto de uma linha ou seção. | stakeholder, pm | GL (`product/product-management-leadership/`), MP (Diretor de Produtos) |
| cpo | Diretor(a) executivo(a) de produto, CPO | Chief Product Officer | C-level | Responde por produto, design e pesquisa no nível executivo. | stakeholder | GL (`product/chief-product-officer/`) |
| technical_program_manager | Gerente de programas técnicos, TPM | Technical Program Manager | IC1 a IC6; entry a distinguished; trilha de gestão | Coordena programas técnicos entre times, com dependências, riscos e cronograma. | rte, tech_lead | DBX (TPM IC1 a IC6), GL-ENG (`engineering/technical-program-management/`), CBO 1425-20 (sinônimo "Gerente de programas de TI") |
| gerente_de_projetos_ti | Gerente de projetos de TI | IT Project Manager | coordenador, gerente | Planeja e controla projetos (escopo, prazo, custo). | rte, pm | CBO 1425-20, SO (0,7% "Project manager"), MP (Gerente de Projetos (PMP), Diretor de Projetos) |

### 2.8 Design e conteúdo técnico

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| product_designer | Designer de produto, UX/UI designer | Product Designer | intermediate, senior, staff, principal, distinguished | Desenha jornadas e interfaces, valida com usuários e colabora com PM e engenharia. | designer | GL (`product/product-designer/`), SO (0,3% "UX, Research Ops or UI design professional") |
| designer_de_design_system | Designer de design system | Product Designer, Design System | não detalhado | Mantém componentes, padrões e diretrizes de interface. | designer, dev (apoio) | GL (`product/product-designer-design-system/`) |
| pesquisador_ux | Pesquisador(a) de UX | UX Researcher | intermediate, senior, staff, principal | Planeja e conduz pesquisa com usuários e traduz achados em decisões. | designer, pm | GL (`product/ux-researcher/`) |
| research_ops | Especialista em operações de pesquisa | UX Research Operations Specialist | não detalhado | Viabiliza recrutamento, ferramentas e governança da pesquisa. | designer | GL (`product/ux-research-operations-specialist/`) |
| service_designer | Designer de serviço | Service Designer | não detalhado | Desenha o serviço de ponta a ponta, incluindo bastidores. | designer | GL (`product/service-designer/`) |
| arquiteto_ux | Arquiteto(a) de UX | UX Architect | UX Architect, senior, staff | Cuida da coerência estrutural da experiência entre áreas do produto. | designer, arquiteto | GL (`product/ux-architect/`) |
| engenheiro_de_acessibilidade | Engenheiro(a) de acessibilidade | Accessibility Engineer | não detalhado | Garante conformidade e boas práticas de acessibilidade. | designer, dev, qa | GL (`product/accessibility-engineer/`) |
| redator_tecnico | Redator(a) técnico(a) | Technical Writer | intermediate, senior, staff, principal; manager | Escreve e mantém documentação de produto e técnica. | dev (apoio), suporte | GL (`product/technical-writer/`, `product/technical-writing-manager/`) |
| gerente_de_design | Gerente de design de produto | Product Design Manager | manager, senior manager, director, senior director | Lidera designers e a qualidade de design de uma área. | designer, gerente_de_engenharia | GL (`product/product-design-management/`) |

### 2.9 IA e aprendizado de máquina

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| engenheiro_de_ml | Engenheiro(a) de machine learning | Machine Learning Engineer | associate, intermediate, senior, staff; IC1 a IC5 | Leva modelos para produção: treino, avaliação, servir e monitorar. | engenheiro_de_ia | DBX (MLE IC1 a IC5), GL-ENG (`engineering/development/data-science/machine-learning/`) |
| engenheiro_de_ia | Engenheiro(a) de IA | AI Engineer, AI/ML Engineer | júnior a sênior (não verificado em escada pública) | Constrói aplicações e agentes sobre modelos de IA, com avaliação, custo e observabilidade. | engenheiro_de_ia | SO (1,4% "AI/ML engineer"), MP ("Especialista em IA"). Escada específica: não verificado |
| desenvolvedor_de_aplicacoes_ia | Desenvolvedor(a) de aplicações de IA | AI Apps Developer | não detalhado | Integra modelos em produtos. Categoria nova do survey 2025. | engenheiro_de_ia, dev | SO (0,5% "Developer, AI apps or physical AI") |
| cientista_aplicado | Cientista aplicado(a), pesquisador(a) de IA | Applied Scientist, Research Scientist | não detalhado | Pesquisa e adapta métodos de ML para problemas do produto. | engenheiro_de_ia | SO (0,6% "Applied scientist") |
| gerente_de_ia | Gerente de IA ou de engenharia de ML | AI Manager, Engineering Manager, Machine Learning | gerente | Lidera times de ML ou IA. | engenheiro_de_ia, gerente_de_engenharia | GL-ENG (Engineering Manager Machine Learning), MP (Gerente de IA) |

### 2.10 Suporte e sucesso técnico

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| analista_de_service_desk | Analista de service desk, técnico(a) de suporte | Service Desk Analyst, IT Support Technician | júnior a sênior | Atende usuários internos, registra e resolve chamados de primeiro nível. | suporte | CBO 3172-10 (sinônimos "Analista de service desk", "Técnico de suporte de TI") |
| representante_de_suporte | Representante de atendimento ao cliente | Customer Support Representative | entrada | Primeiro contato com o cliente, triagem e encaminhamento. | suporte | GL-ENG (`engineering/support-engineer/`, nível Customer Support Representative) |
| engenheiro_de_suporte | Engenheiro(a) de suporte, analista de suporte | Support Engineer | associate, intermediate, senior, staff | Resolve problemas técnicos de clientes, reproduz falhas e leva evidência à engenharia. | suporte | GL-ENG (`engineering/support-engineer/`), CBO 2124-20 (Analista de suporte computacional), SO (0,5%) |
| support_readiness | Especialista em prontidão de suporte | Support Readiness Specialist | não detalhado | Prepara ferramentas, processos e conhecimento do time de suporte. | suporte | GL-ENG (`engineering/support-readiness-specialist/`) |
| gerente_de_suporte | Gerente ou coordenador(a) de suporte | Support Engineering Manager, Director of Support | manager, senior manager, director, VP | Lidera times de suporte, SLAs e capacidade. | suporte, gerente_de_engenharia | GL-ENG (`engineering/support-management/`), CBO 1425-30 (sinônimo "Coordenador de suporte técnico de TI") |

### 2.11 Agilidade

| id sugerido | Nome pt-BR | Nome en | Níveis usuais | Descrição e escopo | Papéis do kit | Fontes |
|---|---|---|---|---|---|---|
| scrum_master | Scrum Master | Scrum Master | papel; no mercado, júnior a sênior (não verificado em escada pública) | No Scrum, é responsável por estabelecer o Scrum como definido no guia, ajudando o time e a organização. | rte (apoio), tech_lead | SG ("accountable for establishing Scrum as defined in the Scrum Guide") |
| agile_coach | Agile coach | Agile Coach | não verificado | Apoia times e lideranças na adoção de práticas ágeis em mais de um time. | rte | não verificado (nenhuma escada pública lida descreve o cargo) |
| rte | Release Train Engineer | Release Train Engineer (RTE) | papel do SAFe | Líder servidor e coach do Agile Release Train: facilita PI Planning, apoia a execução do PI e otimiza fluxo. | rte | SAFE ("servant leader and ART coach") |

### 2.12 Contagem

Total: 84 linhas de cargo nas tabelas acima, sendo 15 de IC de engenharia, 9 de gestão de engenharia, 4 de qualidade, 8 de dados, 9 de infraestrutura, 10 de segurança, 7 de produto, 9 de design e conteúdo, 5 de IA, 5 de suporte e 3 de agilidade. Destes, 7 ficam sem escada pública nem fonte primária de níveis (marcados como "não verificado"): mobile, DevOps, plataforma, engenheiro de IA, head de engenharia, Scrum Master como cargo com níveis e agile coach.

## 3. Escadas de carreira públicas por empresa

| Empresa | URL | Acesso | Cargos e níveis que usa |
|---|---|---|---|
| GitLab | https://handbook.gitlab.com/job-families/ e https://handbook.gitlab.com/handbook/engineering/careers/matrix/ | 2026-12-05 | Trilha técnica: Intern, Associate, Intermediate, Senior, Staff, Senior Staff, Principal, Distinguished, Senior Distinguished, Fellow. Gestão: Engineering Manager, Senior Manager, Director, Senior Director, VP, Executive VP of Engineering. Job families de backend, frontend, fullstack, SRE, DBRE, Software Engineer in Test, ML Engineer, Support, TPM, segurança (Security Engineer até Distinguished, AppSec, Red Team, Security Analyst, Security Leadership até VP), produto (PM até Principal, GPM, Director, Senior Director, CPO), design (Product Designer até Distinguished, UX Researcher, Technical Writer, Product Design Manager até Senior Director) e dados (Data Engineer, Analytics Engineer, Data Analyst, Data Scientist, Data Architect). |
| Dropbox | https://dropbox.github.io/dbx-career-framework/ | 2026-12-05 | IC1 a IC4 Software Engineer, IC5 Staff, IC6 Principal, IC7 Senior Principal. Trilhas: SWE, Quality Engineer, SDET, Reliability Engineer, Machine Learning Engineer, Data Engineer, Security Engineer, Technical Program Manager. Gestão: M3 e M4 Engineering Manager, M5 Senior Engineering Manager, M6 Engineering Director, M7 Senior Engineering Director. Escopo descrito por nível (IC1 "within the scope of my team with specific guidance", IC4 impacto contínuo em um time e início de influência entre times). |
| Etsy | https://etsy.github.io/Etsy-Engineering-Career-Ladder/ | 2026-12-05 | Engineer I, Engineer II, Senior Engineer (I e II), Staff Engineer (I e II), Senior Staff Engineer, Principal Engineer. |
| Monzo | https://monzo.com/documents/engineering-progression-framework-v4-0.pdf (v4.0, atualizado em 2025-02-13) e https://monzo.com/documents/engineering-manager-framework-v2-0.pdf | 2026-12-05 | Associate Software Engineer (L10), Engineer I (L20), II (L30), III (L40), Senior (L50), Staff (L60), Senior Staff (L70), Principal (L80), Distinguished (L90). Gestão: Engineering Manager (L50), Senior EM (L60), Engineering Director (L70), Senior Engineering Director (L80), VP of Engineering (L90), CTO (L100). Há também framework de dados (data-progression-framework-v2-0.pdf, não lido). |
| CircleCI | https://circleci.com/blog/why-we-re-designed-our-engineering-career-paths-at-circleci/ (2018-12-11) | 2026-12-05 | E1 Associate Engineer a E6 Principal Engineer. Os títulos de E2 a E5 e a planilha da matriz (Google Sheets) não foram abertos: não verificado. |
| Spotify | https://engineering.atspotify.com/2016/2/spotify-technology-career-steps (2016-02-15) | 2026-12-05 | Quatro "Steps" de impacto: Individual, Squad/Chapter, Tribe/Guild, Technology/Company. O post não publica a escada completa por título. |
| Nubank | https://building.nu.com/meetup-platform-architecture-career-growth/ (2025-06-25) | 2026-12-05 | Trilha técnica: engineer, senior, lead, staff, senior staff, principal, distinguished engineer. Sem critérios por nível e sem trilha de gestão publicada. |
| Kovi (Brasil) | https://github.com/kovihq/CareerLadder (último push em 2024-07-01, licença GPL-3.0) | 2026-12-05 | Níveis L1 a L8 (publicados L2 Junior, L3 Pleno, L4 Senior, L5). Papéis técnicos: SWE, Data Engineer, Data Analyst, Data Science, Staff Engineer, Principal Engineer. Gestão: Tech Manager, Director of Engineering, VP, CTO. Única escada brasileira pública encontrada. |
| StaffEng (referência, não empresa) | https://staffeng.com/guides/staff-archetypes/ | 2026-12-05 | Arquétipos de staff-plus: Tech Lead, Architect, Solver, Right Hand. |

## 4. Processos seletivos por trilha

| Trilha | Etapas típicas | O que cada etapa avalia | Fontes (acesso 2026-12-05) |
|---|---|---|---|
| IC de engenharia (GitLab, processo "generalist", em teste na Índia) | Triagem com recrutador; take-home no CodeSignal; duas entrevistas técnicas ao vivo; entrevista com gestor; debrief; referências; team match. | O take-home define a barra técnica antes do tempo de entrevistador e substituiu o exercício de revisão de merge request. As técnicas usam perguntas e rubrica compartilhadas, com linguagem à escolha. A entrevista com gestor é comportamental e de julgamento de engenharia. | https://handbook.gitlab.com/handbook/engineering/workflow/hiring/generalist-hiring/ (modificado em 2026-10-20) |
| IC de engenharia (GitLab, processo por time) | Triagem; entrevista técnica de 90 minutos sobre um merge request enviado 72 horas antes; entrevistas com o time. | Revisão assíncrona de código, conhecimento da tecnologia e colaboração; inclui escrever código ao vivo para melhorar o MR. Uso de IA é incentivado. | https://handbook.gitlab.com/handbook/hiring/interviewing/technical/ e https://handbook.gitlab.com/handbook/hiring/candidate-faq |
| IC de engenharia (Shopify) | Life Story (1 h com recrutador); coding exercise (40 min no CoderPad); pair programming (75 a 90 min); technical deep dive (60 min). | Life Story: impacto, prontidão, confiança, engajamento e autoconsciência. Coding: pensamento algorítmico e comunicação. Pair programming: raciocínio em voz alta, casos de borda, testabilidade e colaboração. Deep dive: impacto, arquitetura, trade-offs e mentoria em projetos passados. | https://shopify.engineering/nail-your-technical-shopify-interview (2022-07-07) |
| IC de engenharia (Meta) | Triagem técnica (45 min, dois problemas); onsite com coding (45 min), design de sistemas ou de produto (45 min) e comportamental (45 min). | Coding: algoritmos, estruturas de dados, código correto e eficiente. Design: requisitos, trade-offs, alternância entre arquitetura e detalhe. Comportamental: como trabalha, motivação e impacto. | https://www.metacareers.com/blog/preparing-for-your-software-engineering-interview-at-meta/ (2022-10-06) |
| Todas as trilhas (Amazon) | Perguntas comportamentais baseadas nos 16 Leadership Principles; respostas no formato STAR. | Alinhamento com os princípios, contribuição pessoal e resultados quantificáveis. | https://www.aboutamazon.com/news/workplace/amazon-leadership-principles-interview (2025-05-14) |
| SRE e infraestrutura (GitLab) | Triagem de 30 min; entrevista técnica de 90 min; entrevistas com time e gestão. | A técnica varia por time: gestão de mudanças, arquitetura de produção, tratamento de incidentes. Preparo limitado a cerca de 1 hora. | https://handbook.gitlab.com/handbook/hiring/interviewing/infrastructure-interview/ |
| Gestão de engenharia (GitLab) | Triagem de 30 min; 60 min com gestor contratante; 60 min com outro Engineering Manager; 60 min com PM (opcional); 60 min com liderança sênior (opcional). | Entrevista de gestão: liderança de pessoas, entrega e parceria com produto. | https://handbook.gitlab.com/job-description-library/engineering/development/management/engineering-manager/ |
| Segurança (GitLab) | Triagem; 60 min com gestor; duas entrevistas de pares de 45 min; 60 min com Director of Security ou CISO. | Competência técnica na especialidade e alinhamento com a liderança de segurança. | https://handbook.gitlab.com/job-description-library/security/security-engineer/ |
| Produto (GitLab) | Triagem (30 a 45 min); gestor (45 min); deep dive (45 min e issues escritas de follow-up); EM e Product Design (45 min); liderança (60 min, com case). | Deep dive: visão de longo prazo e MVC, escrita e resposta a feedback. Liderança: pensamento de produto e case de negócio. | https://handbook.gitlab.com/job-description-library/product/product-manager/ |
| Design (GitLab) | Triagem (30 min); peer interview com apresentação de case do portfólio (cerca de 30 min dentro de 1 h); gestor de design; diretor de design; PM e EM. Staff+ inclui Chief Design Officer. | Portfólio: problema, papel, processo (esboços, protótipos), pesquisa e resultado. Também perguntas situacionais. A barra atual inclui delegar tarefas longas a agentes de IA mantendo qualidade. | https://handbook.gitlab.com/job-description-library/product/product-designer/ e https://handbook.gitlab.com/handbook/product/ux/product-design/hiring-product-designers |
| Pesquisa de UX (GitLab) | Apresentação pré-gravada de um ou dois estudos; entrevistas com o time. | Perguntas de pesquisa, escolha do método, papel pessoal no estudo e impacto. | https://handbook.gitlab.com/job-description-library/product/ux-researcher/ |
| Dados (GitLab) | Questionário curto; triagem de 30 min; entrevistas com Data Science, com o time de Data, com o responsável de negócio e com o Senior Director de Data and Analytics. | Conhecimento técnico de dados e parceria com o negócio. | https://handbook.gitlab.com/job-description-library/marketing/enterprise-data/data-science/ |
| Suporte (GitLab) | Take-home escrito e assíncrono (6 dias); triagem; entrevista técnica de 90 min com cenários ao vivo de break-fix e de cliente. | Requisitos básicos do cargo, troubleshooting em terminal e comunicação com cliente. Pode pesquisar durante a entrevista. | https://handbook.gitlab.com/handbook/hiring/interviewing/customer-support-interviewing/ |

Formatos sem fonte primária encontrada nesta pesquisa: os rounds "bug squash" e "integration" da Stripe aparecem só em relatos de candidatos e guias de terceiros (não verificado); o processo do Google não foi lido na página oficial (não verificado). Agilidade (Scrum Master, Agile Coach, RTE) não tem processo descrito por nenhuma fonte primária lida.

### Mapa de formatos

| Formato | Onde aparece com fonte primária |
|---|---|
| Entrevista técnica conversacional | GitLab (todas as trilhas técnicas), Shopify (technical deep dive) |
| Live coding | Meta (coding), Shopify (coding exercise), GitLab (técnicas no CodeSignal; código ao vivo no MR) |
| Pair programming | Shopify |
| Take-home | GitLab (CodeSignal no processo generalist; take-home de suporte) |
| Revisão de código | GitLab (MR enviado 72 h antes) |
| System design | Meta (design de sistemas ou de produto) |
| Behavioral/STAR | Amazon (STAR explícito), Meta (behavioral), GitLab (entrevista com gestor), Shopify (Life Story) |
| Case de produto | GitLab (deep dive e case de negócio na liderança) |
| Portfólio de design | GitLab (case study do portfólio; apresentação pré-gravada para UX Research) |
| Entrevista de gestão | GitLab (Engineering Manager, com peer EM e PM) |

## 5. Termos no Brasil

### Equivalências usadas em vagas

| Termo no Brasil | Equivalente internacional | Observação |
|---|---|---|
| Júnior, pleno, sênior | Associate ou I, Intermediate ou II, Senior | A Kovi usa L2 Junior, L3 Pleno e L4 Senior. O Brasil raramente usa "staff" em empresas tradicionais; startups e fintechs (Nubank, Kovi) já usam staff e principal. |
| Analista de sistemas, analista desenvolvedor | Software Engineer | CBO 2124-05 tem os sinônimos "Analista de sistemas" e "Desenvolvedor de TI". |
| Programador | Software Developer | Na CBO, programador é técnico de nível médio (3171-05 e 3171-10). |
| Analista de testes, analista de QA | QA Analyst, Quality Engineer, SDET | CBO 2124-30 inclui "Analista de testes automatizados de TI". |
| Coordenador de desenvolvimento, coordenador de TI | Engineering Manager (primeiro nível) | CBO 1425-10 lista "Coordenador de desenvolvimento de TI" como sinônimo de gerente de desenvolvimento de sistemas. |
| Gerente de TI, gerente de sistemas | Engineering Manager, Senior Engineering Manager, IT Manager | RH e MP listam ambos. |
| Head de engenharia, head de tecnologia | Director of Engineering ou Head of Engineering | Uso comum em vagas; não aparece nas escadas públicas lidas (não verificado). |
| Diretor de TI, CIO | CIO | CBO 1236-05. |
| Analista de suporte, analista de service desk | Support Engineer, Service Desk Analyst | CBO 2124-20 (superior) e 3172-10 (técnico). |
| Analista de infraestrutura | System Administrator, Infrastructure Engineer | Sinônimo de CBO 2124-10. |
| DBA | Database Administrator, Database Engineer | Sinônimo de CBO 2123-05. |
| Product Owner | Product Manager (quando é cargo) | No Scrum é responsabilidade, não cargo (SG). |
| Gerente de projetos de TI | Project Manager, Technical Program Manager | CBO 1425-20 tem o sinônimo "Gerente de programas de TI". |

### Títulos oficiais da CBO relevantes

Fonte: arquivos `cbo2002-ocupacao.csv` e `cbo2002-sinonimo.csv` do MTE, baixados em 2026-12-05 em https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads.

| Código | Título oficial | Sinônimos relevantes |
|---|---|---|
| 1236-05 | Diretor de tecnologia da informação | Diretor de tecnologia, Diretor de informática, Diretor de infraestrutura de TI |
| 1425-05 | Gerente de infraestrutura de tecnologia da informação | Coordenador de infraestrutura de TI, Gerente de rede |
| 1425-10 | Gerente de desenvolvimento de sistemas | Coordenador de desenvolvimento de TI, Gerente de desenvolvimento de software |
| 1425-15 | Gerente de operação de tecnologia da informação | Coordenador de operação de TI, Gerente de produção de TI |
| 1425-20 | Gerente de projetos de tecnologia da informação | Coordenador de projetos de TI, Gerente de programas de TI |
| 1425-25 | Gerente de segurança da informação | Coordenador de segurança da informação, Gerente de cyber security |
| 1425-30 | Gerente de suporte técnico de tecnologia da informação | Coordenador de suporte técnico de TI |
| 1421-35 | Oficial de proteção de dados pessoais (DPO) | Encarregado de proteção de dados pessoais |
| 2112-20 | Cientista de dados | (sem sinônimos no arquivo) |
| 2122-05 | Engenheiro de aplicativos em computação | Engenheiro de softwares computacionais |
| 2122-10 | Engenheiro de equipamentos em computação | Engenheiro de hardware computacional |
| 2122-15 | Engenheiros de sistemas operacionais em computação | Engenheiro de software computacional básico |
| 2123-05 | Administrador de banco de dados | DBA |
| 2123-10 | Administrador de redes | Administrador de rede e de sistemas computacionais |
| 2123-15 | Administrador de sistemas operacionais | Administrador de sistemas computacionais |
| 2123-20 | Administrador em segurança da informação | Analista em segurança da informação, Especialista em segurança da informação |
| 2124-05 | Analista de desenvolvimento de sistemas | Analista de sistemas, Analista de desenvolvimento de software, Desenvolvedor de TI |
| 2124-10 | Analista de redes e de comunicação de dados | Analista de infraestrutura, Analista de rede |
| 2124-20 | Analista de suporte computacional | Analista de suporte, Analista de suporte técnico |
| 2124-25 | Arquiteto de soluções de tecnologia da informação | Arquiteto de sistemas de TI |
| 2124-30 | Analista de testes de tecnologia da informação | Analista de qualidade de TI, Analista de testes automatizados de TI |
| 3171-05 | Desenvolvedor web (técnico) | Programador de internet |
| 3171-10 | Desenvolvedor de sistemas de tecnologia da informação (técnico) | Programador de sistemas de informação, Técnico de desenvolvimento de software |
| 3171-20 | Desenvolvedor de multimídia | Desenvolvedor de jogos, Game designer |
| 3172-10 | Técnico de suporte ao usuário de tecnologia da informação | Analista de service desk, Técnico de suporte de TI |

A CBO não tem títulos para product manager, product designer ou UX, engenheiro de dados, SRE, DevOps, engenheiro de ML ou IA, Scrum Master, agile coach nem RTE (busca nos arquivos de ocupação e sinônimos em 2026-12-05).

### Pesquisas brasileiras

- Robert Half, Guia Salarial (página de tecnologia mostra a edição 2027): títulos CIO, CSO, CTO, gerente de dados, gerente de TI, gerente de desenvolvimento, gerente de sistemas, gerente de BI, gerente de segurança da informação, gerente de infraestrutura. Metodologia na página: percentis 25, 50 e 75 descritos por experiência.
- Michael Page, Guia Salarial 2026 Tecnologia (PDF de 6 páginas lido de uma cópia no site do Sindpd): títulos incluem Supervisor / Coordenador de Tecnologia, Gerente de Engenharia de Software, Gerente de Qualidade de Software, Gerente de IA, Especialista em IA, Gerente de Data Science, Gerente de Engenharia de Dados, Product Manager, Product Owner, Arquiteto de Sistemas, Diretor de Engenharia de Software, Diretor de Produtos. Não traz seção de metodologia no recorte de tecnologia.
- Stack Overflow Developer Survey 2025: 49.009 respostas válidas de 177 países, coleta de 2025-05-29 a 2025-06-23, recrutamento pelos canais do próprio Stack Overflow. Sem recorte por Brasil na metodologia. Fonte: https://survey.stackoverflow.co/2025/methodology.

## 6. Pontos não verificados e lacunas

1. **Stripe, Shopify, Mercado Livre, Google**: nenhuma escada de carreira pública encontrada. A Shopify publica só o processo seletivo; o que se diz sobre os níveis "Crafter" e "mastery" vem de newsletter paga (não verificado).
2. **Brasil**: só a Kovi publica escada (e só L2 a L5 detalhados). Nubank tem apenas um post com os nomes dos níveis técnicos. Não há escada pública de Mercado Livre, iFood, PicPay ou outras grandes brasileiras nos resultados.
3. **Cargos sem escada pública verificada**: engenheiro mobile, DevOps, engenheiro de plataforma, engenheiro de IA (como título distinto de ML), head de engenharia, agile coach, Scrum Master como cargo com níveis, developer relations e solutions engineer (pré-vendas). Developer relations e solutions engineer ficaram fora da tabela por falta de fonte.
4. **CircleCI**: títulos de E2 a E5 e a matriz em planilha não foram abertos.
5. **Google**: a página oficial "How we hire" não expôs as etapas; o que circula sobre "Googleyness" e hiring committee vem de terceiros (não verificado).
6. **Stripe**: os rounds "bug squash" e "integration" vêm de relatos de candidatos (não verificado).
7. **Código Fonte TV**: a página oficial da pesquisa salarial (com metodologia) não foi lida; os números que circulam são de terceiros. Hays não foi pesquisada.
8. **Equivalência de níveis entre empresas**: a pesquisa não normaliza níveis entre empresas. Um catálogo do kit precisaria de uma escala própria (por exemplo, por escopo de impacto: tarefa, time, vários times, organização, empresa, setor), que as fontes sustentam de forma qualitativa (Dropbox, Etsy, Spotify Steps, Monzo).
9. **Datas**: várias fontes são antigas (Spotify 2016, CircleCI 2018, Meta 2022, Shopify 2022) e podem não refletir o processo atual.
10. **progression.fyi**: o domínio redireciona para careerminds.com e não foi usado.

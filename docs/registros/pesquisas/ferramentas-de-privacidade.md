# Pesquisa: ferramentas de gestão de privacidade e proteção de dados pessoais

Data da pesquisa: 2026-12-07. Todas as datas de acesso abaixo são 2026-12-07, salvo indicação.

## 1. Resumo

**O que foi pesquisado.** Ferramentas para o catálogo do kit na categoria de gestão de privacidade: inventário e mapeamento de dados pessoais (RoPA), gestão de consentimento e de cookies (CMP), atendimento a pedidos de titulares (DSAR), avaliação de impacto (DPIA ou RIPD) e registro e notificação de incidente de dados à autoridade e aos titulares (LGPD e GDPR). A seleção mistura SaaS corporativo, opções acessíveis para pequena empresa, opções brasileiras focadas em LGPD e opções de código aberto ou auto-hospedadas.

**Fontes primárias lidas.** Páginas oficiais de preços da OneTrust, Osano, Usercentrics Cookiebot, iubenda, Termly, AdOpt e Klaro; páginas oficiais de produto da DataGrail, Transcend, Ethyca e Privacy Tools; repositórios oficiais no GitHub de Fides (ethyca/fides), Klaro (kiprotect/klaro) e CookieConsent (orestbida/cookieconsent), lidos pela API do GitHub. Nenhum blog comparativo ou agregador foi usado como fonte.

**Limitações.**

- Cinco ferramentas corporativas ou brasileiras não publicam preço (OneTrust, DataGrail, Transcend, Ethyca e Privacy Tools). Ficam como "preço sob consulta".
- As páginas de preço da DataGrail (`/pricing/`) e da TrustArc (`/pricing/`) responderam 404. A TrustArc ficou fora da lista por falta de fonte primária lida; a DataGrail entrou pela página de produto.
- A página da Osano em `/pricing` não lista valores; os valores vieram de `/plans/cookie-consent`. Os planos de DSAR, mapeamento e avaliações da Osano são personalizados e não têm preço público.
- Na página da Klaro, os dois valores de cada plano aparecem com os rótulos "billed monthly" e "billed annually" sem associação clara na leitura automática. Os dois valores estão registrados; qual é mensal e qual é anual fica como não verificado.
- Na página da iubenda, a leitura automática não mostrou em qual plano estão o registro do art. 30 do GDPR (RoPA) e a ferramenta de direitos do titular. Também não mostrou os limites do plano gratuito (estão numa imagem). Os dois pontos ficam como não verificado.
- Termly e Osano mostram preço com "$" sem nomear a moeda. A AdOpt mostra "U$". Registrado como USD presumido.
- O repositório de Fides foi arquivado pela Ethyca em 2026-08-28 (somente leitura). A licença continua Apache-2.0, mas o projeto livre não recebe mais manutenção no repositório principal.
- Cobertura do escopo é a que a fonte oficial descreve. O que a página não cita fica como não verificado, não como ausente.

## 2. Ferramentas

### Legenda de fontes

| Código | Fonte | URL |
|---|---|---|
| OT | OneTrust, página de preços | https://www.onetrust.com/pricing/ |
| DG | DataGrail, página do produto | https://www.datagrail.io/ |
| TR | Transcend, página de preços | https://transcend.io/pricing |
| OS-P | Osano, página de preços (sem valores) | https://www.osano.com/pricing |
| OS-CC | Osano, planos de consentimento de cookies | https://www.osano.com/plans/cookie-consent |
| ET | Ethyca, página de preços | https://ethyca.com/pricing |
| FI | Fides, repositório oficial | https://github.com/ethyca/fides |
| CB | Usercentrics Cookiebot, página de preços | https://www.cookiebot.com/en/pricing/ |
| IU | iubenda, página de preços | https://www.iubenda.com/en/pricing |
| TE | Termly, página de preços | https://termly.io/pricing/ |
| AD | AdOpt, página inicial | https://goadopt.io/ |
| AD-P | AdOpt, página de planos | https://goadopt.io/en/plans/ |
| PT | Privacy Tools, página de adequação à LGPD | https://www.privacytools.com.br/en/adequacao-a-lgpd/ |
| PT-I | Privacy Tools, módulo de gestão de incidentes | https://www.privacytools.com.br/en/gestao-de-incidentes/ |
| PT-E | Privacy Tools, página sobre escolha de plataforma (cita ROPA e RIPD no mapeamento) | https://www.privacytools.com.br/como-escolher-plataforma-lgpd/ |
| KL | Klaro, página de preços | https://klaro.org/pricing |
| KL-GH | Klaro, repositório oficial | https://github.com/kiprotect/klaro |
| CC | CookieConsent, repositório oficial | https://github.com/orestbida/cookieconsent |

### 2.1 Cobertura do escopo

Legenda: sim (a fonte oficial descreve), parcial (descreve só uma parte), nv (não verificado na fonte lida).

| Ferramenta | RoPA e mapeamento | CMP | DSAR | DPIA ou RIPD | Incidente e notificação | Fontes |
|---|---|---|---|---|---|---|
| OneTrust | sim (Privacy Automation, "data and activity map") | sim (CMP Base, CMP Suite, UCPM) | sim (CMP Suite, Privacy Automation Suite) | sim (PIAs em Privacy Automation) | sim (Privacy Automation Suite, "privacy incidents and notification requirements") | OT |
| DataGrail | sim (Live Data Map, "powers better RoPAs") | sim (Consent Management) | sim (Request Manager) | sim (Privacy Assessments, "PIAs and DPIAs") | nv | DG |
| Transcend | nv | sim (Consent & Preference Management) | sim (DSR Automation) | nv | nv | TR |
| Osano | sim (Data Mapping) | sim (Cookie Consent) | sim (Subject Rights) | sim (Assessments) | nv | OS-P, OS-CC |
| Ethyca (plataforma comercial) | sim (Helios, data inventory) | sim (Janus, consent orchestration) | sim (Lethe, automated DSR) | nv | nv | ET |
| Fides (código aberto) | parcial (o README cita tutorial de mapeamento) | nv | sim (foco do projeto) | nv | nv | FI |
| Privacy Tools | sim (Data Mapping e ROPA; RIPD citado no mapeamento) | sim (Cookie Management, Consent Management) | sim (Management of Holders' Requests) | sim (RIPD, segundo PT-E) | sim (registro, titulares afetados e modelos de comunicação à ANPD e aos titulares) | PT, PT-I, PT-E |
| iubenda | parcial (ferramenta de registro do art. 30 do GDPR; plano nv) | sim | parcial (ferramenta de direitos do titular; plano nv) | nv | nv | IU |
| AdOpt | nv | sim (banner, registro de consentimento, TCF 2.2) | parcial (página de pedidos de titulares e aviso ao DPO) | nv | nv | AD, AD-P |
| Termly | nv | sim (banner, central de preferências, bloqueio de scripts) | parcial (formulário de DSAR embutível em todos os planos) | nv | nv | TE |
| Usercentrics Cookiebot | nv | sim | nv | nv | nv | CB |
| Klaro | nv | sim (open source só no cliente; SaaS com registro de consentimento) | nv | nv | nv | KL, KL-GH |
| CookieConsent | nv | sim (plugin de banner em JavaScript; o README não cita registro no servidor) | nv | nv | nv | CC |

### 2.2 Planos, preços, plataformas e porte

| Ferramenta | Empresa | URL oficial | Planos e preços (fonte e data) | Gratuito ou licença livre | Plataformas | Porte indicado |
|---|---|---|---|---|---|---|
| OneTrust | OneTrust | https://www.onetrust.com/ | Preço sob consulta (OT, 2026-12-07). A página lista pacotes por métrica: CMP Base, CMP Suite (visitantes diários médios), UCPM (perfis de titulares), Privacy Automation Base e Suite (usuários e inventário de ativos de privacidade), entre outros | Não citado na página de preços | Web (SaaS); API nv | Média e grande |
| DataGrail | DataGrail | https://www.datagrail.io/ | Preço sob consulta: a página oferece só "Get a demo" (DG, 2026-12-07). A página `/pricing/` respondeu 404 | Não há plano gratuito da plataforma; há ferramentas gratuitas avulsas (Consent Checker, avaliação de risco de fornecedor) | Web (SaaS); integrações com mais de 2.500 apps citadas | Média e grande |
| Transcend | Transcend | https://transcend.io/ | Preço sob consulta: "Meet with a Solutions Engineer" ou "Book a Demo" (TR, 2026-12-07) | Não citado | Web (SaaS); API nv | Média e grande |
| Osano | Osano | https://www.osano.com/ | Consentimento de cookies (OS-CC, 2026-12-07): Free US$ 0/mês (1 usuário, 1 domínio, 5.000 visitantes/mês); Plus US$ 199/mês (2 usuários, 3 domínios, 30.000 visitantes/mês); Basic Privacy sob consulta ("Custom", usuários e domínios ilimitados, inclui Basic Subject Rights). Preço anual não listado. Mapeamento e avaliações: preço sob consulta (OS-P) | Sim, plano Free de consentimento. Teste grátis de 30 dias | Web (SaaS) | Free para pessoa física e freelance; Plus para pequena; Basic Privacy para média e grande |
| Ethyca (plataforma) | Ethyca | https://ethyca.com/ | Preço sob consulta: "Speak with us" (ET, 2026-12-07) | Ver Fides | Web (SaaS); self-hosted nv | Média e grande |
| Fides | Ethyca | https://github.com/ethyca/fides | Sem preço: projeto livre | Licença Apache-2.0 (lida pela API do GitHub em FI). Última versão 2.86.2, publicada em 2026-06-01. Repositório arquivado em 2026-08-28 | Self-hosted (Docker, docker-compose, pacote Python `ethyca-fides`, Python 3.13); Admin UI e Privacy Center web | Time com engenharia para operar a infraestrutura; pequena a grande. Atenção ao arquivamento |
| Privacy Tools | Privacy Tools (Brasil) | https://www.privacytools.com.br/ | Preço sob consulta: a página não lista planos e oferece demonstração (PT, 2026-12-07) | Teste grátis mediante pedido ("Request your free trial") | Web; modelo SaaS não declarado na página lida (nv) | Média, grande e setor público (página própria para governo) |
| iubenda | iubenda (team.blue) | https://www.iubenda.com/ | Por site, por mês (IU, 2026-12-07). Essentials US$ 6,99 mensal ou US$ 5,99 no anual (EUR 5,99 ou 4,99); Advanced US$ 27,99 ou US$ 24,99 (EUR 21,99 ou 19,99); Ultimate US$ 119,99 ou US$ 99,99 (EUR 89,99 ou 79,99). Limites de 25 mil, 50 mil e 150 mil pageviews; excedente EUR 0,05 por mil. Prova de consentimento de formulários: EUR 5/mês por 1.000 consentimentos | Sim, plano gratuito citado; limites nv (em imagem) | Web (SaaS); SDK móvel no Ultimate; MCP da iubenda citado | Pessoa física, pequena e média |
| AdOpt | AdOpt (Brasil) | https://goadopt.io/ | Moeda mostrada como "U$" (AD-P, 2026-12-07). Business U$ 12/mês ou U$ 144/ano (até 3 banners, 50 mil visitantes únicos/mês); Pro U$ 29/mês ou U$ 348/ano (até 10 banners, 500 mil visitantes, consent wall, audit log, página de pedidos personalizada); Enterprise sob consulta (até 30 banners, 1 milhão de visitantes, APIs, webhooks, SSO) | Sem plano gratuito; teste grátis de 30 dias | Web (SaaS); API e webhooks no Enterprise | Pequena e média; Enterprise para grande |
| Termly | Termly | https://termly.io/ | Por site, por mês, com "$" (TE, 2026-12-07). Free US$ 0; Starter US$ 10 no anual ou US$ 14 no mensal; Pro+ US$ 15 no anual ou US$ 20 no mensal; Agency sob consulta. Pro+ em lote (5 licenças ou mais): US$ 15 anual ou US$ 20 mensal por licença | Sim, plano Free (1 política, 10 mil visualizações de banner/mês, 1 usuário, varredura trimestral) | Web (SaaS) | Pessoa física, freelance e pequena; Agency para agências |
| Usercentrics Cookiebot | Usercentrics | https://www.cookiebot.com/ | Em EUR, por mês, sem IVA (CB, 2026-12-07). Free EUR 0 (1 domínio, até 50 subpáginas); Premium Lite EUR 7 (1 domínio, 50 subpáginas); Small EUR 15 por domínio (até 350 subpáginas); Medium EUR 30 por domínio (até 3.500); Large EUR 50 por domínio (até 7.000); XLarge EUR 90 por domínio (mais de 7.000). Usercentrics Advanced sob consulta. Preço em USD nv | Sim, plano Free. Teste grátis de 14 dias sem cartão | Web (SaaS) | Pessoa física a média; Usercentrics Advanced para grande |
| Klaro | KIProtect | https://klaro.org/ | Em EUR, por mês (KL, 2026-12-07). Startup EUR 19 ou 25; Company EUR 79 ou 99; Group EUR 239 ou 299. Qual valor é mensal e qual é anual: nv. Limites: 20 mil, 100 mil e 500 mil registros de consentimento/mês | Versão open source gratuita, só no cliente. Licença BSD-3-Clause (lida no LICENSE de KL-GH). Último push no repositório em 2025-03-27; última tag v0.7.22 | Self-hosted (script no cliente) e SaaS | Open source para pessoa física e pequena; planos pagos para pequena e média |
| CookieConsent | Orest Bida (projeto independente) | https://github.com/orestbida/cookieconsent | Sem preço: projeto livre; o README não cita oferta paga | Licença MIT (CC). Versão v3.3.1, publicada em 2026-12-05 | Self-hosted (biblioteca JavaScript no site) | Pessoa física, freelance e pequena; qualquer porte que queira só o banner e guarde o consentimento por conta própria |

### 2.3 Contagem

- Ferramentas listadas: 13 (Ethyca e Fides contam separado, pois uma é plataforma comercial e a outra projeto livre).
- Com preço pago publicado e lido na página oficial: 6 (Osano, iubenda, AdOpt, Termly, Usercentrics Cookiebot, Klaro).
- Gratuitas por licença livre confirmada no repositório: 3 (Fides, Klaro open source, CookieConsent).
- Preço sob consulta: 5 (OneTrust, DataGrail, Transcend, Ethyca, Privacy Tools), além dos planos superiores de Osano, AdOpt, Termly e Cookiebot.

## 3. Observações para o catálogo

- Só OneTrust e Privacy Tools descrevem nas fontes lidas os cinco itens do escopo, incluindo registro e notificação de incidente. Na Privacy Tools, a página do módulo cita modelos de comunicação à ANPD e aos titulares.
- As opções baratas e livres cobrem quase só CMP. DSAR aparece de forma simples (formulário ou página de pedidos) em Termly, AdOpt e iubenda. RoPA, DPIA e incidente ficam para plataformas corporativas.
- Fides era a referência livre para DSAR e mapeamento, mas o repositório foi arquivado em 2026-08-28. Para o catálogo, vale registrar como projeto livre sem manutenção ativa no repositório principal.
- Klaro open source teve o último push em 2025-03-27. CookieConsent tem lançamento recente (2026-12-05).

## 4. Referências de faixa sugeridas

| Faixa | Sugestão | Motivo |
|---|---|---|
| Mais barata | Termly Free (US$ 0) | Plano gratuito sem prazo que já traz banner, central de preferências, bloqueio de scripts e formulário de DSAR embutível, sem precisar operar nada. Para quem quer só o banner auto-hospedado, CookieConsent (MIT) é a alternativa livre |
| Melhor custo-benefício | AdOpt Pro (U$ 29/mês ou U$ 348/ano) | Empresa brasileira com foco em LGPD, preço público baixo, 500 mil visitantes únicos/mês, até 10 banners, consent wall, audit log e página de pedidos de titulares personalizada. Cobre bem CMP e o básico de DSAR para pequena e média |
| Qualidade máxima | OneTrust (Privacy Automation Suite e CMP Suite, preço sob consulta) | Única ferramenta cuja página oficial de preços descreve os cinco itens do escopo: mapa de dados e atividades, consentimento, DSAR, avaliação de impacto e gestão de incidentes com requisitos de notificação. Para quem precisa de foco em LGPD e ANPD, Privacy Tools é a alternativa brasileira com cobertura equivalente, também sob consulta |

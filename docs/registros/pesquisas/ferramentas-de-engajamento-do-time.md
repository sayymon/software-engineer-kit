# Pesquisa: ferramentas de engajamento do time (clima, 1:1 e feedback contínuo)

Data da pesquisa: 2026-12-07. Todas as datas de acesso abaixo são 2026-12-07, salvo indicação.

## 1. Resumo

**O que foi pesquisado.** Ferramentas que gerentes de engenharia e tech leads usam para medir clima e pulso do time (incluindo eNPS), conduzir e registrar 1:1, dar feedback contínuo e reconhecimento, e acompanhar metas individuais ligadas a essas conversas. Para cada uma: empresa, URL oficial, cobertura do escopo, planos e preços lidos na página oficial, plano gratuito ou licença livre, plataformas e porte indicado. Folha de pagamento e recrutamento ficaram fora (outra categoria).

**Fontes primárias lidas.** Páginas oficiais de preço de Lattice, Culture Amp, 15Five, Leapsome, Workleap (Officevibe), Fellow, Bonusly e Formbricks; páginas de produto e integrações de Lattice, Culture Amp, 15Five, Leapsome, Workleap e Fellow; página oficial da linha Feedz na TOTVS; página inicial da Qulture.Rocks (incluindo o FAQ); repositório oficial do Formbricks no GitHub (arquivo LICENSE).

**Limitações.**

- Nenhuma ferramenta de código aberto madura cobre 1:1 e feedback contínuo. A busca no GitHub achou só projetos pessoais com poucas estrelas e sem licença declarada (por exemplo `ya-makariy/121`) e listas de perguntas. A opção livre registrada (Formbricks) cobre só pesquisa de clima e pulso.
- O domínio feedz.com.br redireciona para totvs.com/feedz: a Feedz hoje é a linha "TOTVS RH Clima e Engajamento" e "TOTVS RH Metas e Objetivos (OKR)". A leitura automática da página da TOTVS falhou pelo leitor padrão e foi feita com uma requisição HTTP direta.
- A Qulture.Rocks não tem página de preços pública (o caminho `/precos` responde 404).
- A página de preços da Small Improvements não respondeu (erro de TLS e de conexão). A ferramenta ficou fora da tabela.
- A Workleap mudou o modelo: a página de preços do Officevibe (`/pricing/officevibe/`) mostra pacotes da plataforma Workleap, não preço por pessoa. Valores por pessoa citados em outras páginas da Workleap ficaram como não verificados.
- Na página da Leapsome os preços visíveis estão em EUR. Os dados estruturados da página repetem os mesmos números em USD e GBP, o que não foi confirmado na página visível. Há também divergências internas na página (ver linha da Leapsome).
- Os limites de assentos do Fellow foram inferidos de uma tabela achatada na leitura e ficam como não verificados.
- Onde a página mostra só "$" sem código de moeda, a tabela registra "USD (símbolo $, código não informado)".

## 2. Ferramentas

### Legenda de fontes

| Código | Fonte | URL |
|---|---|---|
| LAT-P | Lattice, preços | https://lattice.com/pricing |
| LAT-I | Lattice, integrações | https://lattice.com/integrations |
| CA-P | Culture Amp, preços | https://www.cultureamp.com/pricing |
| CA-PF | Culture Amp, produto Perform | https://www.cultureamp.com/platform/perform |
| CA-I | Culture Amp, integrações | https://www.cultureamp.com/integrations |
| 15F-P | 15Five, preços | https://www.15five.com/pricing |
| 15F-E | 15Five, produto Engage | https://www.15five.com/products/engage |
| 15F-I | 15Five, integrações | https://www.15five.com/integrations |
| LS-P | Leapsome, preços | https://www.leapsome.com/pricing |
| LS-M | Leapsome, produto Meetings | https://www.leapsome.com/product/meetings |
| WL-O | Workleap, página do Officevibe | https://workleap.com/officevibe |
| WL-P | Workleap, preços (rota do Officevibe) | https://workleap.com/pricing/officevibe/ |
| FEL-P | Fellow, preços | https://fellow.ai/pricing |
| FEL-H | Fellow, página inicial | https://fellow.ai/ |
| BON-P | Bonusly, preços | https://bonusly.com/pricing |
| FDZ | TOTVS, linha Feedz (destino do redirecionamento de feedz.com.br) | https://www.totvs.com/feedz/ |
| QR | Qulture.Rocks, página inicial e FAQ | https://www.qulture.rocks/ |
| FB-P | Formbricks, preços | https://formbricks.com/pricing |
| FB-GH | Formbricks, repositório oficial e LICENSE | https://github.com/formbricks/formbricks |

### 2.1 Cobertura do escopo

Legenda: "sim" lido na fonte oficial; "parcial" com a ressalva na coluna de notas; "não verificado" quando a fonte não diz.

| id sugerido | Ferramenta | Empresa | URL oficial | Clima e pulso (eNPS) | 1:1 (pauta e registro) | Feedback contínuo e reconhecimento | Metas individuais | Notas | Fontes |
|---|---|---|---|---|---|---|---|---|---|
| lattice | Lattice | Lattice | https://lattice.com | sim (Pulse, Surveys, eNPS no módulo Engagement) | sim (Meetings incluso em todo módulo base) | feedback sim; reconhecimento não verificado | sim (módulo Goals & OKRs) | O FAQ chama 1:1, Feedback e Updates de "Manager Tools", inclusos em qualquer módulo base. | LAT-P |
| culture_amp | Culture Amp | Culture Amp | https://www.cultureamp.com | sim (Engage) | sim (Perform, "1-on-1 conversations") | feedback sim ("Continuous feedback"); reconhecimento parcial (Shoutouts citado, sem dizer em qual produto) | sim (Perform, "Goal management") | Referência em ciência de pessoas (People Science Services como adicional). | CA-P, CA-PF |
| 15five | 15Five | 15Five | https://www.15five.com | sim (Engage: pesquisas, eNPS, benchmarking) | sim (Perform: pauta, itens de ação, notas, check-ins semanais) | sim (Perform: feedback contínuo e 360; High Fives citado na integração com Teams) | sim (Perform: OKRs ponderados) | Total Platform junta Engage e Perform. | 15F-P, 15F-I |
| leapsome | Leapsome | Leapsome | https://www.leapsome.com | sim (Engagement Surveys) | sim (Meetings: pauta colaborativa, notas, itens de ação, histórico) | feedback sim ("Instant Feedback", "Meetings & instant feedback" no plano de plataforma); reconhecimento não verificado | sim (Goals & OKRs) | Os módulos exigem o plano de plataforma (HRIS). | LS-P, LS-M |
| workleap_officevibe | Workleap Officevibe | Workleap | https://workleap.com/officevibe | sim (pesquisas de pulso e customizadas); eNPS não verificado | sim ("Meetings & 1:1s") | sim (feedback anônimo; reconhecimento Good Vibes) | sim (definição e acompanhamento de metas) | Officevibe virou parte da plataforma Workleap. | WL-O, WL-P |
| fellow | Fellow | Fellow | https://fellow.ai | não | parcial (a página de preços cita "managing all their 1-on-1s & meeting notes"; o produto hoje é focado em notas de reunião com IA) | parcial ("Feedback in meetings", sem plano definido) | não verificado | Pauta colaborativa e itens de ação. | FEL-P, FEL-H |
| bonusly | Bonusly | Bonusly | https://bonusly.com | não verificado | sim ("enhanced 1:1s with smart agendas" no plano Team) | reconhecimento sim (reconhecimento entre pares, celebrações); feedback não verificado | não verificado | Foco em reconhecimento; check-ins existem como produto, sem plano definido na página. | BON-P |
| feedz | Feedz (TOTVS RH Clima e Engajamento) | TOTVS | https://www.totvs.com/feedz/ | sim (pesquisas de clima, escada de humor de 1 a 5, ouvidoria); eNPS não verificado | não verificado | reconhecimento sim (celebrações, gamificação); feedback dentro do ciclo de avaliação de desempenho | sim (linha TOTVS RH Metas e Objetivos, OKR e check-in) | "A partir de 25 colaboradores e sem fidelidade". | FDZ |
| qulture_rocks | Qulture.Rocks | Qulture.Rocks | https://www.qulture.rocks | sim (Mapa de Clima e Cultura, pesquisas anônimas) | sim ("1:1s" na lista de soluções) | sim (Feedback e Elogios) | sim (Objetivos e Metas, OKRs ou metas tradicionais) | Inclui PDI e avaliação de desempenho. | QR |
| formbricks | Formbricks | Formbricks GmbH | https://formbricks.com | parcial (plataforma de pesquisas genérica, serve para pulso e eNPS; modelo específico de eNPS não verificado) | não | não | não | Única opção de licença livre encontrada que se sustenta. | FB-P, FB-GH |

### 2.2 Planos e preços

Todos os preços foram lidos na página oficial de preços indicada, em 2026-12-07.

| Ferramenta | Moeda | Planos e preços | Cobrança e mínimos | Plano gratuito ou licença livre | Página de preços |
|---|---|---|---|---|---|
| Lattice | USD | Performance US$ 10 por assento/mês; Goals & OKRs US$ 8; Engagement US$ 4. Adicionais: Compensation + US$ 6; Grow + US$ 4. | Só anual, só em USD. Contrato anual mínimo de US$ 4.000 (pode somar produtos). | Não. | https://lattice.com/pricing |
| Culture Amp | não se aplica | Preço sob consulta (Full Platform, Engage, Perform, faixas por porte: menos de 200, 200 a 999, 1.000 ou mais pessoas). | Anual. Preço depende de número de pessoas, produto e nível de serviço. | Não mencionado. | https://www.cultureamp.com/pricing |
| 15Five | USD (símbolo $, código não informado) | Engage US$ 4 por usuário/mês; Perform US$ 11; Total Platform US$ 16. Adicionais citados: Kona Notetaker US$ 2 por pessoa/mês; Kona Coach US$ 19 por gestor/mês. | Só anual. Mínimo não informado. | Não. | https://www.15five.com/pricing |
| Leapsome | EUR (USD não verificado) | Plataforma: Agentic HRIS Foundation 7 EUR por pessoa/mês; Pro 10 EUR. Módulos: Engagement Surveys 4 EUR; Goals & OKRs 4 EUR; Performance Reviews 7 EUR. | Todo módulo exige o plano de plataforma. Sem mínimo declarado. Divergências na página: Foundation aparece como 7 EUR nos cartões e 5 EUR na calculadora; Foundation sai a 0 EUR com módulo comprado até 31 de dezembro (oferta temporária). | Não há plano gratuito permanente; teste de 14 dias. | https://www.leapsome.com/pricing |
| Workleap Officevibe | USD | Standard US$ 4.999 mais US$ 32 por gestor/mês; Pro US$ 11.999 mais US$ 32 por gestor/mês; Enterprise sob consulta (mais de 250 pessoas). | Anual. A página não diz o período do valor base nem como ele se relaciona ao número de pessoas (não verificado). Preço por pessoa citado em outras páginas da Workleap: não verificado. | Não mencionado na página de preços. | https://workleap.com/pricing/officevibe/ |
| Fellow | USD (símbolo $, código não informado) | Free US$ 0; Team US$ 7 por usuário/mês no anual (US$ 11 no mensal); Business US$ 15 no anual (US$ 23 no mensal); Enterprise US$ 25 no anual, a partir de 10 usuários. | Anual ou mensal. Limites de assentos por plano não verificados. | Sim: plano Free, com 5 notas de IA e 5 gravações de IA por usuário no total; limite de assentos não verificado. | https://fellow.ai/pricing |
| Bonusly | USD (símbolo $, código não informado) | Team + Bizy US$ 5 por usuário/mês no mensal ou US$ 50 por usuário/ano; Team sem Bizy US$ 3 por usuário/mês ou US$ 30 por ano; Organization sob consulta. | A página se contradiz sobre cobrança (opção mensal e FAQ dizendo que tudo é anual). Sem limite de usuários. | Não; teste de 30 dias. | https://bonusly.com/pricing |
| Feedz (TOTVS) | não se aplica | Preço sob consulta (a página só oferece demonstração). | "A partir de 25 colaboradores e sem fidelidade". | Não mencionado. | https://www.totvs.com/feedz/ |
| Qulture.Rocks | não se aplica | Preço sob consulta (não há página de preços pública; `/precos` responde 404). | Não informado. | Não mencionado. | https://www.qulture.rocks/ |
| Formbricks | não se aplica | Community Edition gratuita; Experience Suite (auto-hospedada) com licença anual sob consulta. | Pagos variam por respostas por ano, número de workspaces e prazo de 1 a 3 anos. Assentos ilimitados em todos os planos. | Sim: Community Edition auto-hospedada, licença AGPLv3 (lida no LICENSE do repositório; pastas `apps/web/modules/ee` têm licença própria e alguns pacotes são MIT). | https://formbricks.com/pricing |

### 2.3 Plataformas e porte

| Ferramenta | Web | Slack | Teams | Mobile | Porte indicado | Fontes |
|---|---|---|---|---|---|---|
| Lattice | sim | sim | sim | não verificado | média e grande (o mínimo anual de US$ 4.000 equivale a cerca de 83 assentos por ano só no módulo Engagement) | LAT-P, LAT-I |
| Culture Amp | sim | sim | sim | não verificado | pequena (menos de 200) a grande (1.000 ou mais), conforme as faixas da página | CA-P, CA-I |
| 15Five | sim | sim | sim | sim (App Store e Google Play) | média (a página exibe selo "Talent Management-Midsize"); pequena e grande não verificado | 15F-E, 15F-I |
| Leapsome | sim | sim (pauta e notificações de 1:1) | parcial (sincronização de pauta) | não verificado | pequena a média (calculadora de 1 a 500 ou mais pessoas) | LS-P, LS-M |
| Workleap Officevibe | sim | sim | sim | não verificado | pequena e média nos planos Standard e Pro; grande no Enterprise (mais de 250 pessoas) | WL-O, WL-P |
| Fellow | sim | parcial (captura áudio de Slack Huddles; integração de 1:1 não verificada) | sim (captura de reuniões) | sim (plataforma não especificada) | pequena a grande (Free até Enterprise) | FEL-P, FEL-H |
| Bonusly | sim | sim | sim | sim (iOS e Android) | pequena a grande (sem limite de usuários) | BON-P |
| Feedz (TOTVS) | sim | não verificado | não verificado | não verificado | pequena a grande, a partir de 25 pessoas | FDZ |
| Qulture.Rocks | sim (navegador, sem instalação) | não verificado | não verificado | sim (app mobile citado no FAQ) | média e grande, em geral a partir de 30 pessoas (FAQ) | QR |
| Formbricks | sim (auto-hospedado) | não verificado | não verificado | SDKs de Android e iOS no repositório | qualquer porte, exige quem opere o servidor | FB-P, FB-GH |

## 3. Referências de faixa sugeridas

| Faixa | Ferramenta | Motivo |
|---|---|---|
| Mais barata | Formbricks Community Edition | Custo de licença zero, AGPLv3 lida no repositório, assentos ilimitados. Cobre a pesquisa de clima e pulso (eNPS) com dados no próprio servidor. Não cobre 1:1 nem feedback: o time completa com um documento de pauta compartilhado. O custo real é operar o servidor. |
| Melhor custo-benefício | Lattice (Engagement US$ 4 mais Goals & OKRs US$ 8 por assento/mês) | É o menor preço público lido que cobre os quatro itens do escopo: pulso e eNPS, 1:1, feedback e metas (Meetings e Feedback vêm em qualquer módulo base). Ressalva: contrato mínimo de US$ 4.000 por ano. Abaixo desse volume, o 15Five Total Platform (US$ 16, sem mínimo informado) cobre o mesmo escopo. |
| Qualidade máxima | Culture Amp (Full Platform: Engage e Perform) | Cobre clima, 1:1, feedback contínuo e metas, tem serviço de ciência de pessoas, benchmarks e faixa própria para grandes empresas (1.000 ou mais pessoas), com integração a Slack e Teams. Preço sob consulta. |

Alternativa brasileira para a faixa de qualidade, se contrato, suporte e nota em real pesarem: Qulture.Rocks, que cobre todo o escopo (clima, 1:1, feedback, elogios e metas) e atende de média a grande empresa, também com preço sob consulta.

# Privacidade: encarregado (DPO) na LGPD e panorama de jurisdições

Estado: **pesquisa para revisão do dono, em 2026-12-05**. Insumo da decisão DD2 (`.kiro/specs/lacunas-por-papel/areas/dados.md`) e da decisão D11 (`docs/registros/decisoes-do-dono-2026-12-05.md`). Nada daqui entra no guia ou no catálogo antes da decisão.

## Aviso

**Isto não é parecer jurídico e não substitui validação por profissional habilitado.** É um levantamento de fontes primárias, com a data de acesso de cada fato. O que não foi aberto ou confirmado em fonte primária está marcado "não verificado". Leis e regulamentos mudam: confira a versão vigente antes de decidir.

Acesso: todas as leituras foram feitas em **2026-12-05**.

## Resumo

1. LGPD, art. 41, caput: o **controlador deve indicar encarregado**. Para o **operador**, a Resolução CD/ANPD 18/2024 (art. 6º) torna a indicação facultativa e boa prática de governança.
2. O encarregado pode ser **pessoa natural** (do quadro ou externa) ou **pessoa jurídica**, sem exigência de certificação ou inscrição (Res. 18/2024, arts. 12 e 14).
3. **Agentes de tratamento de pequeno porte** são dispensados de indicar encarregado, mas devem manter canal de comunicação com o titular (Res. CD/ANPD 2/2022, art. 11). A dispensa não vale para quem faz tratamento de alto risco (art. 3º da mesma resolução).
4. Atribuições: receber reclamações dos titulares, receber comunicações da ANPD, orientar funcionários e contratados e executar o que o agente determinar (LGPD, art. 41, § 2º; Res. 18/2024, arts. 15 e 16).
5. Incidente: comunicar ANPD e titular em **3 dias úteis** do conhecimento, quando houver risco ou dano relevante (Res. CD/ANPD 15/2024, arts. 6º e 9º); prazo em dobro para pequeno porte; registro guardado por no mínimo 5 anos (art. 10).
6. Retenção: a LGPD não fixa prazo; manda eliminar após o término do tratamento, com exceções (arts. 15 e 16).
7. Fora do Brasil: o DPO é obrigatório por gatilho na UE (GDPR, art. 37) e no Reino Unido; na Califórnia (CCPA) não achei DPO no texto lido; na Índia, só para "Significant Data Fiduciary" (DPDP Act, art. 10); no Canadá, exige-se pessoa responsável (PIPEDA, princípio 4.1).
8. Aplicação extraterritorial é regra em LGPD (art. 3º), GDPR (art. 3º, 2) e DPDP (art. 3º, b), então um projeto internacional deve registrar a jurisdição dos titulares, não só a da empresa.

## Brasil

### Obrigatoriedade

- "O controlador deverá indicar encarregado pelo tratamento de dados pessoais." Lei 13.709/2018 (LGPD), art. 41, caput. Fonte: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm (acessado em 2026-12-05). Versão lida: texto compilado com a marca mais recente "Redação dada pela Lei nº 15.352, de 2026". **Verificado.**
- Definição: encarregado é a "pessoa indicada pelo controlador e operador para atuar como canal de comunicação" entre controlador, titulares e ANPD (art. 5º, VIII, na redação da Lei 15.352/2026, que acrescentou a indicação pelo operador). Fonte: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15352.htm (acessado em 2026-12-05). A Lei 15.352, de 25/02/2026, também reorganizou a ANPD como autarquia de natureza especial (art. 55-A) e, segundo a leitura feita, não alterou o art. 41. **Verificado** (leitura por resumo da página; o texto integral do art. 5º, VIII, após a lei, não foi conferido palavra por palavra).
- Aplicação territorial (art. 3º): a lei vale para tratamento realizado no Brasil, que vise oferta a pessoas no Brasil ou cujos dados tenham sido coletados no Brasil, independentemente de onde esteja a empresa ou o dado. Mesma fonte do art. 41. **Verificado** (paráfrase; inciso a inciso não conferido).
- Operador: a indicação "é facultativa e será considerada política de boas práticas de governança" (Res. CD/ANPD 18/2024, art. 6º). Entes públicos devem indicar quando tratam dados pessoais (art. 5º). **Verificado** (ver nota de fonte abaixo).

### Quem pode exercer

- Pode ser "uma pessoa natural, integrante do quadro organizacional do agente de tratamento ou externo a esse; ou uma pessoa jurídica" (Res. 18/2024, art. 12). Não exige inscrição em entidade, certificação ou formação específica (art. 14). Precisa comunicar-se com titulares e ANPD em português (art. 13). A indicação é por ato formal escrito, datado e assinado (art. 3º, § 1º). O agente define as qualificações necessárias (art. 7º).
- Conflito de interesse: o encarregado pode acumular funções e atender mais de um agente se houver atendimento pleno e inexistir conflito; o conflito inclui acumular com funções que decidam estrategicamente sobre o tratamento (art. 19, § 1º, II). Constatado o risco, o agente deve não indicar, mitigar ou substituir (art. 21, parágrafo único). O desempenho das atribuições não transfere ao encarregado a responsabilidade perante a ANPD pela conformidade (art. 17).
- Deveres do agente: prover recursos, garantir autonomia técnica, acesso à alta gestão e canal ágil para titulares (art. 10). Identidade e contato públicos, em local de destaque no sítio (art. 9º).
- Fonte: Resolução CD/ANPD 18, de 16/07/2024 (DOU de 17/07/2024), https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-18-de-16-de-julho-de-2024-572632074 (acessado em 2026-12-05). **Nota de fonte:** a página do DOU não abriu na ferramenta; li o texto em uma cópia impressa da própria página do DOU hospedada em site de governo estadual (impressão de 30/06/2025, com o aviso de que não substitui a versão certificada). A página de regulamentações da ANPD lista a resolução como vigente "com as alterações da retificação de 18/08/2025" (https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd, acessado em 2026-12-05). O conteúdo dessa retificação **não foi verificado**.
- Guia orientativo oficial: ANPD, "Atuação do Encarregado pelo Tratamento de Dados Pessoais", publicado em 2024-12-19 (https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-lanca-guia-sobre-atuacao-do-encarregado, acessado em 2026-12-05). O texto do guia não foi lido (PDF aberto só em metadados). **Não verificado** quanto ao conteúdo do guia.

### Dispensa para agentes de tratamento de pequeno porte

- Resolução CD/ANPD 2, de 27/01/2022, art. 11: esses agentes "não são obrigados a indicar o encarregado"; devem disponibilizar canal de comunicação com o titular (art. 11, § 1º; repetido na Res. 18/2024, art. 3º, § 3º).
- Enquadramento (art. 2º): microempresas, empresas de pequeno porte, startups e outros entes definidos. Exclusões (art. 3º): quem realiza tratamento de alto risco para os titulares, tem receita acima do limite ou integra grupo econômico que a ultrapassa. As dispensas não afastam bases legais e princípios (art. 6º) e a ANPD pode exigir o que foi dispensado conforme risco e volume (art. 16).
- Outras flexibilizações listadas: registro de operações simplificado, política de segurança simplificada, prazo em dobro para direitos do titular e para comunicação de incidente.
- Base legal da dispensa: LGPD art. 41, § 3º (a ANPD pode prever dispensa conforme natureza, porte ou volume) e art. 55-J, XVIII (normas simplificadas para micro, pequenas e startups).
- Fonte: https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022 (acessado em 2026-12-05). **Verificado** em resumo da página (artigos citados conforme o resumo). Os limites de receita e os critérios exatos de "alto risco" (art. 4º da resolução) **não foram verificados**.

### Atribuições

- LGPD art. 41, § 2º: (I) aceitar reclamações e comunicações dos titulares, prestar esclarecimentos e adotar providências; (II) receber comunicações da ANPD e adotar providências; (III) orientar funcionários e contratados sobre as práticas de proteção de dados; (IV) executar as demais atribuições determinadas pelo controlador ou por normas complementares. **Verificado** (fonte do art. 41 acima).
- Res. 18/2024, arts. 15 e 16: repete esses itens e acrescenta assistência ao agente em incidentes, registro das operações, relatório de impacto, medidas de segurança, contratos, transferências internacionais, programa de governança e privacidade por padrão. **Verificado** (nota de fonte acima).

### Incidente de segurança

- LGPD art. 48, caput: o controlador comunica à ANPD e ao titular o incidente "que possa acarretar risco ou dano relevante aos titulares". O § 1º manda comunicar em "prazo razoável, conforme definido pela autoridade nacional" e fixa conteúdo mínimo. **Verificado.**
- Res. CD/ANPD 15, de 24/04/2024: prazo de **três dias úteis**, contado do conhecimento de que o incidente afetou dados pessoais, ressalvado prazo de lei específica (art. 6º, caput e § 1º); mesmo prazo para o titular (art. 9º). Informação complementar fundamentada em até 20 dias úteis. Risco relevante exige afetar significativamente direitos fundamentais e, cumulativamente, envolver ao menos um critério: dados sensíveis, de crianças, adolescentes ou idosos, financeiros, de autenticação, sob sigilo legal ou em larga escala (art. 5º). Prazos em dobro para agentes de pequeno porte (art. 6º, § 8º e art. 9º, § 6º; também art. 14, II, da Res. 2/2022 na redação dada).
- Registro: o controlador mantém o registro de todo incidente, inclusive o não comunicado, por no mínimo **cinco anos** do registro, salvo obrigação adicional (art. 10, nos termos do texto lido).
- Fontes: página oficial da ANPD sobre o comunicado de incidente, https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis (acessado em 2026-12-05, confirma três dias úteis, arts. 6º e 9º e 20 dias úteis); texto da resolução lido em cópia da publicação do DOU hospedada em site de governo estadual (a página do DOU, https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024, não abriu). **Verificado**, com a ressalva de cópia.

### Retenção

- LGPD art. 15: o tratamento termina quando a finalidade é atingida ou os dados deixam de ser necessários, acaba o prazo, o titular pede (inclusive revogando consentimento) ou a ANPD determina. Art. 16: os dados são eliminados após o término, autorizada a conservação para cumprimento de obrigação legal, estudo por órgão de pesquisa, transferência a terceiro nos termos da lei e uso exclusivo do controlador, anonimizado. Art. 6º traz os princípios de finalidade e necessidade. Fonte: texto compilado da LGPD (link acima). **Verificado** (paráfrase do resumo da página).
- Não há na LGPD um prazo numérico geral de guarda. Prazos específicos (por exemplo fiscais, trabalhistas, do Marco Civil da Internet) vêm de outras leis e **não foram verificados** nesta pesquisa.
- Existe resolução da ANPD sobre retenção ou eliminação? Na página de regulamentações não achei ato sobre o tema (varredura de 2026-12-05). **Não verificado** que não exista.

## Panorama internacional

| Jurisdição | DPO ou equivalente obrigatório? | Gatilho | Aplicação extraterritorial | Fonte (acesso 2026-12-05) | Estado |
|---|---|---|---|---|---|
| Brasil (LGPD) | Sim, o controlador indica encarregado; dispensa para pequeno porte sem alto risco | Ser controlador (art. 41); dispensa pela Res. 2/2022 | Sim (art. 3º): tratamento no Brasil, oferta a pessoas no Brasil ou coleta no Brasil | planalto.gov.br (LGPD) e gov.br/anpd (acima) | Verificado |
| União Europeia (GDPR, Reg. 2016/679) | Sim, nos casos do art. 37(1): autoridade pública; atividade principal com monitoramento regular e sistemático em larga escala; atividade principal com tratamento em larga escala de categorias especiais ou dados criminais. Nos demais casos é facultativo, salvo lei nacional que exija (art. 37(4)) | Natureza da atividade principal e escala; pode ser pessoa do quadro ou prestador (art. 37(6), não conferido) | Sim (art. 3(2)): oferta de bens ou serviços a pessoas na UE ou monitoramento de comportamento na UE. Quem não está na UE designa por escrito um representante na UE (art. 27), com exceções para tratamento ocasional de baixo risco e autoridades. Notificação de violação à autoridade em até 72 horas quando viável (art. 33(1)) | https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679 | Verificado (arts. 3, 27, 33, 37(1) a (5) lidos; art. 37(6), 38 e 39 não conferidos) |
| Reino Unido (UK GDPR e Data Protection Act 2018) | Sim, nos mesmos três casos do GDPR; pequena organização dificilmente precisa | Autoridade pública; atividade principal com monitoramento ou categorias especiais em larga escala | O texto legal na legislation.gov.uk não abriu; extraterritorialidade e representante no Reino Unido **não verificados** | ICO, https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/guide-to-accountability-and-governance/data-protection-officers/ (só trecho de resultado de busca; a página bloqueou a leitura direta) | Parcial. O efeito da Data (Use and Access) Act 2025 sobre o tema: não verificado |
| EUA, Califórnia (CCPA/CPRA, Civ. Code 1798.100 e seguintes) | Não achei DPO no texto lido (busca por "data protection officer" sem ocorrência) | A lei vale para "business" que faz negócios na Califórnia e atinge um limite: receita bruta anual acima de US$ 25 milhões (valor ajustável por índice), compra, vende ou compartilha dados de 100 mil ou mais consumidores ou domicílios, ou 50% ou mais da receita vem de vender ou compartilhar dados (art. 1798.140(d)). Exige informar prazo de retenção por categoria e proíbe reter além do razoavelmente necessário (art. 1798.100(a)(3)) | Não por território dos titulares em termos expressos: o gatilho é "fazer negócios na Califórnia" mais o limite. Alcance além disso não verificado | https://cppa.ca.gov/regulations/pdf/cppa_act.pdf (texto "effective 7/15/2024, AB 3286 update", postado em agosto de 2024) | Verificado para o texto lido; **o texto atual em 2026, os valores ajustados e regulamentos novos (riscos, auditoria, decisões automatizadas) não foram verificados** |
| EUA, outros estados | Não verificado | Não verificado | Não verificado | Nenhuma fonte primária aberta | Não verificado |
| Canadá (PIPEDA, S.C. 2000, c. 5) | Não há "DPO" por esse nome, mas a organização deve designar indivíduo responsável pela conformidade (Anexo 1, princípio 4.1), cuja identidade deve ser divulgada quando solicitada (4.1.2) | Toda organização sujeita à lei | Não verificado | https://laws-lois.justice.gc.ca/eng/acts/P-8.6/FullText.html (lei vigente até 2026-11-12, última alteração 2025-03-04) | Verificado para o princípio 4.1; extraterritorialidade não verificada |
| Índia (DPDP Act 2023) | Sim, só para "Significant Data Fiduciary" notificado pelo governo: DPO sediado na Índia, indivíduo responsável perante o conselho, ponto de contato para reclamações (art. 10(2)(a)); exige também auditor independente e avaliação de impacto periódica | Notificação pelo governo central com base em volume e sensibilidade dos dados, risco, soberania e outros (art. 10(1)) | Sim (art. 3(b)): tratamento fora da Índia ligado a oferta de bens ou serviços a pessoas na Índia | Texto da Lei no Gazette of India, Extraordinary, 12/08/2023, publicado pelo MeitY (PDF lido) | Verificado para o texto da lei; regras de aplicação (Rules) e quais entes foram notificados **não verificados** |
| Singapura (PDPA), China (PIPL), África do Sul (POPIA), outros | Não verificado | Não verificado | Não verificado | A página oficial de Singapura bloqueou a leitura; as demais não foram abertas | Não verificado |

## O que isso muda para o kit

Contexto: a decisão D11 (2026-12-05) pede um papel novo de apoio à decisão sobre privacidade, humano ou agente de apoio, que traz insights; o decisor é a PM, com base em dados; o kit não afirma "a lei exige" sem fonte; insight de agente não é parecer jurídico.

1. **Variável de jurisdição do projeto.** Dado que LGPD, GDPR e DPDP têm alcance por localização dos titulares e não só da empresa, o projeto deveria declarar: onde os titulares estão (lista de jurisdições), onde a organização está estabelecida, se atua como controlador ou operador, porte (para a dispensa brasileira), e se faz tratamento de alto risco (sensíveis, larga escala, crianças). Cada valor deve apontar para a nota da jurisdição com fonte e data. Sugestão de rótulo: "jurisdições dos titulares", multivalorada.
2. **Insumos para o papel de apoio à decisão.** Perguntas que o papel deve fazer e o que a fonte permite responder:
   - Há encarregado indicado e publicado? (LGPD art. 41; Res. 18/2024 art. 9º). Se o agente é de pequeno porte, há canal com o titular? (Res. 2/2022 art. 11).
   - O encarregado tem conflito de interesse? (Res. 18/2024 arts. 19 a 21). Isso pesa contra acumular a função com quem decide sobre o tratamento, o que afeta quem aprova gates de privacidade.
   - Quem decide a comunicação de incidente e em que prazo? (3 dias úteis no Brasil; 72 horas no GDPR; ver tabela).
   - Qual a regra de retenção e quem guarda o registro de incidente (5 anos no Brasil)?
   - O projeto tem titulares na UE, no Reino Unido, na Índia ou na Califórnia? Cada resposta abre perguntas próprias (representante na UE, DPO por gatilho, limites do CCPA).
3. **Decisão DD2 (quem aprova os gates de privacidade).** A recomendação das specs (opção A, papel humano novo de encarregado, sem agente) parte de "a lei pede um encarregado". A pesquisa mostra que a frase é **verdadeira só em parte**: obrigatória para o controlador em geral, dispensável para pequeno porte sem alto risco, facultativa para operador, e que o encarregado é canal de comunicação e orientação, sem responsabilidade pela conformidade (Res. 18/2024, art. 17), podendo ser pessoa externa ou jurídica. Logo, o papel do kit não deve ser apresentado como "o DPO da lei". Cabe tratá-lo como papel de apoio à decisão, com a decisão final da PM (D11), e deixar a indicação do encarregado legal como item do checklist do projeto. Quando um gate de privacidade citar obrigação legal, a nota deve trazer fonte e data e o aviso de que não é parecer.
4. **Texto do kit.** Qualquer afirmação "a lei exige" deve citar artigo, URL e data; o que está "não verificado" aqui não pode virar afirmação no guia.

## Lacunas e o que ainda precisa de validação jurídica

- Art. 5º, VIII da LGPD após a Lei 15.352/2026: conferir se a redação (indicação "pelo controlador e operador") altera a facultatividade para o operador prevista na Res. 18/2024, art. 6º. Possível tensão não analisada. A ANPD pode ter planejado ajustar a regulamentação (a lei prevê divulgação de planejamento em até 30 dias, art. 16); o resultado **não foi verificado**.
- Conteúdo da retificação de 18/08/2025 da Res. 18/2024 e texto do guia da ANPD sobre o encarregado.
- Critérios de porte e de alto risco (Res. 2/2022, arts. 2º a 4º) em detalhe, e como se aplicam a startups e a produtos de IA.
- Textos oficiais abertos só em cópia ou resumo: Res. 18/2024 e Res. 15/2024 (cópias do DOU em site estadual), Res. 2/2022 e LGPD (leitura resumida). Recomenda-se conferir no DOU certificado.
- Prazos setoriais de retenção e eventual resolução da ANPD sobre retenção.
- Reino Unido: texto legal e efeitos da Data (Use and Access) Act 2025. Califórnia: versão vigente em 2026 e regulamentos. Demais estados dos EUA, Singapura, China, África do Sul e outros: não pesquisados em fonte primária.
- GDPR: art. 37(6), 38 e 39 (posição, independência e tarefas do DPO) não foram conferidos no texto; guias do EDPB e leis nacionais da UE (por exemplo, obrigação nacional de DPO por número de funcionários) não foram levantados.
- Reconhecimento de adequação da UE pelo Brasil: a página de regulamentações da ANPD lista a Resolução 32/2026 (26/01/2026) como reconhecendo a UE como adequada para transferências internacionais, mas o texto **não foi lido**.
- Toda aplicação a um caso concreto exige profissional habilitado.

# Evidence inventory: security context catalog

**Pesquisa verificada em:** 2026-11-28 (UTC, data do ambiente de pesquisa)
**Status:** pesquisa concluída e implementação autorizada pela aprovação explícita do mantenedor. Conteúdo publicado em pt-BR; não foi criado overlay `en`, pois a convenção atual usa fallback para padrões sem tradução.

## Limite editorial

O catálogo deve ser curado, pequeno e revisável, não um inventário exaustivo de malware, campanhas, CVEs, IOCs ou técnicas ofensivas. A seleção deve cobrir somente conceitos úteis para decisões de engenharia e para o fluxo `seguranca`: famílias/comportamentos de malware, classes de ataque em web/API/identidade/supply chain/mobile/LLM e práticas defensivas compartilhadas. Cada nota deve ter uma única categoria primária: `categoria:malware`, `categoria:ataque`, `categoria:defesa` ou `categoria:referencia_owasp`. O texto público deve permanecer defensivo, sem payloads, exploração reproduzível, evasão ou malware funcional.

## OWASP: edição observada e URL primária

| Lista | Edição verificada na fonte oficial | URL oficial exata | Data da verificação | Observação de versão |
| --- | --- | --- | --- | --- |
| OWASP Top 10 | **2025** | https://owasp.org/projects/top-ten/ | 2026-11-28 | A página oficial também expõe links para 2021 e 2017. `2025` é a edição atual exibida na página principal consultada. |
| OWASP API Security Top 10 | **2023** | https://api-security.owasp.org/ | 2026-11-28 | A página do projeto lista `API1:2023` a `API10:2023` e links arquivados de 2019. A URL antiga `https://owasp.org/API-Security/` redireciona para o projeto; usar a URL final/canônica após confirmação. |
| OWASP Top 10 for LLM Applications | **2026** | https://genai.owasp.org/top-10-for-llm-applications-2026/ | 2026-11-28 | A página geral https://genai.owasp.org/llm-top-10/ mantém 2025 e 2023/24 no histórico e aponta para a página 2026. A spec atual contém a URL anterior `https://genai.owasp.org/llm-top-10/`; ela precisa ser atualizada na implementação ou a referência deve explicar que é índice histórico. |
| OWASP Mobile Top 10 | **2024** | https://owasp.org/www-project-mobile-top-10/ | 2026-11-28 | A página oficial anuncia “Mobile Top 10 2024: Final Release Updates” e também contém material histórico de 2015. A edição 2024 é a mais recente explicitamente exibida na página consultada. |

### Evidência primária observada

- A página Top 10 exibiu os títulos `OWASP Top 10 2025`, `OWASP Top 10 2021` e `OWASP Top 10 2017 (PDF)`.
- A página API exibiu os riscos `API1:2023` a `API10:2023`, incluindo `API10:2023 Unsafe Consumption of APIs`.
- A página LLM 2026 declarou “2026 Top 10 Critical Security Risks for LLM Applications”, publicou a página em 2026-10-27 e listou itens com identificadores `LLM01:2026` em diante.
- A página Mobile exibiu “Mobile Top 10 2024: Final Release Updates” e “Mobile Top 10 list for 2024 is out now”.

As páginas acima são as fontes de edição e títulos. Na implementação, a matriz de cada referência deve copiar todos os identificadores e títulos oficiais da edição escolhida, sem inferir itens a partir de outra edição.

## Convenções do repositório confirmadas

- Conteúdo nasce em `content/pt-BR`; overlay `content/en` só é criado se o inventário confirmar que a convenção exige o arquivo.
- Padrões usam Markdown com front matter. O template de `rbac.md` usa `id`, `tipo: padrao`, `nome`, `descricao`, `fonte_ids`, `fontes`, `tags`, relações e `dataVerificacao` no nível superior.
- `fontes` aceita exatamente `id`, `tipo`, `titulo`, `link`, `status_revisao` e `proxima_revisao`, conforme `docs/content-contract.md`. A fonte também precisa aparecer em `fonte_ids`; links devem ser HTTPS.
- `dataVerificacao` é uma data ISO no nível superior da nota. O contrato de `fontes` não possui campo `versao`; a edição OWASP deve ficar no título e no corpo da referência.
- IDs estáveis vivem em `content/ids.lock.json`. Os IDs existentes relevantes são `rbac`, `abac`, `access_control_list`, `anti_corruption_layer`, `chain_of_responsibility` e `middleware`; nenhum deve ser reutilizado ou renomeado.
- Relações usam wikilinks resolvíveis. RBAC já aponta para `[[middleware|Middleware]]` e, separadamente, para `[[chain_of_responsibility|Chain of Responsibility]]`; essa distinção deve permanecer.
- A demanda existente é `content/guide/demandas/seguranca.yaml`, ainda em rascunho. Referências futuras devem ser mínimas, usar IDs válidos de técnicas e preservar raias, estados, artefatos e decisões.
- `content/guide/catalogos/fontes.yaml` está vazio, portanto não há registro global de fontes a reutilizar. As fontes inline e `fonte_ids` são o padrão observado.

## Fontes primárias candidatas e fatos a extrair

### Malware e vírus

- NIST CSRC, **Malware**: https://csrc.nist.gov/glossary/term/malware
  - Extrair a definição de malware, diferença entre código malicioso e incidente, data/estado da entrada e termos relacionados.
- NIST CSRC, **Computer Virus**: https://csrc.nist.gov/glossary/term/computer_virus
  - Extrair a distinção entre vírus e malware em geral. Não tratar “vírus” como sinônimo de qualquer malware.
- CISA, **Malware, Phishing, and Ransomware**: https://www.cisa.gov/topics/cyber-threats-and-advisories
  - Usar somente para linguagem defensiva, impactos e orientação de resposta; registrar a página específica consultada e a data quando a implementação selecionar uma família.
- MITRE ATT&CK Enterprise, técnicas e software: https://attack.mitre.org/techniques/enterprise/ e https://attack.mitre.org/software/
  - Usar para separar comportamento/técnica de família de malware ou software nomeado. Não transformar o catálogo curado em inventário de grupos, campanhas ou IOCs.

Fatos necessários por nota: definição, comportamento distintivo, impacto provável, sinais/telemetria em nível defensivo, controles de prevenção/detecção/contenção/recuperação, limites do controle e fonte datada. Famílias candidatas a avaliar, não pré-aprovadas: ransomware, worm, trojan, spyware, rootkit, botnet, wiper e cryptominer.

### Técnicas de ataque

- MITRE ATT&CK Enterprise: https://attack.mitre.org/techniques/enterprise/
- OWASP Web Security Testing Guide: https://owasp.org/www-project-web-security-testing-guide/
- OWASP API Security Project, edição 2023: https://api-security.owasp.org/
- OWASP Mobile Application Security: https://mas.owasp.org/
- OWASP GenAI Security Project, edição 2026: https://genai.owasp.org/top-10-for-llm-applications-2026/

Fatos necessários por classe: pré-condição/abuso em linguagem não operacional, superfície afetada, impacto, sinais, defesa compartilhada aplicável, relação para a referência OWASP quando houver correspondência direta e uma justificativa quando não houver. A matriz deve distinguir vulnerabilidade, técnica de ataque e ameaça, evitando usar um item OWASP como se fosse uma família de malware.

### Práticas defensivas compartilhadas

- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
  - Fontes candidatas para autenticação, autorização, controle de acesso, validação de entrada, gestão de segredos, logging, criptografia e proteção de APIs.
- OWASP Application Security Verification Standard: https://owasp.org/www-project-application-security-verification-standard/
  - Requisitos verificáveis e limites para controles de aplicação.
- OWASP Secure Coding Practices Quick Reference Guide: https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/
  - Práticas de desenvolvimento seguro e validação, sem prometer prevenção absoluta.
- NIST Secure Software Development Framework: https://csrc.nist.gov/Projects/ssdf
  - Threat modeling, verificação, gestão de vulnerabilidades e resposta no ciclo de desenvolvimento.
- NIST Cybersecurity Framework 2.0: https://www.nist.gov/cyberframework
  - Vocabulário para governança, identificação, proteção, detecção, resposta e recuperação.

A implementação precisa registrar por defesa: ameaças reduzidas, fase do controle (prevenção, detecção, contenção ou recuperação), limites de aplicabilidade, relação com `seguranca` e ao menos uma fonte oficial adequada.

## Decisões de implementação

- O recorte usa 29 notas novas: 9 defesas, 8 famílias/comportamentos de malware, 8 classes de ataque e 4 referências OWASP. A seleção é curada e não exaustiva.
- Foram usadas as edições OWASP 2025, API 2023, LLM 2026 e Mobile 2024, todas verificadas em 2026-11-28.
- A matriz LLM usa a URL específica da edição 2026; a URL de índice permanece apenas como navegação histórica na pesquisa.
- As fontes complementares seguem `tipo: artigo`, sem alteração do schema.

## Perguntas de fonte ainda abertas

1. O mantenedor aceita a data de verificação do ambiente, **2026-11-28**, e as edições futuras em relação ao histórico existente do repositório?
2. A referência LLM deve usar a edição atual `2026` e sua URL específica, substituindo a URL de índice da spec, ou deve manter o índice como fonte de navegação adicional?
3. Para API, a URL canônica publicada será `https://api-security.owasp.org/` ou a página de projeto redirecionada `https://owasp.org/API-Security/`? Registrar a URL final e, se útil, a URL de entrada como alias.
4. Para Mobile, confirmar se a página do projeto é suficiente como fonte da lista 2024 ou se a implementação deve citar também o artefato/download oficial específico da edição final.
5. Quais famílias de malware e classes de ataque entram no recorte mínimo? A spec define critérios, mas não fixa uma contagem; essa decisão deve preceder a implementação.
6. O mapeamento de cada item OWASP para uma defesa compartilhada será direto, transversal ou vazio com justificativa? Não preencher lacunas apenas por semelhança textual.
7. As páginas NIST, CISA, MITRE e OWASP Cheat Sheets selecionadas devem ser registradas como `tipo: artigo` no contrato atual, ou o mantenedor deseja ampliar o vocabulário de tipos em uma entrega separada?

## Gate

Este inventário informa a implementação, mas não a autoriza. A próxima etapa deve obter aprovação explícita do mantenedor para o recorte e resolver as perguntas de fonte relevantes antes de editar catálogo, fundamentos, demanda, IDs ou overlays.

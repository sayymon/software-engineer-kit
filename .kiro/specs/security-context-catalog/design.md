# Design: Security Context Catalog

## Overview

A entrega adicionará conteúdo editorial ao modelo existente do Kit usando Markdown com front matter para padrões, YAML para técnicas e demanda, JSON para IDs estáveis e TypeScript/Node para validação. O desenho escolhe notas curadas por conceito, com classificação por tags canônicas e relações para defesas compartilhadas, em vez de uma nota duplicada para cada lista OWASP. OWASP será tratado como fonte de referência: cada lista mantém sua edição confirmada e seus itens oficiais, enquanto os riscos apontam para fundamentos defensivos reutilizáveis. A implementação fica bloqueada até aprovação explícita do mantenedor e até a confirmação das quatro edições nas fontes oficiais.

As URLs canônicas de pesquisa são `https://owasp.org/projects/top-ten/`, `https://api-security.owasp.org/`, `https://genai.owasp.org/top-10-for-llm-applications-2026/` e `https://owasp.org/www-project-mobile-top-10/`. A implementação deve registrar em uma matriz de pesquisa a edição declarada pela fonte, a data ISO real, a URL final e o status. Uma edição não confirmada bloqueia a referência correspondente, sem publicação de uma versão inferida.

## Architecture

O fluxo de conteúdo será: padrão Markdown em `content/pt-BR/fundamentals/patterns/` -> técnica em `content/guide/catalogos/tecnicas.yaml` quando o conceito precisar aparecer em uma tarefa -> referência mínima em `content/guide/demandas/seguranca.yaml` -> IDs em `content/ids.lock.json` -> índice e links gerados pelo build. A implementação deve primeiro comparar os templates de `rbac.md`, `abac.md`, `access_control_list.md` e `middleware.md` e os campos da técnica e da demanda antes de criar arquivos.

A classificação será feita somente por tags livres já suportadas pelo schema. Cada nota terá exatamente uma das tags primárias `categoria:malware`, `categoria:ataque`, `categoria:defesa` ou `categoria:referencia_owasp`, além das tags de domínio existentes quando úteis. Essa codificação é validável por script e não exige alterar JSON Schema. A implementação não criará um campo `categoria` novo nem usará `tipo` para representar a categoria editorial. Famílias como ransomware, worm, trojan, spyware, rootkit, botnet, wiper e cryptominer entram somente se passarem pelos critérios de seleção. Ataques serão recortados para classes úteis em web, API, identidade, supply chain, mobile e LLM. Defesas serão conceitos reutilizáveis, como menor privilégio, gestão de segredos, validação, criptografia, logging, gestão de dependências, threat modeling, testes e resposta a incidentes.

A matriz OWASP será um artefato editorial dentro de cada uma das quatro notas de referência, com uma tabela contendo `id_oficial`, `titulo_oficial`, `defesa_ids` e `justificativa_sem_mapeamento`. A tabela deve cobrir todos os itens da edição confirmada. `defesa_ids` conterá zero ou mais IDs canônicos. Quando não houver correspondência direta, `defesa_ids` ficará vazio e `justificativa_sem_mapeamento` explicará se o item é contextual, transversal ou exige uma defesa ainda fora do recorte. A matriz evita mapeamento por mera semelhança textual e torna a revisão repetível.

A relação de autorização será preservada em camadas: RBAC, ABAC e Access Control List continuam modelos de decisão; Middleware continua mecanismo de pipeline e enforcement; `anti_corruption_layer` continua padrão de integração apesar do alias ACL; `chain_of_responsibility` continua padrão de composição. A correção exigida consiste em garantir, por teste estrutural, que a relação de enforcement de RBAC contenha exatamente `[[middleware|Middleware]]`. Se RBAC mantiver uma relação com Chain of Responsibility, o alvo deverá ser `[[chain_of_responsibility|Chain of Responsibility]]`, nunca `Middleware`.

### Alternatives and trade-offs

Um catálogo exaustivo foi rejeitado porque envelhece rapidamente, aumenta ruído e comunica cobertura falsa. Uma nota independente para cada item de cada lista OWASP foi rejeitada porque duplica conceitos e cria divergências de manutenção. Criar uma taxonomia nova no schema foi rejeitado nesta entrega porque tags canônicas existentes representam a distinção com menor risco. A alternativa escolhida equilibra utilidade, auditabilidade e custo de revisão.

## Components and Interfaces

### Fundamentos e referências

- `content/pt-BR/fundamentals/patterns/`: adicionar notas compatíveis com o tipo `padrao`, seguindo o template dos padrões de segurança existentes. Cada nota terá `id`, `tipo`, `nome`, `descricao`, `fonte_ids`, `fontes`, `dataVerificacao`, `tags`, relações aceitas pelo schema e conteúdo defensivo.
- Referências OWASP: criar quatro notas de padrão ou outro tipo já suportado somente após confirmar o template adequado. Cada nota terá URL oficial, edição confirmada no `titulo` da entrada de `fontes`, `dataVerificacao` no nível superior e matriz completa de itens no corpo Markdown.
- Malware e ataques: descrever definição, impacto, sinais de risco e mitigação em nível defensivo. Não conter comandos, payloads, exploração reproduzível ou instruções de evasão.

### Catálogo de técnicas

- `content/guide/catalogos/tecnicas.yaml`: adicionar técnicas somente quando o fluxo ou o catálogo já exigir uma técnica, usando os campos e estilo de `tec_rbac`, `tec_abac`, `tec_access_control_list` e `tec_middleware`.
- Cada técnica deve apontar para uma nota de padrão com wikilink, declarar quando usar/evitar, aplicação segura e resultado esperado. A técnica não duplica a nota completa.

### Demanda de Segurança

- `content/guide/demandas/seguranca.yaml`: adicionar referências nos pontos existentes de triagem, correção, testes ou contenção somente quando a prática for aplicável. Preservar estados, raias, artefatos, papéis e exemplos existentes.
- Usar IDs de técnicas nos campos `tecnicas`, nunca caminhos Markdown. Toda referência deve explicar o motivo e resolver para uma técnica existente.

### IDs e relações

- `content/ids.lock.json`: adicionar apenas IDs novos após verificar colisões. Não alterar IDs existentes.
- Relações em notas usarão o formato já adotado, como `[[id|Nome]]`, e campos de relações existentes. Toda relação nova será validada antes de publicação.

## Data Models

O schema atual de `padrao` e `tecnica` aceita `fontes` inline apenas com `id`, `tipo`, `titulo`, `link`, `status_revisao` e `proxima_revisao`, além de `fonte_ids` e `dataVerificacao` no nível da nota. Portanto, a implementação seguirá este contrato compatível:

```yaml
id: <stable_id>
tipo: padrao
nome: <nome pt-BR>
fonte_ids: [<source_id>]
fontes:
  - id: <source_id>
    tipo: artigo
    titulo: <fonte oficial incluindo a edição confirmada>
    link: <official_url>
    status_revisao: revisada
    proxima_revisao: <YYYY-MM-DD>
dataVerificacao: <YYYY-MM-DD>
tags:
  - categoria:<malware|ataque|defesa|referencia_owasp>
```

A edição não será gravada em um campo `versao` dentro de `fontes`, porque o schema rejeita esse campo. Para OWASP, a edição confirmada ficará no título da fonte e no corpo da nota, enquanto `dataVerificacao` ficará no nível superior. `fonte_ids` será a referência estável para a fonte inline. Se a implementação encontrar um contrato diferente no template escolhido, deverá parar e registrar uma decisão antes de editar conteúdo.

A matriz de relações será: malware/ataque -> defesa; ataque -> referência OWASP quando houver correspondência; defesa -> fonte oficial e demanda `seguranca` quando aplicável; RBAC -> `middleware` para enforcement e `chain_of_responsibility` somente para composição. As relações devem ser orientadas pelo significado, não por mera coocorrência textual.

## Correctness Properties

1. **IDs resolvíveis:** todo ID novo é único, está no lock e toda relação aponta para uma entrada existente.
2. **Classificação única:** cada conceito possui exatamente uma tag primária `categoria:*` do conjunto definido, sem tratar malware como ataque ou defesa como lista OWASP.
3. **Referências auditáveis:** cada lista OWASP tem URL oficial, edição confirmada e data ISO real, ou permanece explicitamente bloqueada.
4. **Matrizes completas:** cada item oficial da edição escolhida aparece uma vez com identificador, título e defesa ou justificativa de não mapeamento.
5. **Modelo de fonte compatível:** nenhuma entrada usa `versao` ou `dataVerificacao` dentro de um objeto `fontes`; a edição está no título/corpo e a data está no topo.
6. **Defesas sem duplicação:** um conceito defensivo tem uma nota canônica e as listas apontam para ela.
7. **Autorização preservada:** a nota de RBAC aponta enforcement para `[[middleware|Middleware]]`; qualquer relação de composição aponta para `[[chain_of_responsibility|Chain of Responsibility]]`; `anti_corruption_layer`, ABAC, ACL e Middleware conservam seus significados.
8. **Fluxo preservado:** a demanda `seguranca` mantém estados, raias, artefatos e semântica, recebendo apenas referências válidas e mínimas.
9. **Conteúdo seguro:** nenhuma nota pública contém malware funcional, payload, exploração reproduzível, evasão ou promessa de proteção absoluta.
10. **Aprovação:** nenhum arquivo de conteúdo, fonte, ID ou fluxo é alterado antes da aprovação explícita do mantenedor.

## Error Handling

- **Edição OWASP ambígua:** se a página oficial não indicar claramente a edição, a referência fica não verificada e a task da lista é bloqueada para decisão do mantenedor. Não se publica uma versão inferida.
- **URL redirecionada ou indisponível:** verificar o destino oficial, registrar a URL canônica final e a data real; se não houver fonte oficial acessível, interromper a entrada afetada e registrar o bloqueio.
- **Item OWASP sem defesa direta:** manter o item na matriz, deixar `defesa_ids` vazio e registrar uma justificativa concreta. Não criar defesa artificial apenas para preencher a tabela.
- **Colisão de ID:** parar a inclusão, localizar o conceito existente e decidir entre reutilizar, relacionar ou pedir decisão. Nunca sobrescrever ou reutilizar um ID com outro significado.
- **Relação inválida:** o validador deve falhar; corrigir o ID ou remover a relação antes de continuar. Não deixar link textual sem alvo.
- **Schema incompatível:** adaptar ao contrato existente ou registrar uma decisão pendente. Não criar schema novo silenciosamente.
- **Conteúdo inseguro ou ambíguo:** reescrever em nível defensivo; se não for possível preservar precisão sem instrução operacional, excluir o item e registrar a justificativa.
- **Falha de validação:** tratar falhas introduzidas como bloqueantes. Registrar falhas preexistentes fora dos arquivos tocados sem ampliar o escopo para corrigi-las.

## Testing Strategy

A implementação será testada em três níveis. Primeiro, buscas e scripts determinísticos confirmarão que cada nota tem exatamente uma tag `categoria:*`, que as quatro matrizes contêm todos os IDs oficiais sem duplicidade, que `fontes` usa apenas campos aceitos, que `fonte_ids` resolve, que `dataVerificacao` está no topo e que as URLs OWASP são oficiais. O mesmo teste deverá afirmar que a nota RBAC contém `[[middleware|Middleware]]` como relação de enforcement, não contém `[[chain_of_responsibility|Middleware]]`, e, quando houver composição, usa `[[chain_of_responsibility|Chain of Responsibility]]`.

Segundo, os testes focados existentes validarão schema, índice, links, relações, demanda e termos públicos. Terceiro, `npm run validate` será executado como gate do repositório, seguido de revisão manual das quatro páginas OWASP, edições, fontes, matrizes, limites e aconselhamento defensivo. A revisão também confirmará que `anti_corruption_layer`, RBAC, ABAC, ACL, Middleware e Chain of Responsibility conservaram seus significados.

Fundamentos e técnicas podem ser cobertos por testes unitários/estruturais. A geração do índice, links e fluxo exige teste de integração de conteúdo. A precisão das edições OWASP, do recorte, do mapeamento e da linguagem defensiva exige revisão humana. Não haverá teste de runtime de autenticação, autorização, middleware ou detecção, pois não haverá código executável nesta entrega.

## Glossary

- **Malware:** software ou código criado para causar dano, obter acesso indevido ou operar sem autorização.
- **Vírus:** malware que se replica anexando-se a arquivos ou programas; não é sinônimo de todo malware.
- **Ataque:** exploração, abuso ou manipulação de uma fraqueza, configuração ou confiança.
- **Defesa:** controle ou prática que reduz probabilidade, impacto ou tempo de resposta.
- **Fonte primária:** publicação oficial do projeto que mantém a recomendação ou lista.
- **Enforcement:** ponto em que uma decisão de política é aplicada, permitindo ou negando uma operação.

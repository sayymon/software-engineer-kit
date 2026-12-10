# Implementation Plan

## Tasks

- [x] 1. Revisão do dono: tipo e lugar da nota (opção A recomendada), nome "projeto impossível", tipo da fonte (`curso` ou `video` novo no esquema) e exemplos por papel. _Requirements 1, 2_
- [x] 2. Fonte primária da hipótese da homeostase sináptica, ou a decisão de deixá-la de fora. _Requirement 1_
- [x] 3. Nota em pt-BR, `ids:lock` e `validate`. _Requirement 1_
- [x] 4. Overlay `en`. _Requirement 3_
- [x] 5. Bloco "Como estudar" no "Comece por aqui", com chaves nos dois idiomas e teste. _Requirement 2_
- [x] 6. Ligações a partir das competências e das jornadas de estudo técnico. _Requirement 2_
- [x] 7. Suíte, PR e `Estado: concluída`. _Requirements 1 a 3_

Em 2026-12-10:
- **Decisões do dono:** as três recomendações aprovadas (abordagem em `fundamentals/aprendizado/`, nome "projeto impossível", tipo de fonte `video` novo no esquema); o dono indicou a fonte da hipótese (Tononi e Cirelli, Neuron, 2014, DOI 10.1016/j.neuron.2013.12.025), conferida pelo PubMed porque o PMC bloqueia leitura automática.
- **Nota:** `estudo_de_tecnologia`, com os apelidos "projeto impossível", "projeto infinito" e "como estudar"; primeira nota do kit com overlay `en`.
- **Achado:** o check `ids` não achava a fonte de um overlay em subpasta no Windows (caminho com `\`); corrigido em `tools/validate/context.ts`, com teste.
- **Ligações:** "Comece por aqui" (bloco 4, "Estude sem esquecer"), o campo `estudo` das quatro competências e a etapa de foco de `jornada_system_design` e `jornada_staff`. A busca da área de Jornadas passa a procurar o rótulo do link, não a marcação `[[...]]`.

- **Nome curto (pedido do dono, mesmo dia, antes da primeira release com a nota):** id `estudo_de_tecnologia` e título "Como estudar tecnologia sem esquecer"; "projeto impossível" segue nas seções e nos apelidos.

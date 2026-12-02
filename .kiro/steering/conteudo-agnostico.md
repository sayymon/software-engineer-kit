# Conteúdo abstrato é agnóstico

Vale para todo agente e toda pessoa que edita `content/`.

## O que é abstrato
Padrões, fundamentos (abordagens, estratégias, algoritmos, estruturas de dados), técnicas, tipos de artefato e artefatos, requisitos e categorias.

## Regra
1. Nota abstrata não cita ferramenta, produto, serviço ou empresa específica, nem no texto, nem no diagrama, nem em campos de relação.
2. Nota abstrata não cita versão específica de linguagem, biblioteca, protocolo ou produto.
3. A direção da referência é do concreto para o abstrato: a nota atômica (ferramenta, serviço, modelo, skill) aponta para o fundamento, o padrão, a técnica ou a categoria. A página do abstrato mostra quem aponta em "Referenciado por".
4. Categorias seguem a mesma regra: quem declara a relação é a ferramenta, em `categorias`.
5. Conteúdo específico de uma stack ou provedor vai em nota própria (stack, guia por stack ou ferramenta).

## Exceções
- `fontes`: a citação identifica quem publicou e a edição consultada.
- Nota cujo assunto é uma referência com edição (por exemplo, uma lista OWASP) nomeia a edição.

## Em aberto
As categorias e os casos de uso não listam ferramentas: a ferramenta declara `categorias`, `casosDeUso` e `destaques`, e o preço vem de `content/data/precos`. Os campos `ferramentas` que sobram em notas abstratas são tratados pela spec `revisao-editorial-agnostica`. Não acrescente itens novos a eles.

# ADR 0013: Biblioteca do SEK AI Bot no build e modelo no Hugging Face

- Status: proposta (Decisão redigida a partir das respostas do dono em 2026-12-09; aguarda o ok final)
- Data da decisão: 2026-12-09 (conversa sobre o PR 231). Registrada em 2026-12-09.
- Escrito por: dono do projeto, com o agente

## Contexto

O SEK AI Bot entende texto livre com um classificador que roda no navegador (spec `autoavaliacao-com-ia-local`). Para isso o navegador precisa de três coisas: a biblioteca Transformers.js (588 KB), o motor WebAssembly que executa o modelo (26,9 MB) e o modelo `multilingual-e5-small` com o tokenizador (cerca de 129 MB, medido em 2026-12-09).

Na primeira versão do preview, a biblioteca e o motor vinham do jsDelivr, uma CDN pública e gratuita que serve arquivos de pacotes npm. O modelo vem do Hugging Face, numa revisão fixa (`761b726d`), dos servidores `huggingface.co` e `us.aws.cdn.hf.co`. Medido num Chrome limpo, o download pedia o `transformers` (0,1 MB comprimido) e o motor `asyncify` (4,5 MB comprimido pela CDN) ao jsDelivr, e o resto ao Hugging Face.

### O risco do jsDelivr era só ser pública e gratuita?

Não era só isso. A pergunta do dono, feita em 2026-12-09, foi se o único risco era o de usar uma CDN pública e gratuita. Pela evidência, "pública e gratuita" não é o risco em si. Os riscos são quatro:

| Risco | O que acontecia com o jsDelivr |
|---|---|
| Código de terceiro na origem do site | O JavaScript da biblioteca roda com a permissão do nosso site. Um `import()` dinâmico não aceita verificação de integridade (SRI), então nada impedia que o arquivo recebido fosse diferente do esperado. A versão fixada reduz o risco, mas não o elimina. |
| Privacidade | Cada pessoa que ativava o bot enviava o IP e o navegador a mais um terceiro, e o texto do bot dizia que o aparelho só falava com o Hugging Face. |
| Disponibilidade | Se a CDN falhasse ou bloqueasse a rede da pessoa, o bot parava, mesmo com o resto do site no ar. |
| Fornecedor que muda de regra | O serviço é gratuito, sem contrato conosco. |

Do outro lado, o custo não é só os 27 MB:

| Custo de trazer para o site | Medido em 2026-12-09 |
|---|---|
| Tamanho do site | 285 MB para 312 MB (+27 MB). O limite do GitHub Pages é de 1 GB por site publicado (documentação do GitHub). |
| Peso do motor na rede | 26,9 MB brutos; 6,6 MB com gzip e 3,9 MB com brotli. Não medi se o GitHub Pages comprime `.wasm`; no pior caso a pessoa baixa os 26,9 MB. |
| Rede no build | O build passa a baixar dois pacotes do registro npm na primeira vez (depois usa `node_modules/.cache/guia`). |
| Manutenção | As versões ficam em `tools/site/guia/package.json`, com o `package-lock.json` guardando os SHA-512. Uma atualização é um PR do Dependabot, que muda versão e hash juntos. |
| Cache compartilhado | Perdemos o cache da CDN entre sites. Pouco relevante: poucas pessoas já teriam esse arquivo. |

### Servir o modelo também?

O modelo tem cerca de 129 MB. Servi-lo do próprio site levaria o site de 312 MB a cerca de 441 MB, 44% do limite de 1 GB do Pages, com o custo repetido em cada versão publicada e na história do git se o arquivo entrasse no repositório. O Hugging Face segue como terceiro, mas serve dados (pesos do modelo), não JavaScript, e a revisão fixada por hash de commit não muda.

## Decisão

A biblioteca do bot (Transformers.js e o motor WebAssembly) deixa de vir do jsDelivr. O build baixa os dois pacotes do registro npm, confere o SHA-512 do `tools/site/guia/package-lock.json` e os serve do próprio site, em `vendor/guia/`. O motivo principal é a **disponibilidade**: o bot não deve parar porque uma CDN gratuita, sem contrato conosco, caiu ou foi bloqueada na rede da pessoa.

O modelo continua vindo do Hugging Face, numa revisão fixada por hash de commit. O Hugging Face é a plataforma de referência para modelos de IA, e servir os cerca de 129 MB do próprio site traria um custo grande para um ganho pequeno. Se ele falhar, o bot avisa, oferece tentar de novo e segue funcionando pelos botões e pelo texto (teste `tests/browser/guia-do-kit.spec.ts`).

As versões ficam em `tools/site/guia/package.json`. O Dependabot avisa de uma versão nova com um PR, e o dono revisa e atualiza.

### Lição: onde o Dependabot olha

A primeira versão fixava as versões e os hashes num arquivo TypeScript. O Dependabot só lê manifestos de pacotes, e o `.github/dependabot.yml` só vigiava a raiz, então ele não avisaria de nada. As versões foram para um manifesto próprio e a pasta entrou no `dependabot.yml`; um teste confere as duas coisas.

## Opções consideradas

Biblioteca e motor:

| Opção | Resultado |
|---|---|
| A. Manter o jsDelivr com versão fixada | Descartada pelo dono. Simples e sem custo de tamanho, mas mantém os quatro riscos acima. |
| B. Manter o jsDelivr e conferir o hash no navegador (`fetch`, `digest`, importar por `blob:`) | Não escolhida. Fecha o risco de código alterado, mas não o de privacidade nem o de disponibilidade, e põe mais código de segurança no cliente. |
| C. Instalar `@huggingface/transformers` como dependência do projeto | Descartada. Puxa `onnxruntime-node` (301 MB descompactados) e `sharp`, binários de Node que o navegador não usa. |
| D. Baixar os dois pacotes no build, conferir o SHA-512 fixado no repositório e servir de `vendor/guia/` | Escolhida. Mesmo padrão do Mermaid (`vendor/mermaid-esm`), sem binários de Node, com a integridade conferida a cada build e as versões vigiadas pelo Dependabot. |
| E. Commitar os arquivos no repositório | Descartada. O `.wasm` de 26,9 MB ficaria na história do git para sempre, a cada atualização. |

Modelo:

| Opção | Resultado |
|---|---|
| F. Servir o modelo do próprio site | Descartada pelo custo: +129 MB (312 MB para cerca de 441 MB). |
| G. Hugging Face na revisão fixada por hash | Escolhida. Terceiro que serve só dados, sem aumentar o site. |

## Consequências

Propostas, para o dono aprovar antes de gravar:

- O bot não carrega código de terceiros em tempo de execução. O único terceiro é o Hugging Face, e o texto do bot e a página "Sobre mim" dizem isso.
- Uma troca de versão da biblioteca chega como PR do Dependabot na pasta `tools/site/guia`, com versão e hash no mesmo lockfile. O teste `tests/site/guia-biblioteca.test.ts` protege o formato e a vigilância.
- O site publicado cresce 27 MB e o build precisa do registro npm na primeira execução.
- Dívida DT-34 (aprovada pelo dono em 2026-12-09): medir se o GitHub Pages comprime `.wasm`; se não comprimir, avaliar servir uma cópia em brotli.
- Dívida DT-33 (aprovada pelo dono em 2026-12-09): a versão do `onnxruntime-web` é um build de desenvolvimento (`1.31.0-dev.20260914`), exigido pelo Transformers.js 4.3.2. Reavaliar quando houver versão estável compatível.
- Se o Hugging Face mudar de regra, o plano é servir o modelo do próprio site, aceitando +129 MB, ou outro host de arquivos.

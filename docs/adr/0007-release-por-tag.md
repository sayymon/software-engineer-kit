# ADR 0007: Release por tag, com guarda de dono e `main`

- Status: aceita
- Data da decisão: na fundação, antes de 2026-11-24 (`.github/workflows/release.yml` no primeiro commit). Registrada em 2026-12-02, com os testes de navegador na verificação e o critério de versão decididos pelo dono.
- Escrito por: o agente, revisado pelo dono

## Contexto

O kit é publicado no GitHub Pages, e o conteúdo muda várias vezes por dia por PRs de pessoas e de agentes, em mais de uma sessão de trabalho ao mesmo tempo. Nem todo merge na `main` é um bom momento para o público ver o site mudar: uma área pode estar no meio de uma série de PRs. Quem consome a API (ADR 0005) precisa de uma versão para saber o que mudou e quando.

Releases até hoje: v0.1.0, v1.0.0, v2.0.0, v2.1.0 e v2.2.0. A v1.0.0 e a v2.0.0 marcaram marcos de produto (ecossistema 3D, núcleo do engenheiro), não quebras de contrato.

Em 2026-12-02, PRs entraram na `main` com `--admin` durante uma queda do GitHub Actions, sem a CI ter rodado. Um commit da `main` pode nunca ter passado pelos testes de navegador do PR.

## Decisão

O site só é publicado quando o dono cria uma tag `vX.Y.Z` num commit da `main`. Um merge na `main` não publica nada. O workflow `release` tem estas etapas:

1. guarda: só o dono do repositório pode disparar, a tag precisa seguir o formato semver, e o commit precisa estar na `main`;
2. verificação, em paralelo: `npm audit`, `validate`, `npm test`, build com o caminho do Pages e smoke, e os testes de navegador (`npm run test:browser`) sobre um build próprio;
3. GitHub Release, só se as duas verificações passarem: notas geradas dos PRs e o site zipado como anexo, marcada como pré-release quando a tag tem sufixo (`v3.0.0-rc.1`);
4. deploy no GitHub Pages.

A versão do `package.json` acompanha a tag. A versão segue este critério:

- maior: quebra de contrato público (endpoint da API sem a versão anterior, URLs que mudam, mesmo com redirecionamento) ou marco de produto decidido pelo dono;
- menor: conteúdo ou funcionalidade nova;
- correção: ajustes que não mudam o que existe.

## Opções consideradas

| Opção | Resultado |
|---|---|
| A. Publicar a cada merge na `main` (deploy contínuo) | Descartada: o público veria estados intermediários de séries de PRs, e não haveria versão para quem consome a API. |
| B. Tag semver com guarda de dono e `main` | Escolhida: o dono decide quando publicar, e cada publicação tem versão, notas e um anexo reproduzível. |
| C. Publicar da máquina do dono | Descartada: build não reproduzível e sem verificação obrigatória. |
| D. Branches de release | Descartada: processo de time grande, sem ganho para um projeto com um dono. |

## Consequências

- A `main` pode acumular mudanças sem efeito público até a próxima tag.
- Nada vai ao ar sem os testes de navegador, mesmo um commit que entrou na `main` sem a CI do PR. A release fica cerca de 8 minutos mais longa, em paralelo com a verificação.
- Cada release tem notas geradas dos PRs (por isso o título em Conventional Commits importa) e o site zipado, que serve de cópia offline e de prova do que foi publicado.
- A versão é a referência para a API: a versão anterior de um endpoint fica publicada até a próxima versão maior (ADR 0005).
- A movimentação de conteúdo e URLs do ADR 0011 será uma versão maior (v3.0.0).
- Rollback é criar uma tag nova a partir de um commit bom, não apagar a tag publicada.

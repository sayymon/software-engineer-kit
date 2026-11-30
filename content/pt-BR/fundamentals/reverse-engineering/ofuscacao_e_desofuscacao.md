---
id: ofuscacao_e_desofuscacao
tipo: abordagem
nome: Ofuscação e desofuscação
descricao: Transformar um artefato para dificultar sua leitura, mantendo o comportamento, e reverter essas transformações.
exemplo: O autor endurece o release antes de publicar; em uma auditoria autorizada, o analista remove a camada para ler a lógica real.
quando_usar:
  - Para elevar o custo de análise de um artefato próprio.
  - Para analisar amostras ofuscadas com autorização.
quando_evitar:
  - Como substituto de controle de acesso ou para esconder segredos no cliente.
status: rascunho
publico: false
fonte_ids:
  - bla_repo
  - lasik_repo
  - mastg
fontes:
  - id: bla_repo
    tipo: artigo
    titulo: BLA (repositório oficial)
    link: https://github.com/qybaihe/bla
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
  - id: lasik_repo
    tipo: artigo
    titulo: LASIK (repositório oficial)
    link: https://github.com/pktq/lasik
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
  - id: mastg
    tipo: artigo
    titulo: OWASP Mobile Application Security Testing Guide
    link: https://mas.owasp.org/MASTG/
    status_revisao: pendente
    proxima_revisao: '2027-11-29'
dataVerificacao: '2026-11-29'
tags:
  - engenharia-reversa
  - fundamentos
---
# Ofuscação e desofuscação
## Técnicas de ofuscação
Renomeação, textos cifrados, predicados opacos, código isca, verificação de integridade e, contra agentes, texto plantado para desviar o modelo ([[prompt_injection|injeção de prompt]]).

## O que fica claro
Ofuscação atrasa a análise e não a impede. Segredos ficam no servidor.

## Ferramentas
[[bla|BLA]] (proteção) e [[lasik|LASIK]] (reversão, somente em uso autorizado). Quem analisa com agente deve tratar o texto lido do alvo como dado não confiável.

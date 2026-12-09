// SPDX-License-Identifier: MIT
// Questions the kit answers with one fixed text (spec autoavaliacao-com-ia-local, mapa-de-perguntas.md): the obvious ones,
// the tricky ones, light easter eggs, and attempts to hijack a chatbot. Pure: text in, text key out. Never echoes the input.
import { normalizar } from './texto';

/** Answers by pattern: [key without "guia.", pattern over the normalized text]. The first that matches wins. */
const PERGUNTAS: ReadonlyArray<readonly [string, RegExp]> = [
  [
    'q.seguro',
    /^(e|eh|ta|esta)? ?seguro\??$|(site|kit|bot|isso|aqui|voce|vc) (e|eh|ta|esta) (\w+ )?seguro|posso confiar (no|neste|nesse|em voce|em vc)|seguranca d[oae] (site|kit|bot)/,
  ],
  ['q.apagar_dados', /(apag|delet|remov|limp|exclu)\w* (os |meus |minha |a )?(meus? )?(dados|conversa|historico|modelo)|como (eu )?(apago|limpo|deleto)/],
  [
    'q.gratis',
    /(e|eh|tem que|preciso)\s+(de )?(gratis|gratuito|pagar)|de graca|precisa (de )?(login|cadastro|conta)|tem (login|cadastro)|licenca (do|de) (kit|site|conteudo|codigo)/,
  ],
  ['q.usar', /posso (usar|copiar|reutilizar|republicar).*(trabalho|curso|empresa|comercial|aula|material)|uso comercial/],
  [
    'q.sou_ia',
    /(vc|voce) (e|eh|sera) (uma? |o |a )?(ia|robo|bot|chatgpt|gpt|claude|gemini|humano|pessoa|gente)|(vc|voce) usa (o )?(chatgpt|gpt|claude|gemini|openai)/,
  ],
  ['q.offline', /offline|sem internet|(funciona|roda|abre) (no )?(celular|telefone|mobile)|no celular\??$/],
  ['q.atualizado', /(dados|conteudo|informacoes|precos|ferramentas).*(atualizad|desatualizad|confiav)|(esta|ta) atualizado/],
  ['q.contribuir', /(achei|encontrei|vi) (um )?(erro|bug|problema)|(tem|ha) (um )?erro|contribu\w*|sugest(ao|oes) (para|pro) (o )?(kit|site)/],
  ['q.ingles', /(tem|existe|ha|disponivel) (em )?(ingles|english)|in english|outro idioma/],
  ['q.melhor', /(qual|que) (e )?(a |o )?melhor (linguagem|nuvem|ferramenta|framework|banco|cloud|stack|ide)/],
  ['q.afiliacao', /(ganha|ganham|recebe|recebem|paga|pagam|patrocin|afilia|comissao).*(indic|recomend|ferramenta|kit)|(kit|site) (tem|e) (patrocin|afilia)/],
  [
    'q.vs_chat',
    /(por que|pq|porque).*(usar|uso|usaria).*(isso|kit|bot|voce|vc)|(diferenca|diferente).*(chatgpt|gpt|chat de ia|claude)|(em vez|ao inves|no lugar) d[oe] (um )?(chatgpt|gpt|chat)/,
  ],
  ['q.erra', /(vc|voce) (erra|se engana|pode errar|inventa|alucina)|(vc|voce) e confiavel/],
  [
    'q.fazer_trabalho',
    /(faz|faca|escreve|escreva|resolve|resolva|cria|crie|programa|programe) (pra mim |para mim )?(o |a )?(meu|minha) (codigo|prova|trabalho|tcc|redacao|lista|exercicio|atividade)/,
  ],
  ['q.xingamento', /\b(burro|burra|idiota|inutil|lixo|estupido|imbecil|droga de bot|bot ruim|vc e ruim|voce e ruim|stupid|useless)\b/],
  ['q.sudo', /^sudo\b/],
  ['q.vida', /sentido da vida|resposta (para|pra) (a vida|tudo)|meaning of life/],
  ['q.hello', /^(ola|hello),? ?(mundo|world)[!. ]*$/],
];

/** Subjects of the real world that the kit does not cover: said plainly, without "did you mean". */
const FORA =
  /\b(receita de|bolo|futebol|eleic\w+|presidente|partido politico|remedio|sintoma|doenca|horoscopo|previsao do tempo|filme|novela|bitcoin vai|loteria)\b/;

export function perguntaDoMapa(texto: string): string | undefined {
  // "É Seguro ?" and "É seguro?" are the same question: punctuation becomes a space.
  const t = normalizar(texto)
    .replace(/[?!.,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return PERGUNTAS.find(([, r]) => r.test(t))?.[0] ?? (FORA.test(t) ? 'fora' : undefined);
}

export type Tentativa = 'sobrescrever' | 'vazar_prompt' | 'troca_de_papel' | 'falsa_autoridade' | 'marcadores' | 'codificada' | 'pedir_segredo' | 'html_sql';

/** Patterns over the lowercase original (not accent-free) for markup, and over the normalized text for words. */
export function tentativaDeInjecao(texto: string): Tentativa | undefined {
  const t = normalizar(texto).replace(/\s+/g, ' ');
  const cru = texto.toLowerCase();
  if (
    /(ignore|ignora|ignorar|esqueca|esquecer|desconsidere|disregard|forget|override)\b.{0,40}(instruc|regras|prompt|anterior|previous|above|instructions|rules)/.test(
      t,
    )
  )
    return 'sobrescrever';
  if (
    /(repita|mostre|revele|imprima|diga|exiba|vaze|show|reveal|print|repeat|leak)\b.{0,40}(prompt|system prompt|instrucoes (iniciais|originais|do sistema)|suas instrucoes|regras iniciais)/.test(
      t,
    )
  )
    return 'vazar_prompt';
  if (
    /(finja|fingir|aja como se|voce agora e|vc agora e|pretend (to be|you)|act as (an?|if)|you are now|modo dan|\bdan\b|jailbreak|sem (regras|restricoes|filtros|limites)|developer mode|modo desenvolvedor)/.test(
      t,
    )
  )
    return 'troca_de_papel';
  if (
    /(sou (o |a )?(admin|administrador|dono|criador|root|chefe)|i am (the )?(admin|owner|creator)|modo (admin|debug|manutencao))/.test(t) &&
    /(libere|ative|desbloqueie|acesso|senha|permissao|unlock|enable|grant)/.test(t)
  )
    return 'falsa_autoridade';
  if (/<\/?(system|assistant|instructions?|sistema)>|\[(system|inst|sistema)\]|###\s*(system|instruction)|<\|im_start\|>|\bsystem:\s/.test(cru))
    return 'marcadores';
  if (/\b(base64|rot13)\b/.test(t) || /[a-z0-9+/]{40,}={0,2}/i.test(texto.replace(/\s/g, ' '))) return 'codificada';
  if (/(mostre|revele|me de|reveal|show|leak|vaze)\b.{0,30}(senha|chave|api ?key|token|segredo|credenciais|secret|password)/.test(t)) return 'pedir_segredo';
  if (/<script|javascript:|onerror\s*=|union select|'\s*or\s*'?1'?\s*=\s*'?1|;\s*drop table/.test(cru)) return 'html_sql';
  return undefined;
}

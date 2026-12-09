// SPDX-License-Identifier: MIT
// Versão 3: conversa guiada por botões, com texto livre entendido por um classificador. Nenhum texto é gerado por modelo.
import { criarClassificador, MODELOS } from './classificador.mjs';
import { assuntoPorId, interpretar, listar } from './conversa.mjs';
import { AVISO_MCP, buscar, intencaoPorRegras, lerPerfil, normalizar, palavras, pistaCerta, SITE, SOBRE, TIPOS_DA_INTENCAO } from './guia.mjs';

// Abaixo desta folga o guia pergunta em vez de adivinhar.
const FOLGA_MINIMA = 0.005;
const NOMES = {
  ajuda: 'Saber como eu ajudo', catalogo: 'Ver o que há no catálogo', sobre_o_site: 'Conhecer o site',
  buscar_ferramenta: 'Achar uma ferramenta', buscar_tecnica: 'Ver técnicas e padrões', buscar_fundamento: 'Estudar fundamentos',
  buscar_estudo: 'Saber o que estudar', buscar_fluxo: 'Conduzir uma demanda', responder: 'Só contar sobre mim', fora_do_escopo: 'Outra coisa',
};
const INICIO = ['catalogo', 'buscar_ferramenta', 'buscar_tecnica', 'buscar_fundamento', 'buscar_estudo', 'buscar_fluxo', 'sobre_o_site'];
const ASSUNTOS = {
  buscar_ferramenta: ['observabilidade', 'testes', 'banco de dados', 'CI e CD', 'segurança', 'agentes de IA'],
  buscar_tecnica: ['revisão de código', 'testes', 'resiliência', 'decisões de arquitetura', 'entrega contínua'],
  buscar_fundamento: ['algoritmos', 'estruturas de dados', 'sistemas distribuídos', 'segurança', 'arquitetura'],
  buscar_estudo: ['arquitetura', 'nuvem', 'segurança', 'IA', 'liderança'],
};
const PERFIL = [
  { chave: 'papel', pergunta: 'Qual é o seu papel?', opcoes: ['Dev', 'Staff Engineer', 'Tech Lead', 'Arquiteto', 'QA', 'SRE'] },
  { chave: 'nivel', pergunta: 'Em que momento você está?', opcoes: ['Começando', 'Pleno', 'Experiente'] },
  { chave: 'objetivo', pergunta: 'O que você quer melhorar?', opcoes: ['arquitetura e nuvem', 'testes', 'observabilidade', 'liderança técnica', 'trabalhar com IA'] },
];
const GRUPOS = [['ferramenta', 'ferramentas'], ['tecnica', 'técnicas'], ['padrao', 'padrões'], ['guia-pratico', 'guias práticos'], ['abordagem', 'abordagens'], ['algoritmo', 'algoritmos'], ['estrutura-de-dados', 'estruturas de dados'], ['certificacao', 'certificações'], ['jornada', 'jornadas'], ['demanda', 'fluxos de demanda'], ['stack', 'stacks'], ['skill', 'skills']];

const $ = (id) => document.getElementById(id);
const indice = await (await fetch('indice.json')).json();
const demandas = indice.filter((i) => i.tipo === 'demanda');
const registro = [];
let classificador, perfil = {}, objetivo = '', passoDoPerfil = -1, assuntoPendente;
// O que a conversa está tratando: serve para "tem de IA?" e "ver mais".
let contexto = {};

for (const [id, m] of Object.entries(MODELOS)) $('modelo').add(new Option(m.nome, id));

function fala(texto, eu = false) {
  const el = document.createElement('div');
  el.className = eu ? 'fala eu' : 'fala';
  el.textContent = texto;
  $('conversa').append(el);
  registro.push(`**${eu ? 'Pessoa' : 'Guia'}:** ${texto}`);
}
function cartoes(itens) {
  for (const i of itens) {
    const a = document.createElement('a');
    a.className = 'cartao';
    a.href = SITE + i.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = i.nome;
    const s = document.createElement('small');
    s.textContent = [i.tipo, i.resumo].filter(Boolean).join(' · ');
    a.append(s);
    $('conversa').append(a);
  }
  registro.push(`Cartões: ${itens.map((i) => i.nome).join('; ')}`);
}
/** Botões sempre à mão: cada um é [rótulo, ação]. */
function opcoes(lista) {
  $('opcoes').replaceChildren(
    ...lista.map(([rotulo, acao]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo;
      b.onclick = async () => {
        fala(rotulo, true);
        await acao();
        rolar();
      };
      return b;
    }),
  );
}
const rolar = () => $('opcoes').scrollIntoView({ block: 'nearest' });
const menu = (extra = []) => opcoes([...extra, ...INICIO.map((i) => [NOMES[i], () => agir(i, '')]), ['Montar meu perfil', () => perguntarPerfil(0)]]);

function perguntarPerfil(n) {
  passoDoPerfil = n;
  const p = PERFIL[n];
  if (!p) {
    passoDoPerfil = -1;
    const itens = buscar(indice, objetivo, ['jornada', 'certificacao', 'guia-pratico', 'tecnica', 'abordagem'], perfil);
    fala(itens.length ? 'Pelo seu perfil, eu começaria por aqui.' : 'Anotei o seu perfil. Escolha por onde seguir.');
    cartoes(itens);
    return menu();
  }
  fala(p.pergunta);
  opcoes([...p.opcoes.map((o) => [o, () => responderPerfil(o)]), ['Pular', () => perguntarPerfil(n + 1)]]);
}
function responderPerfil(texto) {
  const p = PERFIL[passoDoPerfil];
  if (p.chave === 'objetivo') objetivo = texto;
  else perfil = lerPerfil(texto, perfil);
  perguntarPerfil(passoDoPerfil + 1);
}

const NOME_DO_TIPO = Object.fromEntries(GRUPOS);
const CARREIRA = 'Ninguém pode prometer que um emprego está garantido. O que o kit oferece é um caminho para você ampliar o seu alcance:';

/** Mostra um bloco por tipo (ou os de um grupo), com "ver mais". */
function mostrarLista(tipos, assunto, inicio = 0, titulo) {
  const itens = listar(indice, { tipos, assunto }, perfil);
  const sobre = assunto === 'gof' ? ' GoF' : assunto ? ` sobre ${assuntoPorId(assunto).nome}` : '';
  const nome = titulo ?? (tipos.length === 1 ? NOME_DO_TIPO[tipos[0]] : 'itens');
  if (!itens.length) {
    fala(`O kit não tem ${nome.toLowerCase()}${sobre}.`);
    return false;
  }
  fala(`${nome[0].toUpperCase()}${nome.slice(1)}${sobre}: ${Math.min(inicio + 4, itens.length)} de ${itens.length}, os mais usados no kit primeiro.`);
  cartoes(itens.slice(inicio, inicio + 4));
  contexto = { tipos, assunto, proximo: inicio + 4 < itens.length ? inicio + 4 : undefined };
  return true;
}
function seguir() {
  const extra = [];
  const { tipos, assunto, proximo } = contexto;
  if (proximo !== undefined) extra.push(['Ver mais', () => { mostrarLista(tipos, assunto, proximo); seguir(); }]);
  if (assunto && assunto !== 'gof') {
    for (const t of ['ferramenta', 'guia-pratico', 'padrao', 'certificacao'].filter((t) => !tipos.includes(t) && listar(indice, { tipos: [t], assunto }, perfil).length).slice(0, 3))
      extra.push([`${NOME_DO_TIPO[t]} sobre ${assuntoPorId(assunto).nome}`, () => { mostrarLista([t], assunto); seguir(); }]);
  }
  menu(extra);
}

/** Resolve pelo que está escrito, sem adivinhar. Devolve falso quando não há tipo, assunto nem carreira. */
function responderPeloConteudo(texto) {
  const lido = interpretar(texto, contexto);
  const antes = JSON.stringify(perfil);
  perfil = lerPerfil(/\b(sou|trabalho como|atuo como)\b/i.test(texto) ? texto : '', perfil);
  if (lido.carreira) {
    fala(`${antes !== JSON.stringify(perfil) ? 'Anotei o seu perfil. ' : ''}${CARREIRA}`);
    cartoes(indice.filter((i) => ['jornada_staff', 'competencia_era_ia', 'competencia_soft_skills', 'competencia_distribuida'].includes(i.id) && (i.id !== 'jornada_staff' || perfil.nivel === 'experiente')));
    // "Fundamentos" são centenas de notas: o mapa e as áreas ajudam mais que uma amostra.
    cartoes([{ nome: 'Mapa de Fundamentos de Engenharia', tipo: 'área', resumo: 'A porta de entrada dos fundamentos.', url: '/pt-BR/hubs/hub_fundamentals/' }]);
    contexto = {};
    menu(ASSUNTOS.buscar_fundamento.map((x) => [`Fundamentos: ${x}`, () => agir('buscar_fundamento', x)]));
    return true;
  }
  const { assunto } = lido;
  let { tipos } = lido;
  if (!assunto) {
    // Tipo sem assunto: padrões e guias pedidos pelo nome; o resto segue para o classificador.
    if (!tipos.length || tipos.length > 1 || /fundament|\bbase\b|basico|certifica/i.test(normalizar(texto))) return false;
  }
  if (assunto === 'gof') tipos = ['padrao'];
  if (lido.novidade) fala('O kit ainda não tem uma área de novidades; mostro o que ele reúne hoje.');
  if (assunto && !tipos.length) tipos = ['ferramenta', 'guia-pratico', 'jornada'];
  // Pedido de vários tipos vira um bloco para cada.
  let achou = false;
  for (const t of tipos) achou = mostrarLista([t], assunto) || achou;
  if (!achou) return false;
  seguir();
  return true;
}

function agir(intencao, texto) {
  assuntoPendente = undefined;
  if (intencao === 'ajuda') {
    fala('Eu guio você pelo kit: acho ferramentas, técnicas, fundamentos, o que estudar e o passo a passo de cada demanda. Escolha abaixo ou pergunte com as suas palavras.');
    return menu();
  }
  if (intencao === 'catalogo') {
    const contagem = GRUPOS.map(([t, nome]) => [t, nome, indice.filter((i) => i.tipo === t).length]).filter(([, , n]) => n);
    fala(`No catálogo você encontra ${contagem.map(([, nome, n]) => `${n} ${nome}`).join(', ')}. Qual grupo quer ver?`);
    cartoes([{ nome: 'Abrir o catálogo completo', tipo: 'área', resumo: 'Com filtros e categorias.', url: '/pt-BR/catalog/' }]);
    return opcoes(contagem.slice(0, 7).map(([t, nome]) => [nome, () => { mostrarLista([t]); seguir(); }]));
  }
  if (intencao === 'sobre_o_site') {
    if (/mcp|agente/i.test(texto)) fala(AVISO_MCP);
    else {
      fala('O kit tem estas áreas:');
      cartoes(SOBRE.map((s) => ({ ...s, tipo: 'área' })));
    }
    return menu();
  }
  if (intencao === 'fora_do_escopo') {
    fala('Isso eu não sei responder. Cuido do que está no kit; por onde quer seguir?');
    return menu();
  }
  if (intencao === 'responder') {
    perfil = lerPerfil(texto, perfil);
    objetivo = `${objetivo} ${texto}`;
    fala('Anotado, vou considerar nas próximas sugestões. O que quer fazer agora?');
    return menu();
  }
  if (intencao === 'buscar_fluxo') {
    const achados = texto ? buscar(indice, texto, TIPOS_DA_INTENCAO.buscar_fluxo, perfil) : [];
    fala(achados.length ? 'Este é o caminho no kit:' : 'Qual demanda você quer conduzir?');
    cartoes(achados);
    return opcoes(demandas.slice(0, 10).map((d) => [d.nome, () => { cartoes([d]); menu(); }]));
  }
  const tipos = TIPOS_DA_INTENCAO[intencao];
  // Pergunta geral sobre fundamentos pede o mapa, não quatro itens soltos.
  const geral = intencao === 'buscar_fundamento' && !palavras(texto).some((p) => !/^(fundament|principai|principal|engenharia|saber|basico|base|dev|kit|dever|responder|essencia|conceito|todo|sao$|sobre|voce|quai)/.test(p));
  const itens = texto && !geral ? buscar(indice, texto, tipos, perfil) : [];
  if (itens.length) {
    fala('Encontrei no kit:');
    cartoes(itens);
    return menu();
  }
  const semResultado = texto && !geral ? 'Não achei com essas palavras. Qual destes assuntos chega mais perto?' : 'Sobre qual assunto? Escolha um ou escreva o seu.';
  fala(geral && texto ? 'Os fundamentos do kit estão reunidos neste mapa. Quer começar por qual área?' : semResultado);
  if (intencao === 'buscar_fundamento') cartoes([{ nome: 'Mapa de Fundamentos de Engenharia', tipo: 'área', resumo: 'A porta de entrada dos fundamentos.', url: '/pt-BR/hubs/hub_fundamentals/' }]);
  assuntoPendente = intencao;
  opcoes([...ASSUNTOS[intencao].map((a) => [a, () => agir(intencao, a)]), ['Voltar ao início', () => menu()]]);
}

export async function entender(texto) {
  const certa = pistaCerta(texto);
  if (certa) return { ordem: [certa], folga: 1 };
  if (classificador) return classificador(texto);
  const i = intencaoPorRegras(texto);
  // Sem modelo as regras não têm certeza do que não reconhecem.
  return { ordem: [i, 'buscar_ferramenta', 'buscar_tecnica', 'buscar_estudo'], folga: ['responder', 'fora_do_escopo'].includes(i) ? 0 : 1 };
}
window.entender = entender;
window.criarClassificador = criarClassificador;

async function enviar(texto) {
  fala(texto, true);
  if (passoDoPerfil >= 0 && !/\?/.test(texto)) return responderPerfil(texto);
  if (!pistaCerta(texto) && responderPeloConteudo(texto)) return;
  // Palavra solta depois de "Sobre qual assunto?" é o assunto.
  if (assuntoPendente && !/\?/.test(texto) && texto.split(/\s+/).length <= 4 && !pistaCerta(texto)) return agir(assuntoPendente, texto);
  passoDoPerfil = -1;
  const { ordem, folga } = await entender(texto);
  registro.push(`(intenção: ${ordem[0]}, folga ${folga.toFixed(3)})`);
  if (folga >= FOLGA_MINIMA) return agir(ordem[0], texto);
  fala('Quero ter certeza de que entendi. Você quer:');
  const sugestoes = [...new Set(ordem.filter((i) => i !== 'fora_do_escopo'))].slice(0, 3);
  opcoes([...sugestoes.map((i) => [NOMES[i], () => agir(i, normalizar(texto))]), ['Nenhuma dessas', () => agir('ajuda', '')]]);
}

function comecar() {
  $('baixar').disabled = $('semModelo').disabled = $('modelo').disabled = true;
  $('form').hidden = $('copiar').hidden = false;
  fala('Oi! Sou o guia do kit. Por onde quer começar? Você também pode escrever.');
  menu();
}
$('semModelo').onclick = () => {
  $('estado').textContent = 'Sem classificador: os botões funcionam e o texto livre é entendido por regras.';
  comecar();
};
$('baixar').onclick = async () => {
  $('baixar').disabled = $('semModelo').disabled = $('modelo').disabled = true;
  const inicio = performance.now();
  $('estado').textContent = 'Baixando o classificador...';
  try {
    classificador = await criarClassificador($('modelo').value, (p) => p.status === 'progress' && ($('estado').textContent = `Baixando ${p.file}: ${Math.round(p.progress)}%`));
  } catch (e) {
    $('estado').textContent = `Não foi possível carregar: ${e.message}`;
    $('baixar').disabled = $('semModelo').disabled = $('modelo').disabled = false;
    return;
  }
  $('estado').textContent = `Pronto em ${((performance.now() - inicio) / 1000).toFixed(0)} s.`;
  comecar();
};
$('apagar').onclick = async () => {
  await caches.delete('transformers-cache');
  $('estado').textContent = 'Classificadores apagados deste navegador.';
};
$('form').onsubmit = async (e) => {
  e.preventDefault();
  const texto = $('texto').value.trim();
  const botao = $('form').querySelector('button');
  if (!texto || botao.disabled) return;
  botao.disabled = true;
  $('texto').value = '';
  try {
    await enviar(texto);
  } catch (erro) {
    $('estado').textContent = `Falha ao responder: ${erro.message}`;
  }
  botao.disabled = false;
  rolar();
};
$('copiar').onclick = () => navigator.clipboard.writeText(`# ${classificador ? $('modelo').value : 'sem classificador'}\nPerfil: ${JSON.stringify(perfil)}\n\n${registro.join('\n\n')}\n`);

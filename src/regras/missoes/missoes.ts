// As missões a cada passo: refaz a lista, escolhe o que vai para o cartão e paga o fim do capítulo.
import { CAPITULO, MISSOES } from '#configuracao/missoes/capitulos';
import { atualizarAqui, ehPendencia } from '#regras/missoes/area-da-vez';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import { listarMissoes } from '#regras/missoes/lista-de-missoes';
import { pontoDaMarcada } from '#regras/missoes/ponto-da-missao';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { ganhoPeloRitmo } from '#regras/pedidos/pedidos';

/** O que muda uma missão na hora, sem esperar o próximo segundo. */
const MUDAM_A_LISTA: ReadonlySet<EventoDoJogo['type']> = new Set([
  'alvoLimpo',
  'areaLimpa',
  'consertoPronto',
  'lojaAberta',
  'regiaoAberta',
  'entrouNaRegiao',
  'tampaoPuxado',
  'finalAcabou',
  'vendido',
  'capituloPronto',
]);

const aberta = (missao: Missao): boolean => missao.situacao !== 'feita';

/** O capítulo daqui que ainda dá para fazer. */
const ehCapituloDaqui = (estado: EstadoDoJogo, { tipo, regiao, situacao }: Missao): boolean =>
  tipo === 'chapter' && regiao === estado.regiao && situacao !== 'presa';

/**
 * A marcada; sem ela, o primeiro capítulo daqui que não seja só um resto, depois os restos e o que
 * há em outro lugar. Capítulo pago não volta.
 */
function escolherPrincipal(estado: EstadoDoJogo): Missao | null {
  const { lista, marcada, capitulosPagos } = estado.missoes;
  const escolhida = lista.find((missao) => missao.id === marcada);
  if (escolhida && aberta(escolhida)) return escolhida;
  const roteiro = lista.filter(
    (missao) =>
      aberta(missao) &&
      missao.tipo !== 'repair' &&
      missao.tipo !== 'shop' &&
      !capitulosPagos.includes(missao.id),
  );
  const tampao = roteiro.find(({ tipo, situacao }) => tipo === 'plug' && situacao === 'pronta');
  return (
    tampao ??
    roteiro.find((missao) => ehCapituloDaqui(estado, missao) && !ehPendencia(missao)) ??
    roteiro.find((missao) => ehCapituloDaqui(estado, missao)) ??
    roteiro.find(({ situacao }) => situacao !== 'presa') ??
    roteiro[0] ??
    null
  );
}

const distancia = ({ jogador }: EstadoDoJogo, { x, z }: Missao): number =>
  Math.hypot(jogador.x - x, jogador.z - z);

/** A missão já aparece em outra linha: é ela mesma, ou o passo da vez. */
function ehDaLinha(principal: Missao | null, missao: Missao): boolean {
  if (!principal) return false;
  if (principal.id === missao.id) return true;
  const daVez = principal.passos[principal.passoAtual];
  return (
    missao.tipo === 'repair' &&
    daVez?.tipo === 'repair' &&
    principal.regiao === missao.regiao &&
    daVez.indice === missao.indice
  );
}

/** O mesmo objetivo aparece uma vez só no cartão. */
const jaAparece = ({ missoes }: EstadoDoJogo, missao: Missao): boolean =>
  ehDaLinha(missoes.principal, missao) || ehDaLinha(missoes.aqui, missao);

/** A mais perto que já dá para fazer. */
function acharPerto(estado: EstadoDoJogo): Missao | null {
  const { lista } = estado.missoes;
  let melhor: Missao | null = null;
  let menor: number = MISSOES.pertoEmMetros;
  for (const missao of lista) {
    if (missao.tipo === 'chapter' || missao.situacao !== 'pronta') continue;
    if (missao.regiao !== estado.regiao || jaAparece(estado, missao)) continue;
    const metros = distancia(estado, missao);
    if (metros > menor) continue;
    menor = metros;
    melhor = missao;
  }
  return melhor;
}

/** A vaga só troca depois que a outra fica mais perto por um tempo: nada de piscar. */
function trocarPerto(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const { missoes } = estado;
  const nova = acharPerto(estado);
  const atual = missoes.lista.find(({ id }) => id === missoes.perto?.id);
  const vale =
    atual?.situacao === 'pronta' && atual.regiao === estado.regiao && !jaAparece(estado, atual);
  missoes.perto = vale ? atual : null;
  if (missoes.perto === null || nova?.id === missoes.perto.id) {
    missoes.perto = nova ?? missoes.perto;
    missoes.candidata = null;
    return;
  }
  const id = nova?.id ?? '';
  if (missoes.candidata !== id) {
    missoes.candidata = id;
    missoes.candidataEmSegundos = 0;
  }
  missoes.candidataEmSegundos += dtEmSegundos;
  if (missoes.candidataEmSegundos < MISSOES.trocaDaPertoEmSegundos) return;
  missoes.perto = nova;
  missoes.candidata = null;
}

/** Paga cada capítulo que acabou, uma vez só. */
function pagarCapitulos(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { lista, capitulosPagos } = estado.missoes;
  for (const { id, tipo, situacao, regiao, indice } of lista) {
    if (tipo !== 'chapter' || situacao !== 'feita' || capitulosPagos.includes(id)) continue;
    const dinheiro = Math.max(
      CAPITULO.premioMinimoEmDinheiro,
      ganhoPeloRitmo(estado, CAPITULO.premioEmSegundos),
    );
    capitulosPagos.push(id);
    estado.dinheiro += dinheiro;
    eventos.push({ type: 'capituloPronto', regiao, area: indice, dinheiro });
  }
}

/** O capítulo do cartão andou um passo; o último passo quem avisa é o fim do capítulo. */
function avisarPasso(antes: Missao | null, agora: Missao | null, eventos: EventoDoJogo[]): void {
  if (!antes || !agora || antes.id !== agora.id || agora.passoAtual <= antes.passoAtual) return;
  eventos.push({ type: 'passoPronto', regiao: agora.regiao, area: agora.indice });
}

/** Partida de antes das missões: o que já estava feito entra como pago, sem dinheiro nem festa. */
export function darPorPagos(estado: EstadoDoJogo): void {
  estado.missoes.capitulosPagos = listarMissoes(estado)
    .filter(({ tipo, situacao }) => tipo === 'chapter' && situacao === 'feita')
    .map(({ id }) => id);
}

export function atualizarMissoes(
  estado: EstadoDoJogo,
  acoes: readonly Acao[],
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const { missoes } = estado;
  let mudou = false;
  for (const acao of acoes) {
    if (acao.type !== 'marcarMissao') continue;
    missoes.marcada = acao.missao;
    mudou = true;
  }
  for (const { type } of eventos) if (MUDAM_A_LISTA.has(type)) mudou = true;
  missoes.refazerEmSegundos -= dtEmSegundos;
  if (mudou || missoes.refazerEmSegundos <= 0) {
    missoes.refazerEmSegundos = MISSOES.refazerEmSegundos;
    missoes.lista = listarMissoes(estado);
    pagarCapitulos(estado, eventos);
    const marcada = missoes.lista.find(({ id }) => id === missoes.marcada);
    if (!marcada || !aberta(marcada)) missoes.marcada = null;
    missoes.ponto = pontoDaMarcada(estado);
    const antes = missoes.principal;
    missoes.principal = escolherPrincipal(estado);
    avisarPasso(antes, missoes.principal, eventos);
  }
  atualizarAqui(estado, dtEmSegundos);
  trocarPerto(estado, dtEmSegundos);
}

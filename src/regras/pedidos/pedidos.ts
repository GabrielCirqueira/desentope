// Os pedidos dos moradores: oferecer, conversar, recusar e cumprir.
import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { NOVIDADE } from '#configuracao/pedidos/novidades';
import { PEDIDO, PEDIDOS, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { valorDaPeca } from '#regras/comercio/venda';
import { chegouDoMorador, poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { progressoDe } from '#regras/pedidos/andamento-do-pedido';
import { comecarMeta, ehPossivel } from '#regras/pedidos/metas-dos-pedidos';
import { pontoDoPedido } from '#regras/pedidos/ponto-do-pedido';
import { escolherTomates } from '#regras/pedidos/tomates';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';

const MANDANTES: readonly IdDoMorador[] = ['cida', 'jorge', 'manoel', 'leo'];

/** Os moradores na praça, na ordem em que chegaram. */
function presente(estado: EstadoDoJogo): IdDoMorador[] {
  return MANDANTES.filter((id) => chegouDoMorador(estado, id));
}

/** O que a pessoa ganharia neste tempo jogando normal, medido nos últimos 5 minutos. */
export const ganhoPeloRitmo = (estado: EstadoDoJogo, segundos: number): number =>
  Math.round(estado.reabertura.taxaDaRenda * segundos);

/** O material mais valioso na mochila; com ela vazia, o da primeira área por limpar. */
function materialDaVez(estado: EstadoDoJogo): number {
  let indice = -1;
  for (const [i, quantidade] of estado.backpack.entries()) if (quantidade > 0) indice = i;
  if (indice >= 0) return indice;
  const porLimpar = estado.areas.findIndex((area) => !area.done);
  return porLimpar >= 0 ? porLimpar : estado.areas.length - 1;
}

function tetoDoPremio(estado: EstadoDoJogo): number {
  const mochila = pegarNumerosDe(estado).capacidade * valorDaPeca(estado, materialDaVez(estado));
  return Math.max(PEDIDO.premioMinimoEmDinheiro, PEDIDO.premioMaximoEmMochilas * mochila);
}

function premioPara(estado: EstadoDoJogo): number {
  const premio = Math.max(
    PEDIDO.premioMinimoEmDinheiro,
    ganhoPeloRitmo(estado, PEDIDO.premioEmSegundos),
  );
  const comVantagem = temVantagem(estado, 'requestPay')
    ? premio * VANTAGENS.fatorDoPagamentoDoPedido
    : premio;
  return Math.round(Math.min(comVantagem, tetoDoPremio(estado)));
}

/** O primeiro pedido vem de quem está perto, para a pessoa ver quem chama. */
function bastantePerto(estado: EstadoDoJogo, mandante: IdDoMorador): boolean {
  if (estado.reabertura.pedidosProntos > 0 || estado.reabertura.pedido.ultimaRegra >= 0)
    return true;
  if (estado.segundosJogados > NOVIDADE.aprendizadoEmSegundos) return true;
  const pose = poseDoMorador(estado, mandante);
  if (!pose) return false;
  const metros = Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z);
  return metros <= NOVIDADE.primeiroPedidoEmMetros;
}

/** O último só volta se já passou bastante tempo. */
const podeRepetir = ({ reabertura: { pedido }, segundosJogados }: EstadoDoJogo, regra: number) =>
  regra !== pedido.ultimaRegra ||
  segundosJogados - pedido.aceitoEmSegundos >= PEDIDO.voltaEmSegundos;

/** Oferece um chamado, de tempos em tempos, a quem está na praça. */
export function oferecerPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'none' || estado.segundosJogados < pedido.proximaOfertaEmSegundos) return;
  const mandantes = presente(estado).filter((mandante) => bastantePerto(estado, mandante));
  const opcoes: { regra: number; mandante: IdDoMorador }[] = [];
  for (const mandante of mandantes) {
    for (const [regra, regras] of PEDIDOS.entries()) {
      if (podeRepetir(estado, regra) && ehPossivel(estado, regras, mandante))
        opcoes.push({ regra, mandante });
    }
  }
  if (opcoes.length === 0) {
    pedido.proximaOfertaEmSegundos = estado.segundosJogados + PEDIDO.novaTentativaEmSegundos;
    return;
  }
  // Sem sorteio: gira pelas opções com o tempo, para a mesma partida se repetir.
  const escolha = opcoes[Math.floor(estado.segundosJogados) % opcoes.length];
  const regras = escolha ? PEDIDOS[escolha.regra] : undefined;
  if (!escolha || !regras) return;
  pedido.etapa = 'offered';
  pedido.visto = false;
  pedido.regra = escolha.regra;
  pedido.mandante = escolha.mandante;
  comecarMeta(estado, regras, escolha.mandante);
  pedido.premioEmDinheiro = premioPara(estado);
  pedido.aceitoEmSegundos = estado.segundosJogados;
  eventos.push({ type: 'pedidoOferecido', regra: escolha.regra });
}

/** Tira o pedido do cartão. Outro chamado entra, e este volta depois. */
function retirarPedido(estado: EstadoDoJogo, esperaEmSegundos: number): void {
  const pedido = estado.reabertura.pedido;
  pedido.etapa = 'none';
  pedido.ultimaRegra = pedido.regra;
  pedido.mandante = null;
  pedido.proximaOfertaEmSegundos = estado.segundosJogados + esperaEmSegundos;
}

/** O botão do caderno. */
export function recusarPedido(estado: EstadoDoJogo): void {
  if (estado.reabertura.pedido.etapa !== 'none') retirarPedido(estado, PEDIDO.vaoMinimoEmSegundos);
}

/** Quanto o pedido espera: com a pessoa no lugar, mais; já começado, o que for preciso. */
function esperaDoPedido(estado: EstadoDoJogo): number {
  if (estado.reabertura.pedido.progresso > 0) return Number.POSITIVE_INFINITY;
  const ponto = pontoDoPedido(estado);
  if (!ponto) return PEDIDO.esperaEmSegundos;
  const longe = Math.hypot(estado.jogador.x - ponto.x, estado.jogador.z - ponto.z);
  return longe <= PEDIDO.trabalhoEmMetros ? PEDIDO.esperaPertoEmSegundos : PEDIDO.esperaEmSegundos;
}

/** Sem resposta por um tempo, o pedido dá lugar a outro. */
export function vencerPedido(estado: EstadoDoJogo): void {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return;
  const longe = Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z);
  if (longe <= PEDIDO.ofertaEmMetros) pedido.visto = true;
  if (longe <= PEDIDO.trabalhoEmMetros) return;
  if (estado.segundosJogados - pedido.aceitoEmSegundos < esperaDoPedido(estado)) return;
  retirarPedido(estado, pedido.visto ? PEDIDO.vaoMinimoEmSegundos : 0);
}

/**
 * Conversar com quem pediu, com E a menos de 2,5 m: é opcional. O pedido já valia; a conversa
 * aumenta o prêmio e, se ele tem prazo, começa a contagem.
 */
export function aceitarPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): boolean {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return false;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return false;
  if (Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z) > PEDIDO.ofertaEmMetros)
    return false;
  pedido.etapa = 'accepted';
  pedido.premioEmDinheiro = Math.round(pedido.premioEmDinheiro * PEDIDO.fatorDaConversa);
  pedido.aceitoEmSegundos = estado.segundosJogados;
  eventos.push({ type: 'pedidoAceito', regra: pedido.regra });
  return true;
}

/** O dobro, se há prazo, a pessoa conversou e ainda está dentro dele. */
function fatorDoPrazo(estado: EstadoDoJogo, regras: RegrasDoPedido): number {
  const { etapa, aceitoEmSegundos } = estado.reabertura.pedido;
  if (etapa !== 'accepted' || !regras.bonusEmSegundos) return 1;
  return estado.segundosJogados - aceitoEmSegundos <= regras.bonusEmSegundos ? 2 : 1;
}

/** Conta desde que o pedido aparece no cartão, com conversa ou sem. */
export function atualizarPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const pedido = estado.reabertura.pedido;
  const regras = PEDIDOS[pedido.regra];
  if (pedido.etapa === 'none' || !regras) return;
  pedido.progresso =
    regras.meta === 'tomatoes'
      ? escolherTomates(estado, eventos)
      : progressoDe(estado, regras, eventos);
  if (pedido.progresso < regras.quantia) return;
  const { mandante } = pedido;
  const dinheiro = pedido.premioEmDinheiro * fatorDoPrazo(estado, regras);
  estado.dinheiro += dinheiro;
  if (regras.osso) estado.reabertura.ossoAchado = true;
  else if (regras.umaVez) estado.reabertura.cachorroAchado = true;
  estado.reabertura.pedidosProntos += 1;
  pedido.ultimaRegra = pedido.regra;
  pedido.etapa = 'none';
  pedido.mandante = null;
  const vao =
    PEDIDO.vaoMinimoEmSegundos +
    ((estado.reabertura.pedidosProntos * 37) %
      (PEDIDO.vaoMaximoEmSegundos - PEDIDO.vaoMinimoEmSegundos));
  pedido.proximaOfertaEmSegundos = estado.segundosJogados + vao;
  eventos.push({ type: 'pedidoCumprido', regra: pedido.ultimaRegra, dinheiro, mandante });
  if (regras.umaVez && !regras.osso) eventos.push({ type: 'cachorroEncontrado' });
}

/** Média móvel do que a pessoa ganha por segundo, para o prêmio acompanhar o ritmo dela. */
export function acompanharRenda(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const reabertura = estado.reabertura;
  const ganho = Math.max(0, estado.dinheiro - reabertura.ultimoDinheiro);
  reabertura.ultimoDinheiro = estado.dinheiro;
  const janela = 300;
  const manter = Math.max(0, 1 - dtEmSegundos / janela);
  reabertura.taxaDaRenda = reabertura.taxaDaRenda * manter + ganho / janela;
}

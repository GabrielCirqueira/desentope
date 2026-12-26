// Os pedidos dos moradores: oferecer, aceitar e cumprir.
import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { MARCAS_DO_PEDIDO } from '#configuracao/pedidos/cartao-do-pedido';
import { NOVIDADE } from '#configuracao/pedidos/novidades';
import { PEDIDO, PEDIDOS, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import { chegouDoMorador, poseDoMorador } from '#regras/moradores/moradores';
import { arvorePlantada, ID_DO_DESLIZE, lugarSujo } from '#regras/parque/metas-dos-pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { cargaCheia, comecarMeta, ehPossivel } from '#regras/pedidos/metas-dos-pedidos';
import { escolherTomates } from '#regras/pedidos/tomates';
import { ehLimpoEmVolta } from '#regras/reabertura/consertos';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';

const MANDANTES: readonly IdDoMorador[] = ['cida', 'jorge', 'manoel', 'leo'];

/** Os moradores na praça, na ordem em que chegaram. */
function presente(estado: EstadoDoJogo): IdDoMorador[] {
  return MANDANTES.filter((id) => chegouDoMorador(estado, id));
}

/** O que a pessoa ganharia em `prizeSeconds` jogando normal, medido nos últimos 5 minutos. */
function premioPara(estado: EstadoDoJogo): number {
  const premio = Math.max(
    PEDIDO.premioMinimoEmDinheiro,
    Math.round(estado.reabertura.taxaDaRenda * PEDIDO.premioEmSegundos),
  );
  return temVantagem(estado, 'requestPay')
    ? Math.round(premio * VANTAGENS.fatorDoPagamentoDoPedido)
    : premio;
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

/** Oferece um chamado, de tempos em tempos, a quem está na praça. */
export function oferecerPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'none' || estado.segundosJogados < pedido.proximaOfertaEmSegundos) return;
  const mandantes = presente(estado).filter((mandante) => bastantePerto(estado, mandante));
  const opcoes: { regra: number; mandante: IdDoMorador }[] = [];
  for (const mandante of mandantes) {
    for (const [regra, regras] of PEDIDOS.entries()) {
      if (regra !== pedido.ultimaRegra && ehPossivel(estado, regras, mandante))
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
  comecarMeta(estado, regras, escolha.regra);
  pedido.premioEmDinheiro = premioPara(estado);
  eventos.push({ type: 'pedidoOferecido', regra: escolha.regra });
}

/** Ir embora é recusar: o morador pede de novo depois. */
export function recusarPedido(estado: EstadoDoJogo): void {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return;
  const longe = Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z);
  if (longe <= PEDIDO.ofertaEmMetros) pedido.visto = true;
  if (!pedido.visto || longe <= MARCAS_DO_PEDIDO.recusaEmMetros) return;
  pedido.etapa = 'none';
  pedido.ultimaRegra = pedido.regra;
  pedido.mandante = null;
  pedido.proximaOfertaEmSegundos = estado.segundosJogados + PEDIDO.vaoMinimoEmSegundos;
}

/** Aceita se a pessoa apertou E a menos de 2,5 m de quem pediu. */
export function aceitarPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): boolean {
  const pedido = estado.reabertura.pedido;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return false;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return false;
  if (Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z) > PEDIDO.ofertaEmMetros)
    return false;
  pedido.etapa = 'accepted';
  pedido.aceitoEmSegundos = estado.segundosJogados;
  eventos.push({ type: 'pedidoAceito', regra: pedido.regra });
  return true;
}

function alcancado(estado: EstadoDoJogo, x: number, z: number): boolean {
  return Math.hypot(estado.jogador.x - x, estado.jogador.z - z) <= PEDIDO.pontoEmMetros;
}

/** O que os eventos deste passo somam ao chamado. */
function ganhou(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  eventos: readonly EventoDoJogo[],
): number {
  let soma = 0;
  for (const evento of eventos) soma += ganhoDoEvento(estado, regras, evento);
  return soma;
}

function ganhoDoEvento(estado: EstadoDoJogo, regras: RegrasDoPedido, evento: EventoDoJogo): number {
  switch (evento.type) {
    case 'pecaLevada':
      return regras.meta === 'material' ? evento.quantidade : 0;
    case 'consertoPronto':
      return regras.meta === 'repairAny' ? 1 : 0;
    case 'alvoLimpo':
      return regras.meta === 'washStains' && estado.alvos[evento.alvo]?.tipo === 'dirt' ? 1 : 0;
    case 'vendido':
      return regras.meta === 'sellFull' && evento.pecas >= cargaCheia(estado, regras) ? 1 : 0;
    default:
      return 0;
  }
}

/** Os chamados que dependem de um lugar ou de um alvo, e não de eventos. */
function colocarPronto(estado: EstadoDoJogo, regras: RegrasDoPedido): boolean {
  const pedido = estado.reabertura.pedido;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  switch (regras.meta) {
    case 'bigPull':
    case 'pileClear':
      return alvo !== undefined && alvo.pecasRestantes <= 0;
    case 'findSpot':
      return alcancado(estado, pedido.xDoPonto, pedido.zDoPonto);
    case 'cleanDoor':
    case 'cleanZone':
      return ehLimpoEmVolta(estado, pedido.xDoPonto, pedido.zDoPonto, regras.quantia);
    case 'plantTree':
      return arvorePlantada(estado);
    case 'slide':
      // Pelo que ficou marcado: o brinquedo é usado depois desta conferência, no mesmo passo.
      return estado.brinquedos.usado.includes(ID_DO_DESLIZE);
    case 'cleanPlaces': {
      // A marca passa para o próximo móvel sujo; sem nenhum, está feito.
      const proximo = lugarSujo(estado, regras);
      if (proximo) Object.assign(pedido, { xDoPonto: proximo.x, zDoPonto: proximo.z });
      return proximo === null;
    }
    default:
      return false;
  }
}

function progressoDe(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  eventos: readonly EventoDoJogo[],
): number {
  const progresso = estado.reabertura.pedido.progresso + ganhou(estado, regras, eventos);
  return colocarPronto(estado, regras) ? regras.quantia : progresso;
}

export function atualizarPedido(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const pedido = estado.reabertura.pedido;
  const regras = PEDIDOS[pedido.regra];
  if (pedido.etapa !== 'accepted' || !regras) return;
  pedido.progresso =
    regras.meta === 'tomatoes'
      ? escolherTomates(estado, eventos)
      : progressoDe(estado, regras, eventos);
  if (pedido.progresso < regras.quantia) return;
  const bonus =
    regras.bonusEmSegundos &&
    estado.segundosJogados - pedido.aceitoEmSegundos <= regras.bonusEmSegundos
      ? 2
      : 1;
  const dinheiro = pedido.premioEmDinheiro * bonus;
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
  eventos.push({ type: 'pedidoCumprido', regra: pedido.ultimaRegra, dinheiro });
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

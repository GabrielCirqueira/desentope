// O quanto do pedido aceito já foi feito.

import { PEDIDO, PEDIDOS, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { PEGADAS } from '#configuracao/pedidos/sujeira-fresca';
import { arvorePlantada, ID_DO_DESLIZE, lugarSujo } from '#regras/parque/metas-dos-pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { ehLugarLimpo } from '#regras/pedidos/falta-no-pedido';
import { cargaCheia } from '#regras/pedidos/metas-dos-pedidos';
import { limparPegadas, temPegadas } from '#regras/pedidos/sujeira-fresca';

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
      return ehLugarLimpo(estado, pedido.xDoPonto, pedido.zDoPonto, regras.quantia);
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

export function progressoDe(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  eventos: EventoDoJogo[],
): number {
  if (temPegadas(estado))
    return regras.quantia * (1 - limparPegadas(estado, eventos) / PEGADAS.length);
  const progresso = estado.reabertura.pedido.progresso + ganhou(estado, regras, eventos);
  return colocarPronto(estado, regras) ? regras.quantia : progresso;
}

/** A linha da tabela que vale para este mapa: na praça nova, o que não existe muda de alvo. */
export function regrasDoPedido(estado: EstadoDoJogo, regra: number): RegrasDoPedido | undefined {
  const base = PEDIDOS[regra];
  return base?.naFase && estado.versaoDoMapa >= 2 ? { ...base, ...base.naFase } : base;
}

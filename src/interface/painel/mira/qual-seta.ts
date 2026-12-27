// Qual seta aparece: sempre uma só. A da caçamba, com a mochila cheia, vem antes; depois o pedido
// aceito, a missão marcada e, por último, o que falta limpar.
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';

interface Ponto {
  readonly x: number;
  readonly z: number;
}

export interface EscolhaDaSeta {
  tipo: 'pedido' | 'missao' | 'resto';
  ponto: Ponto;
}

/** O ponto que o chamado aceito marca: o alvo, ou o ponto guardado. */
function pontoDoPedido(estado: EstadoDoJogo): Ponto | null {
  const { pedido } = estado.reabertura;
  if (pedido.etapa !== 'accepted') return null;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  if (pedido.indiceDoAlvo >= 0 && alvo) return alvo;
  if (pedido.xDoPonto === 0 && pedido.zDoPonto === 0) return null;
  return { x: pedido.xDoPonto, z: pedido.zDoPonto };
}

/** O prêmio ainda vale o dobro: correr atrás dele vem antes da missão. */
function temTempo({ reabertura: { pedido }, segundosJogados }: EstadoDoJogo): boolean {
  const bonus = PEDIDOS[pedido.regra]?.bonusEmSegundos ?? 0;
  return segundosJogados - pedido.aceitoEmSegundos < bonus;
}

export function escolherSeta(estado: EstadoDoJogo, comCacamba: boolean): EscolhaDaSeta | null {
  if (comCacamba) return null;
  const pedido = pontoDoPedido(estado);
  const { ponto: missao } = estado.missoes;
  if (pedido && (missao === null || temTempo(estado))) return { tipo: 'pedido', ponto: pedido };
  if (missao) return { tipo: 'missao', ponto: missao };
  const { ponto: resto } = estado.resto;
  return resto && { tipo: 'resto', ponto: resto };
}

// Onde fica o que o pedido da vez marca: o alvo, ou o ponto guardado.
import type { EstadoDoJogo } from '#regras/partida/estado';

export function pontoDoPedido(estado: EstadoDoJogo): { x: number; z: number } | null {
  const { pedido } = estado.reabertura;
  if (pedido.etapa === 'none') return null;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  if (pedido.indiceDoAlvo >= 0 && alvo) return alvo;
  if (pedido.xDoPonto === 0 && pedido.zDoPonto === 0) return null;
  return { x: pedido.xDoPonto, z: pedido.zDoPonto };
}

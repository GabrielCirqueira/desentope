// Catar os tomates que rolaram (F31). Os já catados ficam marcados em bits, e vão no salvamento.
import { CACA_DO_TOMATE } from '#configuracao/pedidos/pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export const tomateEscolhido = (estado: EstadoDoJogo, indice: number): boolean =>
  ((estado.reabertura.pedido.escolhido ?? 0) & (1 << indice)) !== 0;

/** Passar por cima cata. Devolve quantos já foram. */
export function escolherTomates(estado: EstadoDoJogo, eventos: EventoDoJogo[]): number {
  const { pedido } = estado.reabertura;
  let escolhido = 0;
  for (const [indice, [x, z]] of CACA_DO_TOMATE.pontos.entries()) {
    if (tomateEscolhido(estado, indice)) escolhido += 1;
    else if (
      Math.hypot(estado.jogador.x - x, estado.jogador.z - z) <= CACA_DO_TOMATE.escolhaEmMetros
    ) {
      pedido.escolhido = (pedido.escolhido ?? 0) | (1 << indice);
      escolhido += 1;
      eventos.push({ type: 'tomatoPicked' });
    }
  }
  return escolhido;
}

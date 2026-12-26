// Catar os tomates que rolaram (F31). Os já catados ficam marcados em bits, e vão no salvamento.
import { TOMATO_HUNT } from '#configuracao/pedidos/pedidos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

export const tomatoPicked = (state: GameState, index: number): boolean =>
  ((state.revival.request.picked ?? 0) & (1 << index)) !== 0;

/** Passar por cima cata. Devolve quantos já foram. */
export function pickTomatoes(state: GameState, events: GameEvent[]): number {
  const { request } = state.revival;
  let picked = 0;
  for (const [index, [x, z]] of TOMATO_HUNT.spots.entries()) {
    if (tomatoPicked(state, index)) picked += 1;
    else if (Math.hypot(state.player.x - x, state.player.z - z) <= TOMATO_HUNT.pickMeters) {
      request.picked = (request.picked ?? 0) | (1 << index);
      picked += 1;
      events.push({ type: 'tomatoPicked' });
    }
  }
  return picked;
}

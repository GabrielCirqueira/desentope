import type { GameState } from '#regras/partida/estado';
import { canPay, nearbyRepair, repairStage } from '#regras/reabertura/consertos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export type Interaction = 'dumpster' | 'shop' | 'shelf';

/** Um conserto pronto, ao alcance e mais perto que a estação, fica com o E (F39). */
function repairCloser(state: GameState, stationMeters: number): boolean {
  const index = nearbyRepair(state);
  const rules = dataOf(state).repairs[index];
  if (!rules || repairStage(state, index) !== 'ready' || !canPay(state, index)) return false;
  return Math.hypot(state.player.x - rules.x, state.player.z - rules.z) < stationMeters;
}

/** O ponto de uso ao alcance, ou null. Cada região tem os seus (caçamba, barraca, prateleira). */
export function getNearbyInteraction(state: GameState): Interaction | null {
  const { player } = state;
  for (const spot of dataOf(state).stations) {
    const meters = Math.hypot(player.x - spot.x, player.z - spot.z);
    if (meters <= spot.radiusMeters && !repairCloser(state, meters)) return spot.kind;
  }
  return null;
}

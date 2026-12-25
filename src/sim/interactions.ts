import { dataOf } from './region-data';
import type { GameState } from './state';

export type Interaction = 'dumpster' | 'shop' | 'shelf';

/** O ponto de uso ao alcance, ou null. Cada região tem os seus (caçamba, barraca, prateleira). */
export function getNearbyInteraction(state: GameState): Interaction | null {
  const { player } = state;
  for (const spot of dataOf(state).stations) {
    if (Math.hypot(player.x - spot.x, player.z - spot.z) <= spot.radiusMeters) return spot.kind;
  }
  return null;
}

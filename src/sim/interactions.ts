import { INTERACTIONS } from '../config/interactions';
import { WORLD } from '../config/world';
import type { GameState } from './state';

export type Interaction = 'dumpster' | 'shop' | 'shelf';

/** O ponto de uso ao alcance, ou null. */
export function getNearbyInteraction({ player }: GameState): Interaction | null {
  // Os pontos de uso ficam na calçada: de baixo não se alcança.
  if (player.y < WORLD.sidewalkHeightMeters - 0.5) return null;
  for (const name of ['dumpster', 'shop', 'shelf'] as const) {
    const spot = INTERACTIONS[name];
    if (Math.hypot(player.x - spot.x, player.z - spot.z) <= spot.radiusMeters) return name;
  }
  return null;
}

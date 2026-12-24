import { INTERACTIONS } from '../config/interactions';
import type { GameState } from './state';

export type Interaction = 'dumpster' | 'shop' | 'shelf';

/** O ponto de uso ao alcance, ou null. */
export function getNearbyInteraction({ player }: GameState): Interaction | null {
  for (const name of ['dumpster', 'dumpsterNorth', 'shop', 'shelf'] as const) {
    const spot = INTERACTIONS[name];
    if (Math.hypot(player.x - spot.x, player.z - spot.z) <= spot.radiusMeters)
      return name === 'dumpsterNorth' ? 'dumpster' : name;
  }
  return null;
}

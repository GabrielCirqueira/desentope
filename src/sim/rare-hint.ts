import { RARES, type RareId } from '../config/rares';
import { getRareHideout, getVisibleRares } from './rares';
import type { GameState } from './state';

export interface HiddenRare {
  id: RareId;
  x: number;
  y: number;
  z: number;
  distance: number;
  /** De -1 (à esquerda) a 1 (à direita) de quem olha. */
  side: number;
}

/** O raro ainda escondido mais perto, até `meters` de distância; ou null. */
export function getHiddenRareNear(
  state: GameState,
  meters: number,
  from: { x: number; z: number } = state.player,
): HiddenRare | null {
  const { player, raresFound } = state;
  const visible = getVisibleRares(state);
  let best: HiddenRare | null = null;
  for (const { id } of RARES) {
    if (raresFound.includes(id) || visible.includes(id)) continue;
    const target = getRareHideout(state, id);
    if (!target) continue;
    const dx = target.x - from.x;
    const dz = target.z - from.z;
    const distance = Math.hypot(dx, dz);
    if (distance > (best?.distance ?? meters)) continue;
    const length = distance || 1;
    const side = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / length;
    best = { id, x: target.x, y: target.y, z: target.z, distance, side };
  }
  return best;
}

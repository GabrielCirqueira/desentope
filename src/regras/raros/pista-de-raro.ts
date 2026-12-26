import { RARES, type RareId } from '#configuracao/raros/raros';
import type { GameState } from '#regras/partida/estado';
import { getRareHideout, getVisibleRares } from '#regras/raros/raros';
import { getHiddenRegionCoins } from '#regras/regioes/moedas-antigas';

export interface HiddenRare {
  id: RareId;
  x: number;
  y: number;
  z: number;
  distance: number;
  /** De -1 (à esquerda) a 1 (à direita) de quem olha. */
  side: number;
}

function listHiddenRares(state: GameState): Array<{ id: RareId; x: number; y: number; z: number }> {
  if (state.region !== 'plaza') {
    return getHiddenRegionCoins(state).map(({ target }) => ({
      id: 'old-coin',
      x: target.x,
      y: target.y,
      z: target.z,
    }));
  }
  const visible = getVisibleRares(state);
  const out: Array<{ id: RareId; x: number; y: number; z: number }> = [];
  for (const { id } of RARES) {
    if (state.raresFound.includes(id) || visible.includes(id)) continue;
    const target = getRareHideout(state, id);
    if (target) out.push({ id, x: target.x, y: target.y, z: target.z });
  }
  return out;
}

/** O raro ainda escondido mais perto, até `meters` de distância; ou null. */
export function getHiddenRareNear(
  state: GameState,
  meters: number,
  from: { x: number; z: number } = state.player,
): HiddenRare | null {
  const { player } = state;
  let best: HiddenRare | null = null;
  for (const target of listHiddenRares(state)) {
    const dx = target.x - from.x;
    const dz = target.z - from.z;
    const distance = Math.hypot(dx, dz);
    if (distance > (best?.distance ?? meters)) continue;
    const length = distance || 1;
    const side = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / length;
    best = { id: target.id, x: target.x, y: target.y, z: target.z, distance, side };
  }
  return best;
}

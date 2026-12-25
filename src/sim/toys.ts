import { TOY_IDS, TOYS } from '../config/toys';
import type { GameEvent } from './events';
import { dataOf } from './region-data';
import type { GameState } from './state';

export interface ToysState {
  /** Quais já foram usados nesta sessão (a conquista dos 4 conta daqui). */
  used: string[];
  wasHeld: boolean;
}

export const createToys = (): ToysState => ({ used: [], wasHeld: false });

/** O brinquedo ao alcance: um dos montados ou o coreto. Só no parque. */
function nearbyToy(state: GameState): string | null {
  if (state.region !== 'park') return null;
  const { player } = state;
  const gazebo = TOYS.gazebo;
  if (Math.hypot(player.x - gazebo.x, player.z - gazebo.z) <= gazebo.reachMeters) return gazebo.id;
  const { repairs } = dataOf(state);
  for (const [index, rule] of repairs.entries()) {
    if (!rule.slotId || !(TOYS.slotIds as readonly string[]).includes(rule.slotId)) continue;
    if (!state.revival.repaired[index]) continue;
    if (Math.hypot(player.x - rule.x, player.z - rule.z) <= TOYS.reachMeters) return rule.slotId;
  }
  return null;
}

/** Aperta E perto de um brinquedo: usa, uma vez por aperto. */
export function updateToys(state: GameState, holdE: boolean, events: GameEvent[]): void {
  const press = holdE && !state.toys.wasHeld;
  state.toys.wasHeld = holdE;
  if (!press) return;
  const id = nearbyToy(state);
  if (!id || !(TOY_IDS as readonly string[]).includes(id)) return;
  if (!state.toys.used.includes(id)) state.toys.used.push(id);
  events.push({ type: 'toyUsed', id });
}

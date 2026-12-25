import { BENCH, TOY_IDS, TOYS } from '../config/toys';
import type { GameEvent } from './events';
import { dataOf } from './region-data';
import { areasDone } from './regions';
import type { GameState } from './state';

export interface ToysState {
  /** Quais já foram usados nesta sessão (a conquista dos 4 conta daqui). */
  used: string[];
  wasHeld: boolean;
  /** Regiões cuja faixa de "limpa" já saiu nesta sessão. */
  announced: string[];
}

export const createToys = (): ToysState => ({ used: [], wasHeld: false, announced: [] });

/** Um banco consertado ao alcance: E senta. */
function nearbyBench(state: GameState): string | null {
  const { player } = state;
  const { repairs } = dataOf(state);
  for (const [index, rule] of repairs.entries()) {
    if (rule.whole !== BENCH.model || !state.revival.repaired[index]) continue;
    if (Math.hypot(player.x - rule.x, player.z - rule.z) <= BENCH.reachMeters) return BENCH.id;
  }
  return null;
}

/** O brinquedo ao alcance: um dos montados ou o coreto. Só no parque. */
export function nearbyToy(state: GameState): string | null {
  const { player } = state;
  const bench = nearbyBench(state);
  if (bench) return bench;
  if (state.region !== 'park') return null;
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
  if (!id) return;
  const toy = (TOY_IDS as readonly string[]).includes(id);
  if (toy && !state.toys.used.includes(id)) state.toys.used.push(id);
  events.push({ type: 'toyUsed', id });
}

/** A faixa de região limpa: sai uma vez, na feira e no parque, quando a última área termina. */
export function announceRegionClean(state: GameState, events: GameEvent[]): void {
  const { region } = state;
  if (region === 'plaza' || state.toys.announced.includes(region)) return;
  if (areasDone(state, region) < dataOf(state).areas.length) return;
  state.toys.announced.push(region);
  events.push({ type: 'regionCleaned', region });
}

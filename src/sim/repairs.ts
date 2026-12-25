import { REPAIR } from '../config/repairs';
import { PERKS } from '../config/shops';
import type { GameEvent } from './events';
import { hasPerk } from './perks';
import { dataOf } from './region-data';
import { hasSludgeAt } from './sludge';
import type { GameState } from './state';

export type RepairStage = 'dirty' | 'ready' | 'done';

/** Sem lodo nem monte no raio em volta do ponto. */
export function isCleanAround(state: GameState, x: number, z: number, radius: number): boolean {
  for (const target of state.targets) {
    if (target.piecesLeft <= 0 || target.kind === 'loose') continue;
    if (Math.hypot(target.x - x, target.z - z) <= radius + 0.6) return false;
  }
  const step = radius / 2;
  for (let dx = -radius; dx <= radius; dx += step) {
    for (let dz = -radius; dz <= radius; dz += step) {
      if (Math.hypot(dx, dz) > radius) continue;
      if (hasSludgeAt(state.sludge, x + dx, z + dz)) return false;
    }
  }
  return true;
}

export function repairStage(state: GameState, index: number): RepairStage {
  const rules = dataOf(state).repairs[index];
  if (!rules || state.revival.repaired[index]) return 'done';
  return isCleanAround(state, rules.x, rules.z, REPAIR.cleanRadiusMeters) ? 'ready' : 'dirty';
}

export function repairPrice(state: GameState, index: number): number {
  const base = dataOf(state).repairs[index]?.priceDollars ?? 0;
  return Math.round(hasPerk(state, 'cheapRepairs') ? base * (1 - PERKS.repairDiscount) : base);
}

/** O conserto ao alcance, ou -1. */
export function nearbyRepair(state: GameState): number {
  const { player } = state;
  return dataOf(state).repairs.findIndex(
    (rules, index) =>
      !state.revival.repaired[index] &&
      Math.hypot(player.x - rules.x, player.z - rules.z) <= REPAIR.reachMeters,
  );
}

/** Paga e conserta. Devolve false se não dá: sujo, sem dinheiro ou já feito. */
export function finishRepair(state: GameState, index: number, events: GameEvent[]): boolean {
  if (repairStage(state, index) !== 'ready') return false;
  const price = repairPrice(state, index);
  if (state.money < price) return false;
  state.money -= price;
  state.revival.repaired[index] = true;
  events.push({ type: 'repairDone', index });
  return true;
}

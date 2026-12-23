import { LAYERS } from '../config/layers';
import { getBackpackCount } from './backpack';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { getStats } from './stats';

export function getBackpackValue(state: GameState): number {
  let value = 0;
  for (const [index, count] of state.backpack.entries()) {
    value += count * (LAYERS[index]?.moneyPerPiece ?? 0);
  }
  // Arredonda uma vez por venda, nunca por peça.
  return Math.round(value * getStats(state.levels).priceMultiplier);
}

export function sellAll(state: GameState, events: GameEvent[]): void {
  const pieces = getBackpackCount(state);
  if (pieces === 0) return;
  const money = getBackpackValue(state);
  state.money += money;
  state.backpack.fill(0);
  events.push({ type: 'sold', money, pieces });
}

import { LAYERS } from '../config/layers';
import { SELLING } from '../config/selling';
import { getBackpackCount } from './backpack';
import type { GameEvent } from './events';
import { getNearbyInteraction } from './interactions';
import { perkFactors } from './perks';
import type { GameState } from './state';
import { getStatsOf } from './stats';

export function getBackpackValue(state: GameState): number {
  let value = 0;
  for (const [index, count] of state.backpack.entries()) {
    value += count * (LAYERS[index]?.moneyPerPiece ?? 0);
  }
  // Arredonda uma vez por venda, nunca por peça.
  return Math.round(value);
}

export function sellAll(state: GameState, events: GameEvent[]): void {
  const pieces = getBackpackCount(state);
  if (pieces === 0) return;
  const money = getBackpackValue(state);
  state.money += money;
  state.backpack.fill(0);
  events.push({ type: 'sold', money, pieces });
}

/** O que já saiu da mochila nesta venda. `seconds` > 0 enquanto segura. */
export interface SellingState {
  seconds: number;
  carry: number;
  money: number;
  pieces: number;
  /** A mochila estava cheia quando a venda começou: paga um pouco a mais. */
  full: boolean;
}

export function createSelling(): SellingState {
  return { seconds: 0, carry: 0, money: 0, pieces: 0, full: false };
}

/** Tira uma peça da mochila (a de menor área) e devolve o que ela paga; 0 se estiver vazia. */
function takeOnePiece(state: GameState): number {
  for (const [index, count] of state.backpack.entries()) {
    if (count <= 0) continue;
    state.backpack[index] = count - 1;
    return LAYERS[index]?.moneyPerPiece ?? 0;
  }
  return 0;
}

function endSelling(state: GameState, events: GameEvent[]): void {
  const sale = state.selling;
  if (sale.pieces > 0) {
    events.push({ type: 'sold', money: Math.round(sale.money), pieces: sale.pieces });
  }
  Object.assign(state.selling, createSelling());
}

/**
 * Segurar E diante da caçamba esvazia a mochila aos poucos, cada vez mais rápido, pagando peça a
 * peça. Soltar no meio para: o resto fica na mochila.
 */
export function updateSelling(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const sale = state.selling;
  const ready = held && getNearbyInteraction(state) === 'dumpster' && getBackpackCount(state) > 0;
  if (!ready) {
    if (sale.seconds > 0) endSelling(state, events);
    return;
  }
  if (sale.seconds === 0) sale.full = getBackpackCount(state) >= getStatsOf(state).capacity;
  sale.seconds += dtSeconds;
  const ramp = Math.min(1, sale.seconds / SELLING.rampSeconds);
  const rate =
    SELLING.startPiecesPerSecond +
    (SELLING.endPiecesPerSecond - SELLING.startPiecesPerSecond) * ramp;
  sale.carry += rate * dtSeconds;
  const bonus = sale.full ? 1 + SELLING.fullBonus + perkFactors(state).fullLoadBonus : 1;
  for (; sale.carry >= 1; sale.carry -= 1) {
    const price = takeOnePiece(state);
    if (price === 0) break;
    const before = Math.round(sale.money);
    sale.money += price * bonus;
    sale.pieces += 1;
    state.money += Math.round(sale.money) - before;
  }
}

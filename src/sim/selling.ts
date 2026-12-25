import { CART } from '../config/interactions';
import { LAYERS } from '../config/layers';
import { MARKET_MONEY_FACTOR } from '../config/market-areas';
import { PARK_MONEY_FACTOR } from '../config/park-areas';
import { SELLING } from '../config/selling';
import { getBackpackCount } from './backpack';
import { cartAvailable, cartCapacity, cartCount } from './cart';
import type { GameEvent } from './events';
import { getNearbyInteraction } from './interactions';
import { perkFactors } from './perks';
import { dataOf } from './region-data';
import { earnCompost } from './repairs';
import { sellFactor } from './stalls';
import type { GameState } from './state';
import { getStatsOf } from './stats';

/**
 * O que uma peça da área paga aqui: o preço do material, mais caro na feira, com a vantagem das
 * barracas montadas. O preço de venda vem das camadas; o das áreas é o de quem paga sem mochila.
 */
export function pieceValue(state: GameState, index: number): number {
  const data = dataOf(state);
  const area = data.areas[index];
  if (!area) return LAYERS[index]?.moneyPerPiece ?? 0;
  const base = LAYERS.find((layer) => layer.id === area.id)?.moneyPerPiece ?? 0;
  const region = { plaza: 1, market: MARKET_MONEY_FACTOR, park: PARK_MONEY_FACTOR }[data.id];
  return base * region * sellFactor(state, area.id);
}

export function getBackpackValue(state: GameState): number {
  let value = 0;
  for (const [index, count] of state.backpack.entries()) value += count * pieceValue(state, index);
  // Arredonda uma vez por venda, nunca por peça.
  return Math.round(value);
}

export function sellAll(state: GameState, events: GameEvent[]): void {
  const pieces = getBackpackCount(state);
  if (pieces === 0) return;
  const money = getBackpackValue(state);
  state.money += money;
  for (const [index, count] of state.backpack.entries()) {
    for (let i = 0; i < count; i++) earnCompost(state, index);
  }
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
  /** O carrinho estava cheio: paga 25% a mais. */
  cartFull: boolean;
}

export function createSelling(): SellingState {
  return { seconds: 0, carry: 0, money: 0, pieces: 0, full: false, cartFull: false };
}

/** Tira uma peça da mochila (a de menor área) e devolve o que ela paga; 0 se estiver vazia. */
function takeOnePiece(state: GameState): number {
  for (const [index, count] of state.backpack.entries()) {
    if (count <= 0) continue;
    state.backpack[index] = count - 1;
    earnCompost(state, index);
    return pieceValue(state, index);
  }
  // O carrinho vira na caçamba depois da mochila.
  for (const [index, count] of state.cart.load.entries()) {
    if (count <= 0) continue;
    state.cart.load[index] = count - 1;
    earnCompost(state, index);
    return pieceValue(state, index);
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
  const cart = cartAvailable(state) ? cartCount(state) : 0;
  const ready =
    held && getNearbyInteraction(state) === 'dumpster' && getBackpackCount(state) + cart > 0;
  if (!ready) {
    if (sale.seconds > 0) endSelling(state, events);
    return;
  }
  if (sale.seconds === 0) {
    sale.full = getBackpackCount(state) >= getStatsOf(state).capacity;
    sale.cartFull = cart > 0 && cart >= cartCapacity(state);
  }
  sale.seconds += dtSeconds;
  const ramp = Math.min(1, sale.seconds / SELLING.rampSeconds);
  const rate =
    SELLING.startPiecesPerSecond +
    (SELLING.endPiecesPerSecond - SELLING.startPiecesPerSecond) * ramp;
  sale.carry += rate * dtSeconds * (cart > 0 ? CART.dumpRateFactor : 1);
  const bonus = sale.full
    ? 1 + SELLING.fullBonus + perkFactors(state).fullLoadBonus
    : sale.cartFull
      ? 1 + CART.fullBonus
      : 1;
  for (; sale.carry >= 1; sale.carry -= 1) {
    const price = takeOnePiece(state);
    if (price === 0) break;
    const before = Math.round(sale.money);
    sale.money += price * bonus;
    sale.pieces += 1;
    state.money += Math.round(sale.money) - before;
  }
}

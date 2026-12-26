import { SELLING } from '#configuracao/comercio/venda';
import { MARKET_MONEY_FACTOR } from '#configuracao/feira/areas-da-feira';
import { CART } from '#configuracao/jogador/pontos-de-uso';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { PARK_MONEY_FACTOR } from '#configuracao/parque/areas-do-parque';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { sellFactor } from '#regras/feira/barracas';
import { cartCapacity, cartCount, cartNearPlayer } from '#regras/feira/carrinho';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { getBackpackCount } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { earnCompost } from '#regras/reabertura/consertos';
import { perkFactors } from '#regras/reabertura/vantagens-das-lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';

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
  events.push({ type: 'sold', money, pieces, bonus: 0, load: 'part' });
}

/** Peças jogadas direto na caçamba: pagam o preço de sempre, sem o extra da carga cheia. */
export function sellPieces(
  state: GameState,
  area: number,
  pieces: number,
  events: GameEvent[],
): void {
  const money = Math.round(pieces * pieceValue(state, area));
  state.money += money;
  for (let i = 0; i < pieces; i++) earnCompost(state, area);
  events.push({ type: 'sold', money, pieces, bonus: 0, load: 'part' });
}

/** O que já caiu na caçamba nesta venda. `seconds` > 0 enquanto segura. */
export interface SellingState {
  seconds: number;
  /** Quantas peças havia para vender ao começar. */
  total: number;
  money: number;
  pieces: number;
  /** Mochila ou carrinho cheio ao começar: paga esta parte a mais. */
  bonus: number;
  load: SaleLoad;
}

export type SaleLoad = 'part' | 'backpack' | 'cart';

export function createSelling(): SellingState {
  return { seconds: 0, total: 0, money: 0, pieces: 0, bonus: 0, load: 'part' };
}

/** Quantas peças já teriam saído da mochila depois de `seconds`: devagar no começo, rápido no fim. */
export function piecesOut(sale: SellingState, seconds: number): number {
  const { shortestSeconds, secondsPerPiece, longestSeconds, startPace } = SELLING;
  const span = Math.min(longestSeconds, shortestSeconds + sale.total * secondsPerPiece);
  const time = Math.min(1, Math.max(0, seconds) / span);
  if (time >= 1) return Number.POSITIVE_INFINITY;
  return sale.total * time * (startPace + (1 - startPace) * time);
}

/** De que área é a peça que está `ahead` lugares à frente na fila da venda; -1 se acabou. */
export function areaInLine(state: GameState, ahead: number): number {
  let left = ahead;
  for (const line of [state.backpack, state.cart.load]) {
    for (const [index, count] of line.entries()) {
      if (left < count) return index;
      left -= count;
    }
  }
  return -1;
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
  const { money, pieces, bonus, load } = state.selling;
  if (pieces > 0) events.push({ type: 'sold', money: Math.round(money), pieces, bonus, load });
  Object.assign(state.selling, createSelling());
}

function beginSelling(state: GameState, pieces: number, cart: number): void {
  const sale = state.selling;
  sale.total = pieces;
  if (cart > 0 && cart >= cartCapacity(state)) {
    sale.load = 'cart';
    sale.bonus = CART.fullBonus + perkFactors(state).fullLoadBonus;
  } else if (getBackpackCount(state) >= getStatsOf(state).capacity) {
    sale.load = 'backpack';
    sale.bonus = SELLING.fullBonus + perkFactors(state).fullLoadBonus;
  }
}

/**
 * Segurar E diante da caçamba esvazia a mochila aos poucos, cada vez mais rápido. A peça só sai da
 * conta e paga quando cai: soltar no meio para, e o resto (o que estava no ar também) fica.
 */
export function updateSelling(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const sale = state.selling;
  const cart = cartNearPlayer(state) ? cartCount(state) : 0;
  const left = getBackpackCount(state) + cart;
  if (!held || left === 0 || getNearbyInteraction(state) !== 'dumpster') {
    if (sale.seconds > 0) endSelling(state, events);
    return;
  }
  if (sale.seconds === 0) beginSelling(state, left, cart);
  sale.seconds += dtSeconds;
  const landed = piecesOut(sale, sale.seconds - SELLING.flightSeconds);
  const from = sale.pieces;
  while (sale.pieces + 1 <= landed) {
    const price = takeOnePiece(state);
    if (price === 0) break;
    const before = Math.round(sale.money);
    sale.money += price * (1 + sale.bonus);
    sale.pieces += 1;
    state.money += Math.round(sale.money) - before;
  }
  if (sale.pieces === from) return;
  const share = Math.min(1, sale.pieces / Math.max(1, sale.total));
  events.push({ type: 'saleLanded', pieces: sale.pieces - from, share });
}

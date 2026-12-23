import { LAYERS } from '../config/layers';
import { RARE, RARES, type RareId } from '../config/rares';
import type { GameEvent } from './events';
import { randomAt } from './random';
import type { GameState } from './state';
import { getStats } from './stats';

export function getLayerRares(layerIndex: number): RareId[] {
  const layer = LAYERS[layerIndex]?.id;
  return RARES.filter((rare) => rare.layer === layer).map((rare) => rare.id);
}

/** Depois de quantas peças o raro aparece: um em cada terço da camada. */
export function getRevealPoint(seed: number, layerIndex: number, slot: number): number {
  const third = (LAYERS[layerIndex]?.pieces ?? 0) / RARE.perLayer;
  const roll = randomAt(seed, layerIndex * RARE.perLayer + slot);
  return Math.max(1, Math.floor((slot + roll) * third));
}

/** Raros que já apareceram na camada atual e esperam a puxada que os coleta. */
export function getPendingRares(state: GameState): RareId[] {
  const removed = (LAYERS[state.layerIndex]?.pieces ?? 0) - state.piecesLeft;
  return getLayerRares(state.layerIndex).filter(
    (id, slot) =>
      !state.raresFound.includes(id) &&
      removed >= getRevealPoint(state.seed, state.layerIndex, slot),
  );
}

export function getRareReward(state: GameState, layerIndex: number): number {
  const layer = LAYERS[layerIndex];
  if (!layer) return 0;
  const layerValue = layer.pieces * layer.moneyPerPiece * getStats(state.levels).priceMultiplier;
  return Math.max(1, Math.round(layerValue * RARE.valueShare));
}

/** Paga na hora, sem ocupar a mochila. Devolve quantos foram. */
export function collectRares(state: GameState, events: GameEvent[]): number {
  const pending = getPendingRares(state);
  for (const id of pending) {
    const money = getRareReward(state, state.layerIndex);
    state.money += money;
    state.raresFound.push(id);
    events.push({ type: 'rareCollected', id, money });
  }
  return pending.length;
}

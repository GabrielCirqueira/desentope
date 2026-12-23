import { UPGRADE_IDS, UPGRADES, type UpgradeId } from '../config/upgrades';
import { getBackpackCount, getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import { getNearbyInteraction } from './interactions';
import type { GameState } from './state';
import { getStats } from './stats';
import { canBuy, getUpgradeCost } from './upgrades';

export type Hint = 'pull' | 'sell' | 'buy';
export type Prompt = 'sell' | 'shop';

/** Marca o que já foi feito pela primeira vez, para a dica não voltar. */
export function rememberActions(state: GameState, events: readonly GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'pieceRemoved') state.done.pull = true;
    if (event.type === 'sold') state.done.sell = true;
    if (event.type === 'upgradeBought') state.done.buy = true;
  }
}

/** Uma dica por vez, na ordem em que se aprende: puxar, vender, comprar. */
export function getActiveHint(state: GameState): Hint | null {
  const { done } = state;
  if (!done.pull) return 'pull';
  const full = getFreeSpace(state, getStats(state.levels).capacity) === 0;
  if (!done.sell) return full ? 'sell' : null;
  if (!done.buy && UPGRADE_IDS.some((id) => canBuy(state, id))) return 'buy';
  return null;
}

/** O que a tecla de interagir faria agora. */
export function getPrompt(state: GameState): Prompt | null {
  const nearby = getNearbyInteraction(state);
  if (nearby === 'dumpster') return getBackpackCount(state) > 0 ? 'sell' : null;
  return nearby === 'shop' ? 'shop' : null;
}

/** A melhoria mais barata que ainda não está no máximo. */
export function getCheapestUpgrade(state: GameState): UpgradeId | null {
  let best: UpgradeId | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  for (const id of UPGRADE_IDS) {
    const level = state.levels[id];
    if (level >= UPGRADES[id].maxLevel) continue;
    const cost = getUpgradeCost(id, level);
    if (cost < bestCost) {
      best = id;
      bestCost = cost;
    }
  }
  return best;
}

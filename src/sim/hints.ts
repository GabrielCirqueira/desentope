import type { TargetKind } from '../config/targets';
import { UPGRADE_IDS, UPGRADES, type UpgradeId } from '../config/upgrades';
import { getBackpackCount, getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import { canSkipFinale } from './finale';
import { getNearbyInteraction } from './interactions';
import type { GameState } from './state';
import { getStats } from './stats';
import { canBuy, getUpgradeCost } from './upgrades';

export type Hint =
  | 'wipe'
  | 'run'
  | 'pick'
  | 'sweep'
  | 'pile'
  | 'sell'
  | 'buy'
  | 'big'
  | 'wash'
  | 'drain'
  | 'collection';
export type Prompt = 'sell' | 'shop' | 'collection' | 'plug' | 'skip';

/** O que cada tipo de alvo ensina na primeira vez que se usa. */
const LEARNED_BY: Record<TargetKind, 'pick' | 'pile' | 'big' | 'wash' | 'drain'> = {
  loose: 'pick',
  pile: 'pile',
  big: 'big',
  dirt: 'wash',
  drain: 'drain',
};

/** Marca o que já foi feito pela primeira vez, para a dica não voltar. */
export function rememberActions(state: GameState, events: readonly GameEvent[]): void {
  if (state.running) state.done.run = true;
  if (state.floorTool.removed > 0) state.done.wipe = true;
  if (state.sweeping) state.done.sweep = true;
  for (const event of events) {
    if (event.type === 'pieceRemoved') state.done.pull = true;
    if (event.type === 'sold') state.done.sell = true;
    if (event.type === 'upgradeBought') state.done.buy = true;
    if (event.type !== 'targetHit') continue;
    const kind = state.targets[event.target]?.kind;
    if (kind) state.done[LEARNED_BY[kind]] = true;
  }
}

/** Quantos soltos estão ao alcance de um leque de varrer. */
const SWEEP_CROWD = 4;
const SWEEP_CROWD_METERS = 2.5;

function looseAround(state: GameState): number {
  let count = 0;
  for (const target of state.targets) {
    if (target.kind !== 'loose' || target.piecesLeft === 0) continue;
    const near = Math.hypot(target.x - state.player.x, target.z - state.player.z);
    if (near <= SWEEP_CROWD_METERS) count += 1;
  }
  return count;
}

/** A dica do alvo mirado, se a pessoa ainda não aprendeu a usá-lo. */
function aimedHint(state: GameState): Hint | null {
  const aimed = state.targets[state.aimTarget];
  if (!aimed || aimed.piecesLeft === 0) return null;
  const flag = LEARNED_BY[aimed.kind];
  if (state.done[flag]) return null;
  return flag;
}

/**
 * Uma dica por vez, na ordem em que se aprende: segurar e andar, correr, catar, varrer, tirar do monte, vender,
 * comprar, arrancar, lavar, desentupir. Cada uma aparece só quando a situação acontece e some
 * depois de feita.
 */
export function getActiveHint(state: GameState): Hint | null {
  const { done } = state;
  if (!done.wipe) return 'wipe';
  if (!done.run) return 'run';
  const aimed = aimedHint(state);
  if (aimed === 'pick') return aimed;
  if (!done.sweep && looseAround(state) >= SWEEP_CROWD) return 'sweep';
  if (aimed === 'pile') return aimed;
  const full = getFreeSpace(state, getStats(state.levels).capacity) === 0;
  if (!done.sell && full) return 'sell';
  if (!done.buy && done.sell && UPGRADE_IDS.some((id) => canBuy(state, id))) return 'buy';
  if (aimed) return aimed;
  if (!done.collection && state.raresFound.length > 0) return 'collection';
  return null;
}

/** O que a tecla de interagir faria agora. */
export function getPrompt(state: GameState): Prompt | null {
  if (state.finale.stage === 'plug') return 'plug';
  if (canSkipFinale(state)) return 'skip';
  const nearby = getNearbyInteraction(state);
  if (nearby === 'dumpster') return getBackpackCount(state) > 0 ? 'sell' : null;
  if (nearby === 'shelf') return 'collection';
  return nearby;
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

export type Objective = 'collect' | 'sell' | 'buy' | 'pile';

/**
 * A linha de objetivo do canto, uma por vez: catar até encher, vender, comprar e tirar o primeiro
 * monte. Some depois do primeiro ralo aberto.
 */
export function getObjective(state: GameState): Objective | null {
  const { done } = state;
  if (done.drain) return null;
  if (!done.sell) {
    const full = getFreeSpace(state, getStats(state.levels).capacity) === 0;
    return full ? 'sell' : 'collect';
  }
  if (!done.buy) return 'buy';
  if (!done.pile) return 'pile';
  return null;
}

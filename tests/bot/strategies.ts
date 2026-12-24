import { LAYERS } from '../../src/config/layers';
import {
  UPGRADE_IDS,
  UPGRADES,
  type UpgradeId,
  type UpgradeLevels,
} from '../../src/config/upgrades';
import type { GameState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { canBuy, getUpgradeCost } from '../../src/sim/upgrades';

/** Devolve a melhoria a comprar agora, ou null para esperar. */
export type Strategy = (state: GameState) => UpgradeId | null;

/**
 * Parada para catar: cada uma recolhe mais peças quanto maior o Alcance, e custa uns segundos de
 * andar e mirar. É assim que a compra bem enxerga o valor do Alcance.
 */
const PIECES_PER_REACH_METER = 4;
const STOP_SECONDS = 1.5;
/** Uma ida à caçamba. TODO(tópico 98): o robô passa a andar até lá. */
export const TRIP_SECONDS = 14;

function moneyPerSecond(levels: UpgradeLevels, layerIndex: number): number {
  const stats = getStats(levels);
  const layer = LAYERS[layerIndex] ?? LAYERS[0];
  const pullSeconds = (stats.capacity * layer.resistance) / stats.strength / stats.pullsPerSecond;
  const money = stats.capacity * layer.moneyPerPiece * stats.priceMultiplier;
  const stops = stats.capacity / (1 + stats.reachMeters * PIECES_PER_REACH_METER);
  return money / (pullSeconds + TRIP_SECONDS + stops * STOP_SECONDS);
}

/** Maior ganho de ritmo por dinheiro gasto; junta até poder pagar. */
export const buyWell: Strategy = (state) => {
  const now = moneyPerSecond(state.levels, state.layerIndex);
  let best: UpgradeId | null = null;
  let bestScore = 0;
  for (const id of UPGRADE_IDS) {
    const level = state.levels[id];
    if (level >= UPGRADES[id].maxLevel) continue;
    const next = moneyPerSecond({ ...state.levels, [id]: level + 1 }, state.layerIndex);
    const score = (next / now - 1) / getUpgradeCost(id, level);
    if (score > bestScore) [best, bestScore] = [id, score];
  }
  return best && canBuy(state, best) ? best : null;
};

/** Compra na hora uma melhoria sorteada entre as que o dinheiro cobre. */
export function buyAtRandom(seed: number): Strategy {
  let value = seed;
  return (state) => {
    const affordable = UPGRADE_IDS.filter((id) => canBuy(state, id));
    // Gerador congruente: mesma semente, mesma partida.
    value = (value * 48_271) % 2_147_483_647;
    return affordable[value % Math.max(affordable.length, 1)] ?? null;
  };
}

export const buyNothing: Strategy = () => null;

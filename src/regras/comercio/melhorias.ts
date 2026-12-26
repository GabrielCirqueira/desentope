import {
  LATE_SIZE,
  UPGRADE_LEVELS_PER_REGION,
  UPGRADES,
  UPGRADES_WITH_REGION_LEVELS,
  type UpgradeId,
} from '#configuracao/comercio/melhorias';
import { getTool } from '#regras/comercio/numeros-das-melhorias';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

/** Preço para sair de `level` e chegar ao seguinte. */
export function getUpgradeCost(id: UpgradeId, level: number): number {
  const { baseCost, costGrowth } = UPGRADES[id];
  const late = id === 'size' ? Math.max(0, level - LATE_SIZE.afterLevel) : 0;
  return Math.round(baseCost * costGrowth ** (level - late) * LATE_SIZE.costGrowth ** late);
}

/** O nível mais alto que dá para comprar agora: a feira e o parque liberam 5 níveis cada. */
export function upgradeCap(state: GameState, id: UpgradeId): number {
  if (!UPGRADES_WITH_REGION_LEVELS.includes(id)) return UPGRADES[id].maxLevel;
  const opened = ['market', 'park'].filter((region) => state.regionsOpen.includes(region as never));
  const locked = 2 - opened.length;
  return UPGRADES[id].maxLevel - locked * UPGRADE_LEVELS_PER_REGION;
}

/** O último nível da praça: é ele que vale para a conquista de levar uma melhoria ao máximo. */
export const plazaCap = (id: UpgradeId): number =>
  UPGRADES[id].maxLevel -
  (UPGRADES_WITH_REGION_LEVELS.includes(id) ? 2 * UPGRADE_LEVELS_PER_REGION : 0);

export function canBuy(state: GameState, id: UpgradeId): boolean {
  const level = state.levels[id];
  return level < upgradeCap(state, id) && state.money >= getUpgradeCost(id, level);
}

export function buyUpgrade(state: GameState, id: UpgradeId, events: GameEvent[]): void {
  if (!canBuy(state, id)) return;
  const toolBefore = getTool(state.levels.strength);
  state.money -= getUpgradeCost(id, state.levels[id]);
  state.levels[id] += 1;
  events.push({ type: 'upgradeBought', upgrade: id, level: state.levels[id] });
  const tool = getTool(state.levels.strength);
  if (tool !== toolBefore) events.push({ type: 'toolChanged', tool });
}

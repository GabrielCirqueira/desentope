import { UPGRADES, type UpgradeId } from '../config/upgrades';
import type { GameEvent } from './events';
import type { GameState } from './state';
import { getTool } from './stats';

/** Preço para sair de `level` e chegar ao seguinte. */
export function getUpgradeCost(id: UpgradeId, level: number): number {
  const { baseCost, costGrowth } = UPGRADES[id];
  return Math.round(baseCost * costGrowth ** level);
}

export function canBuy(state: GameState, id: UpgradeId): boolean {
  const level = state.levels[id];
  return level < UPGRADES[id].maxLevel && state.money >= getUpgradeCost(id, level);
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

import { TOOLS, type ToolId } from '../config/tools';
import { UPGRADES, type UpgradeId, type UpgradeLevels } from '../config/upgrades';

export interface Stats {
  strength: number;
  pullsPerSecond: number;
  capacity: number;
  priceMultiplier: number;
  tripSeconds: number;
}

/** Efeito composto: cada nível multiplica o anterior. */
export function getUpgradeValue(id: UpgradeId, level: number): number {
  const { baseValue, effectPerLevel } = UPGRADES[id];
  return baseValue * (1 + effectPerLevel) ** level;
}

export function getStats(levels: UpgradeLevels): Stats {
  return {
    strength: getUpgradeValue('strength', levels.strength),
    pullsPerSecond: getUpgradeValue('speed', levels.speed),
    capacity: Math.floor(getUpgradeValue('backpack', levels.backpack) + 1e-9),
    priceMultiplier: getUpgradeValue('price', levels.price),
    tripSeconds: getUpgradeValue('boots', levels.boots),
  };
}

export function getTool(strengthLevel: number): ToolId {
  let tool: ToolId = TOOLS[0].id;
  for (const candidate of TOOLS) {
    if (strengthLevel >= candidate.strengthLevel) tool = candidate.id;
  }
  return tool;
}

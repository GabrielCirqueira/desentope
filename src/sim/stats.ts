import { REACH } from '../config/loose';
import { PLAYER } from '../config/player';
import { TOOLS, type ToolId } from '../config/tools';
import {
  UPGRADES,
  type UpgradeId,
  type UpgradeLevels,
  WALK_PER_SPEED_LEVEL,
} from '../config/upgrades';

export interface Stats {
  strength: number;
  pullsPerSecond: number;
  capacity: number;
  priceMultiplier: number;
  walkMetersPerSecond: number;
  runMetersPerSecond: number;
  /** Raio de catar, em metros. */
  reachMeters: number;
}

/** Efeito composto: cada nível multiplica o anterior. */
export function getUpgradeValue(id: UpgradeId, level: number): number {
  const { baseValue, effectPerLevel } = UPGRADES[id];
  return baseValue * (1 + effectPerLevel) ** level;
}

export function getStats(levels: UpgradeLevels): Stats {
  const pace = (1 + WALK_PER_SPEED_LEVEL) ** levels.speed;
  return {
    strength: getUpgradeValue('strength', levels.strength),
    pullsPerSecond: getUpgradeValue('speed', levels.speed),
    capacity: Math.floor(getUpgradeValue('backpack', levels.backpack) + 1e-9),
    // Não há mais melhoria de preço; o campo some quando o ritmo for refeito (tópico 98).
    priceMultiplier: 1,
    walkMetersPerSecond: PLAYER.walkMetersPerSecond * pace,
    runMetersPerSecond: PLAYER.runMetersPerSecond * pace,
    reachMeters: REACH.baseMeters,
  };
}

export function getTool(strengthLevel: number): ToolId {
  let tool: ToolId = TOOLS[0].id;
  for (const candidate of TOOLS) {
    if (strengthLevel >= candidate.strengthLevel) tool = candidate.id;
  }
  return tool;
}

import { REACH } from '../config/loose';
import { PLAYER } from '../config/player';
import { TOOLS, type ToolId } from '../config/tools';
import { UPGRADES, type UpgradeId, type UpgradeLevels } from '../config/upgrades';

export interface Stats {
  strength: number;
  pullsPerSecond: number;
  capacity: number;
  priceMultiplier: number;
  tripSeconds: number;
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
  const tripSeconds = getUpgradeValue('boots', levels.boots);
  const bootsFactor = UPGRADES.boots.baseValue / tripSeconds;
  return {
    strength: getUpgradeValue('strength', levels.strength),
    pullsPerSecond: getUpgradeValue('speed', levels.speed),
    capacity: Math.floor(getUpgradeValue('backpack', levels.backpack) + 1e-9),
    priceMultiplier: getUpgradeValue('price', levels.price),
    tripSeconds,
    // As Botas encurtam a viagem: o mesmo ganho vale para andar e para correr.
    walkMetersPerSecond: PLAYER.walkMetersPerSecond * bootsFactor,
    runMetersPerSecond: PLAYER.runMetersPerSecond * bootsFactor,
    reachMeters: REACH.baseMeters + REACH.perLevelMeters * levels.reach,
  };
}

export function getTool(strengthLevel: number): ToolId {
  let tool: ToolId = TOOLS[0].id;
  for (const candidate of TOOLS) {
    if (strengthLevel >= candidate.strengthLevel) tool = candidate.id;
  }
  return tool;
}

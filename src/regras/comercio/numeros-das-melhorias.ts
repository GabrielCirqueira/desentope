import {
  UPGRADES,
  type UpgradeId,
  type UpgradeLevels,
  WALK_PER_SPEED_LEVEL,
} from '#configuracao/comercio/melhorias';
import { TOOLS, type ToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { PLAYER } from '#configuracao/jogador/corpo';
import { REACH } from '#configuracao/lixo/soltos';
import type { GameState } from '#regras/partida/estado';
import { NO_PERKS, type PerkFactors, perkFactors } from '#regras/reabertura/vantagens-das-lojas';

export interface Stats {
  strength: number;
  pullsPerSecond: number;
  capacity: number;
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

export function getStats(levels: UpgradeLevels, perks: PerkFactors = NO_PERKS): Stats {
  const pace = (1 + WALK_PER_SPEED_LEVEL) ** levels.speed * perks.pace;
  return {
    strength: getUpgradeValue('strength', levels.strength) * perks.strength,
    pullsPerSecond: getUpgradeValue('speed', levels.speed),
    capacity: Math.floor(getUpgradeValue('backpack', levels.backpack) * perks.capacity + 1e-9),
    // Não há mais melhoria de preço; o campo some quando o ritmo for refeito (tópico 98).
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

/** Os números da pessoa agora: as melhorias mais o que as lojas abertas dão. */
export const getStatsOf = (state: GameState): Stats => getStats(state.levels, perkFactors(state));

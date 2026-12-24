import { ACHIEVEMENTS, type AchievementCode, type Condition } from '../config/achievements';
import { RARES } from '../config/rares';
import { TOOLS } from '../config/tools';
import { UPGRADE_IDS, UPGRADES } from '../config/upgrades';
import { getAreaPercent, isAreaCleared } from './areas';
import type { GameEvent } from './events';
import { getRemainingPieces, getTotalPieces } from './progress';
import type { GameState } from './state';

/** Que acontecimento pode cumprir cada tipo de conquista. */
const TRIGGERS: Record<Condition['kind'], GameEvent['type']> = {
  pieces: 'pieceRemoved',
  layer: 'layerCleared',
  tool: 'toolChanged',
  allRares: 'rareCollected',
  maxUpgrade: 'upgradeBought',
  fastFinish: 'finaleEnded',
};

/** A ordem das áreas é livre: vale a área limpa, não o número da que está em foco. */
function isLayerCleared(state: GameState, number: number): boolean {
  return isAreaCleared(state, number - 1);
}

function hasTool(state: GameState, tool: string): boolean {
  const needed = TOOLS.find((candidate) => candidate.id === tool)?.strengthLevel ?? 0;
  return state.levels.strength >= needed;
}

function isMet(condition: Condition, state: GameState): boolean {
  switch (condition.kind) {
    case 'pieces':
      return getTotalPieces() - getRemainingPieces(state) >= condition.count;
    case 'layer':
      return isLayerCleared(state, condition.number);
    case 'tool':
      return hasTool(state, condition.tool);
    case 'allRares':
      return state.raresFound.length === RARES.length;
    case 'maxUpgrade':
      return UPGRADE_IDS.some((id) => state.levels[id] >= UPGRADES[id].maxLevel);
    case 'fastFinish':
      return state.finished && state.playSeconds < condition.underSeconds;
  }
}

/**
 * As conquistas novas. Com `events`, só olha o que eles podem ter mudado; sem eles,
 * confere tudo, ao abrir uma partida.
 */
export function findAchievements(
  state: GameState,
  unlocked: ReadonlySet<string>,
  events?: readonly GameEvent[],
): AchievementCode[] {
  return ACHIEVEMENTS.filter(
    ({ code, condition }) =>
      !unlocked.has(code) &&
      (!events || events.some((event) => event.type === TRIGGERS[condition.kind])) &&
      isMet(condition, state),
  ).map(({ code }) => code);
}

/** Quanto já se andou até cada conquista, de 0 a 1. */
export function getAchievementShare(condition: Condition, state: GameState): number {
  const share = (value: number, total: number) => Math.min(1, value / total);
  switch (condition.kind) {
    case 'pieces':
      return share(getTotalPieces() - getRemainingPieces(state), condition.count);
    case 'layer':
      return getAreaPercent(state, condition.number - 1) / 100;
    case 'tool': {
      const needed = TOOLS.find((tool) => tool.id === condition.tool)?.strengthLevel ?? 0;
      return needed === 0 ? 1 : share(state.levels.strength, needed);
    }
    case 'allRares':
      return share(state.raresFound.length, RARES.length);
    case 'maxUpgrade':
      return Math.max(...UPGRADE_IDS.map((id) => state.levels[id] / UPGRADES[id].maxLevel));
    case 'fastFinish':
      return 0;
  }
}

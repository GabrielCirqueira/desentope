import { ACHIEVEMENTS, type AchievementCode, type Condition } from '../config/achievements';
import { RARES } from '../config/rares';
import { TOOLS } from '../config/tools';
import { UPGRADE_IDS, UPGRADES } from '../config/upgrades';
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

function isLayerCleared(state: GameState, number: number): boolean {
  const index = number - 1;
  if (index < state.layerIndex) return true;
  // A última camada não passa para uma próxima: quem diz é o final.
  return index === state.layerIndex && state.finale.stage !== 'none';
}

function hasTool(state: GameState, tool: string): boolean {
  const needed = TOOLS.find((candidate) => candidate.id === tool)?.strengthLevel ?? 0;
  return state.levels.strength >= needed;
}

function isMet(condition: Condition, state: GameState): boolean {
  switch (condition.kind) {
    case 'pieces':
      return getTotalPieces(state.layerCount) - getRemainingPieces(state) >= condition.count;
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

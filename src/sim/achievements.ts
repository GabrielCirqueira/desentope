import { ACHIEVEMENTS, type AchievementCode, type Condition } from '../config/achievements';
import { FLOOR_TOOLS, type FloorToolKind } from '../config/floor-tools';
import { RARES } from '../config/rares';
import type { RegionId } from '../config/regions';
import { UPGRADE_IDS } from '../config/upgrades';
import { getAreaPercent, isAreaCleared } from './areas';
import type { GameEvent } from './events';
import { getRemainingPieces, getTotalPieces } from './progress';
import { regionData } from './region-data';
import type { GameState } from './state';
import { plazaCap } from './upgrades';

/** Que acontecimento pode cumprir cada tipo de conquista. */
const TRIGGERS: Record<Condition['kind'], GameEvent['type']> = {
  pieces: 'pieceRemoved',
  layer: 'layerCleared',
  tool: 'upgradeBought',
  allRares: 'rareCollected',
  maxUpgrade: 'upgradeBought',
  fastFinish: 'finaleEnded',
  repairs: 'repairDone',
  shops: 'shopOpened',
  dog: 'dogFound',
  requests: 'requestDone',
  toys: 'toyUsed',
  stalls: 'repairDone',
  plants: 'repairDone',
  regionOpen: 'regionOpened',
  cityClean: 'cityCleaned',
};

/** Quantas barracas (ou plantas) já estão montadas numa região, esteja a pessoa nela ou não. */
function placedIn(state: GameState, region: RegionId, plants: boolean): number {
  const revival = region === state.region ? state.revival : state.regionSlots[region]?.revival;
  if (!revival) return 0;
  return regionData(region).repairs.filter(
    (rule, index) =>
      rule.assemble === true && (rule.plant === true) === plants && revival.repaired[index],
  ).length;
}

/** A ordem das áreas é livre: vale a área limpa, não o número da que está em foco. */
function isLayerCleared(state: GameState, number: number): boolean {
  return isAreaCleared(state, number - 1);
}

/** O primeiro nível de Tamanho que dá aquela ferramenta. */
function toolLevel(kind: FloorToolKind): number {
  return FLOOR_TOOLS.findIndex((tool) => tool.kind === kind);
}

function isMet(condition: Condition, state: GameState): boolean {
  switch (condition.kind) {
    case 'pieces':
      return getTotalPieces() - getRemainingPieces(state) >= condition.count;
    case 'layer':
      return isLayerCleared(state, condition.number);
    case 'tool':
      return state.levels.size >= toolLevel(condition.tool);
    case 'allRares':
      return state.raresFound.length === RARES.length;
    case 'maxUpgrade':
      return UPGRADE_IDS.some((id) => state.levels[id] >= plazaCap(id));
    case 'fastFinish':
      return state.finished && state.playSeconds < condition.underSeconds;
    case 'repairs':
      return state.revival.repaired.filter(Boolean).length >= condition.count;
    case 'shops':
      return state.revival.shopOpen.filter(Boolean).length >= condition.count;
    case 'dog':
      return state.revival.dogFound;
    case 'requests':
      return state.revival.requestsDone >= condition.count;
    case 'toys':
      return state.toys.used.length >= condition.count;
    case 'stalls':
      return placedIn(state, 'market', false) >= condition.count;
    case 'plants':
      return placedIn(state, 'park', true) >= condition.count;
    case 'regionOpen':
      return state.regionsOpen.includes(condition.region);
    case 'cityClean':
      return state.finished && (!condition.perfect || state.cityPerfect);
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
    case 'tool':
      return share(state.levels.size, toolLevel(condition.tool));
    case 'allRares':
      return share(state.raresFound.length, RARES.length);
    case 'maxUpgrade':
      return Math.max(...UPGRADE_IDS.map((id) => state.levels[id] / plazaCap(id)));
    case 'fastFinish':
      return 0;
    case 'repairs':
      return share(state.revival.repaired.filter(Boolean).length, condition.count);
    case 'shops':
      return share(state.revival.shopOpen.filter(Boolean).length, condition.count);
    case 'dog':
      return state.revival.dogFound ? 1 : 0;
    case 'requests':
      return share(state.revival.requestsDone, condition.count);
    case 'toys':
      return share(state.toys.used.length, condition.count);
    case 'stalls':
      return share(placedIn(state, 'market', false), condition.count);
    case 'plants':
      return share(placedIn(state, 'park', true), condition.count);
    case 'regionOpen':
      return state.regionsOpen.includes(condition.region) ? 1 : 0;
    case 'cityClean':
      return state.finished && (!condition.perfect || state.cityPerfect) ? 1 : 0;
  }
}

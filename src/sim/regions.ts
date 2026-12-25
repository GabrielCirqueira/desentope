// As regiões nas regras (lote 10, tópico 182): em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce (tópicos 186 e 191).
import { getRegion, REGIONS, type RegionId } from '../config/regions';
import type { AreaState } from './areas';
import { regionData } from './region-data';
import { createRevival, type RevivalState } from './revival';
import { createSludge, type Sludge } from './sludge';
import type { GameState } from './state';
import type { Target } from './targets';

/** Quantas áreas da região já estão prontas. Só a região atual tem estado vivo. */
export function areasDone(state: GameState, id: RegionId): number {
  if (id !== state.region) return state.regionProgress[id] ?? 0;
  return state.areas.filter((area) => area.done).length;
}

/** A região abre quando a anterior tem áreas prontas o bastante e o dinheiro cobre a abertura. */
export function isRegionOpen(state: GameState, id: RegionId): boolean {
  const rule = getRegion(id).open;
  if (!rule) return true;
  return areasDone(state, rule.from) >= rule.areasDone && state.money >= rule.moneyDollars;
}

export const openRegions = (state: GameState): RegionId[] =>
  REGIONS.filter((region) => isRegionOpen(state, region.id)).map((region) => region.id);

/** O que pertence a uma região e fica guardado enquanto a pessoa está em outra (tópico 184). */
export interface RegionSlot {
  areas: AreaState[];
  targets: Target[];
  sludge: Sludge;
  revival: RevivalState;
}

const takeSlot = (state: GameState): RegionSlot => ({
  areas: state.areas,
  targets: state.targets,
  sludge: state.sludge,
  revival: state.revival,
});

/** Região que ninguém visitou: sem alvos nem lodo até os tópicos 186 e 191 a encherem. */
const createEmptySlot = (id: RegionId): RegionSlot => ({
  areas: [],
  targets: [],
  sludge: createSludge(regionData(id), []),
  revival: createRevival(regionData(id)),
});

/**
 * Guarda a região de agora e põe a outra no lugar. Devolve falso se a região não está aberta ou
 * é a mesma. O resto do jogo (dinheiro, mochila, ferramentas, níveis) não muda de lugar.
 */
export function enterRegion(state: GameState, id: RegionId): boolean {
  if (id === state.region || !isRegionOpen(state, id)) return false;
  state.regionProgress[state.region] = areasDone(state, state.region);
  state.regionSlots[state.region] = takeSlot(state);
  Object.assign(state, state.regionSlots[id] ?? createEmptySlot(id));
  delete state.regionSlots[id];
  state.region = id;
  state.aimTarget = -1;
  state.aimSeconds = 0;
  return true;
}

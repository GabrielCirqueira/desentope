// As regiões nas regras (lote 10, tópico 182): em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce (tópicos 186 e 191).
import { getRegion, REGIONS, type RegionId } from '../config/regions';
import type { GameState } from './state';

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

import { AREA_TOTALS, AREAS, TOTAL_PIECES } from '../config/areas';
import { AREA_CENTERS, AREA_HALF_METERS } from '../config/placement';
import { TARGET_RULES } from '../config/targets';
import type { GameState } from './state';
import type { Target } from './targets';

export interface AreaState {
  /** Peças que faltam, pelo peso de cada tipo. */
  piecesLeft: number;
  /** Alvos que faltam, para saber a hora de dar a área por limpa. */
  targetsLeft: number;
}

/** Os totais de cada área, calculados uma vez; depois só diminuem. */
export function createAreas(targets: readonly Target[]): AreaState[] {
  const areas: AreaState[] = AREAS.map(() => ({ piecesLeft: 0, targetsLeft: 0 }));
  for (const target of targets) {
    const area = areas[target.area];
    if (!area) continue;
    area.piecesLeft += target.piecesLeft * TARGET_RULES[target.kind].weight;
    area.targetsLeft += target.piecesLeft > 0 ? 1 : 0;
  }
  return areas;
}

export const isAreaCleared = (state: GameState, area: number): boolean =>
  state.areas[area]?.targetsLeft === 0;

/** A Força já dá conta do que há de mais duro na área? */
export const isAreaUnlocked = (strength: number, area: number): boolean =>
  strength >= (AREAS[area]?.minStrength ?? Number.POSITIVE_INFINITY);

export function getPiecesLeft(state: GameState): number {
  let total = 0;
  for (const area of state.areas) total += area.piecesLeft;
  return total;
}

export const getTotalPieces = (): number => TOTAL_PIECES;

/** Em que área da praça baixa está o ponto; -1 no centro, na calçada ou fora. */
export function areaAtPoint(x: number, z: number): number {
  return AREA_CENTERS.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= AREA_HALF_METERS && Math.abs(z - cz) <= AREA_HALF_METERS,
  );
}

/** De 0 a 100: quanto da área já foi limpo. */
export function getAreaPercent(state: GameState, area: number): number {
  const total = AREA_TOTALS[area] ?? 1;
  const left = state.areas[area]?.piecesLeft ?? total;
  return Math.floor((1 - left / total) * 100);
}

import { AREAS, TOTAL_PIECES } from '../config/areas';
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

import { TOTAL_PIECES } from '#configuracao/lixo/areas-da-praca';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

export interface AreaState {
  /** Peças que faltam, pelo peso de cada tipo. */
  piecesLeft: number;
  /** Alvos que faltam, para saber a hora de dar a área por limpa. */
  targetsLeft: number;
  /** Pronta: sem alvo, sem raro e sem lodo (sim/area-done). */
  done: boolean;
}

/** Os totais de cada área, calculados uma vez; depois só diminuem. */
export function createAreas(data: RegionData, targets: readonly Target[]): AreaState[] {
  const areas: AreaState[] = data.areaCenters.map(() => ({
    piecesLeft: 0,
    targetsLeft: 0,
    done: false,
  }));
  for (const target of targets) {
    const area = areas[target.area];
    if (!area) continue;
    area.piecesLeft += target.piecesLeft * TARGET_RULES[target.kind].weight;
    area.targetsLeft += target.piecesLeft > 0 ? 1 : 0;
  }
  return areas;
}

export const isAreaCleared = (state: GameState, area: number): boolean =>
  state.areas[area]?.done === true;

export function getPiecesLeft(state: GameState): number {
  let total = 0;
  for (const area of state.areas) total += area.piecesLeft;
  return total;
}

export const getTotalPieces = (): number => TOTAL_PIECES;

/** Em que área da praça baixa está o ponto; -1 no centro, na calçada ou fora. */
export function areaAtPoint(data: RegionData, x: number, z: number): number {
  const half = data.areaHalfMeters;
  return data.areaCenters.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= half && Math.abs(z - cz) <= half,
  );
}

/** De 0 a 100: quanto da área já foi limpo. */
export function getAreaPercent(state: GameState, area: number): number {
  const total = dataOf(state).areaTotals[area] ?? 1;
  const left = state.areas[area]?.piecesLeft ?? total;
  return Math.floor((1 - left / total) * 100);
}

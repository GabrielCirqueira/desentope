import { DIRT_POINTS } from '#configuracao/lodo/lodo';
import { getRegion } from '#configuracao/regioes/regioes';
import { getPiecesLeft, getTotalPieces } from '#regras/lixo/areas/areas';
import { getSludgeCleared } from '#regras/lodo/lodo';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export { getTotalPieces } from '#regras/lixo/areas/areas';

/** Quantos lixos ainda faltam na partida inteira, somando as áreas. */
export function getRemainingPieces(state: GameState): number {
  return state.finished ? 0 : getPiecesLeft(state);
}

/**
 * A "sujeira restante", o número grande da tela: lodo mais lixo. Arredonda o lodo para cima, para
 * só chegar a zero quando não sobrar nada.
 */
export function getDirtLeft(state: GameState): number {
  if (state.finished) return 0;
  const baseTotal = DIRT_POINTS.sludge + DIRT_POINTS.trash;
  const scale = getRegion(state.region).totalDirt / baseTotal;
  const sludge = Math.ceil(DIRT_POINTS.sludge * scale * (1 - getSludgeCleared(state.sludge)));
  // Cada região tem as peças dela: a conta é sobre o total da região em que a pessoa está.
  const total = dataOf(state).areaTotals.reduce((sum, value) => sum + value, 0) || getTotalPieces();
  const pieces = (getPiecesLeft(state) * DIRT_POINTS.trash * scale) / total;
  return sludge + Math.round(pieces);
}

/** De 0 a 100, com uma casa, sempre para baixo: o placar da praça. */
export function getCleanPercent(state: GameState): number {
  const total = getRegion(state.region).totalDirt;
  return Math.floor((1 - getDirtLeft(state) / total) * 1000) / 10;
}

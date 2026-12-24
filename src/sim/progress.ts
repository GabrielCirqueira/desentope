import { getPiecesLeft } from './areas';
import type { GameState } from './state';

export { getTotalPieces } from './areas';

/** Quantos lixos ainda faltam na partida inteira, somando as áreas. É o número grande da tela. */
export function getRemainingPieces(state: GameState): number {
  return state.finished ? 0 : getPiecesLeft(state);
}

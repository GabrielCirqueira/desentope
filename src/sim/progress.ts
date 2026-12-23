import { LAYERS } from '../config/layers';
import type { GameState } from './state';

/** Quantos lixos ainda faltam na partida inteira. É o número grande da tela. */
export function getRemainingPieces(state: GameState): number {
  if (state.finished) return 0;
  let total = state.piecesLeft;
  for (let i = state.layerIndex + 1; i < state.layerCount; i++) total += LAYERS[i]?.pieces ?? 0;
  return total;
}

export function getTotalPieces(layerCount: number): number {
  return LAYERS.slice(0, layerCount).reduce((total, layer) => total + layer.pieces, 0);
}

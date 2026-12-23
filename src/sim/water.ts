import { LAYERS } from '../config/layers';
import { WORLD } from '../config/world';
import type { GameState } from './state';

/** Altura da água, em metros. É um cálculo sobre o que já foi limpo, não um valor guardado. */
export function getWaterLevel(state: GameState): number {
  const pieces = LAYERS[state.layerIndex]?.pieces ?? 1;
  const layersCleared = state.layerIndex + 1 - state.piecesLeft / pieces;
  return WORLD.initialWaterMeters - WORLD.waterDropMetersPerLayer * layersCleared;
}

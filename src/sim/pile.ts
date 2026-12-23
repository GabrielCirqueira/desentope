import { LAYERS } from '../config/layers';
import { PILE } from '../config/pile';
import type { GameState } from './state';
import { getWaterLevel } from './water';

/** Quanto falta da camada atual, de 1 a 0. */
export function getLayerFraction(state: GameState): number {
  return state.piecesLeft / (LAYERS[state.layerIndex]?.pieces ?? 1);
}

export function getPileBaseHeight(state: GameState): number {
  return getWaterLevel(state) - PILE.baseBelowWaterMeters;
}

export function getPileHeightScale(state: GameState): number {
  return PILE.minHeightScale + (1 - PILE.minHeightScale) * getLayerFraction(state);
}

import { FINALE } from '../config/finale';
import { LAYERS } from '../config/layers';
import { WORLD } from '../config/world';
import type { GameState } from './state';

/** Altura da água depois de tantas camadas limpas. A última deixa um resto para o final. */
function levelAfter(layersCleared: number): number {
  const last = LAYERS.length - 1;
  const lastDrop = WORLD.waterDropMetersPerLayer - FINALE.waterReserveMeters;
  return (
    WORLD.initialWaterMeters -
    WORLD.waterDropMetersPerLayer * Math.min(layersCleared, last) -
    lastDrop * Math.max(0, layersCleared - last)
  );
}

/** Altura da água, em metros. É um cálculo sobre o que já foi limpo, não um valor guardado. */
export function getWaterLevel(state: GameState): number {
  const { stage, seconds } = state.finale;
  if (stage === 'draining') {
    return FINALE.waterReserveMeters * Math.max(0, 1 - seconds / FINALE.drainSeconds);
  }
  // Com todas as camadas, só a cena do fim tira o resto.
  if (stage === 'done' && state.layerCount === LAYERS.length) return 0;
  const pieces = LAYERS[state.layerIndex]?.pieces ?? 1;
  return levelAfter(state.layerIndex + 1 - state.piecesLeft / pieces);
}

import { FINALE } from '../config/finale';
import { LAYERS } from '../config/layers';
import { PLAZA_BASE } from '../config/layout';
import { WORLD } from '../config/world';
import { getPiecesLeft, getTotalPieces } from './areas';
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
  // A ordem das áreas é livre: a água acompanha o quanto da praça já foi limpo.
  const cleared = (1 - getPiecesLeft(state) / getTotalPieces()) * LAYERS.length;
  return levelAfter(cleared);
}

/** Aproxima a altura usada no jogo da altura calculada, sem passar da velocidade máxima. */
export function settleWater(state: GameState, dtSeconds: number): void {
  const maxMove = WORLD.waterMaxDropMetersPerSecond * dtSeconds;
  const delta = getWaterLevel(state) - state.waterMeters;
  state.waterMeters += Math.max(-maxMove, Math.min(maxMove, delta));
}

/**
 * A água da praça, em metros sobre o piso baixo. Baixa de 45 para 5 cm conforme as 8 áreas são
 * limpas, seguindo a altura suavizada das regras (que nunca desce mais de 3 cm por segundo na
 * praça); o que sobra de 5 cm só sai na cena do fim.
 */
export function getPlazaWaterMeters(state: GameState): number {
  const { initialWaterMeters: top } = WORLD;
  const reserve = FINALE.waterReserveMeters;
  const full = PLAZA_BASE.waterMeters;
  const level = state.waterMeters;
  if (level < reserve) return (WORLD.plazaFinalWaterMeters * level) / reserve;
  const cleared = (top - level) / (top - reserve);
  return full - (full - WORLD.plazaFinalWaterMeters) * cleared;
}

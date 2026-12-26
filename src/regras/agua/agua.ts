import { WORLD } from '#configuracao/agua/agua-na-tela';
import { FINALE } from '#configuracao/final/cena-final';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { MARKET_LAYOUT } from '#configuracao/regioes/regioes';
import { getPiecesLeft, getTotalPieces } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';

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
 * A água da praça, em metros sobre o piso baixo. Cada ralo aberto baixa um degrau (5 cm): de 45
 * para 5 cm com os 8. O desenho desce o degrau devagar; o que sobra de 5 cm só sai na cena do fim.
 */
export function getPlazaWaterMeters(state: GameState): number {
  if (state.region === 'park') return 0;
  let drains = 0;
  let open = 0;
  for (const target of state.targets) {
    if (target.kind !== 'drain') continue;
    drains++;
    if (target.piecesLeft === 0) open++;
  }
  if (state.region === 'market') {
    return drains === 0 ? 0 : (MARKET_LAYOUT.waterMeters * (drains - open)) / drains;
  }
  const full = PLAZA_BASE.waterMeters;
  const last = WORLD.plazaFinalWaterMeters;
  const reserve = FINALE.waterReserveMeters;
  const level = state.waterMeters;
  if (level < reserve) return (last * level) / reserve;
  return drains === 0 ? full : full - ((full - last) * open) / drains;
}

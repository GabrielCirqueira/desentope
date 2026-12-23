import { WORLD } from '../config/world';
import type { GameState } from './state';
import { getWaterLevel } from './water';

/** Aproxima a altura usada no jogo da altura calculada, sem passar da velocidade máxima. */
export function settleWater(state: GameState, dtSeconds: number): void {
  const maxMove = WORLD.waterMaxDropMetersPerSecond * dtSeconds;
  const delta = getWaterLevel(state) - state.waterMeters;
  state.waterMeters += Math.max(-maxMove, Math.min(maxMove, delta));
}

/** A plataforma boia na água, mas não entra no piso. */
export function getPlatformHeight(state: GameState): number {
  return Math.max(state.waterMeters, WORLD.platformMinHeightMeters);
}

/** Inclinação da rampa para o tabuado encostar na calçada. */
export function getRampAngle(platformMeters: number): number {
  const rise = WORLD.sidewalkHeightMeters - platformMeters - WORLD.platformDeckMeters;
  return Math.atan2(rise, WORLD.rampRunMeters);
}

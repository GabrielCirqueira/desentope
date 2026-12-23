import { WORLD } from '../../src/config/world';
import type { GameState } from '../../src/sim/state';

/** Põe a pessoa na plataforma, olhando para a pilha. */
export function standAtPile(state: GameState): GameState {
  const y = WORLD.initialWaterMeters + WORLD.platformDeckMeters;
  Object.assign(state.player, { x: 0, y, z: 5.6, yaw: 0, pitch: -0.5 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

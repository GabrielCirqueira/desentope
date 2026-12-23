import { INTERACTIONS } from '../../src/config/interactions';
import { WORLD } from '../../src/config/world';
import type { GameState } from '../../src/sim/state';
import { step } from '../../src/sim/step';

/** Põe a pessoa na plataforma, olhando para a pilha. */
export function standAtPile(state: GameState): GameState {
  const y = WORLD.initialWaterMeters + WORLD.platformDeckMeters;
  Object.assign(state.player, { x: 0, y, z: 5.6, yaw: 0, pitch: -0.5 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

/** Põe a pessoa diante da coleta. */
export function standAtDumpster(state: GameState): GameState {
  const { x, z } = INTERACTIONS.dumpster;
  Object.assign(state.player, { x, y: WORLD.sidewalkHeightMeters, z, yaw: 0, pitch: 0 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

/** Vai à coleta, vende e volta para a pilha, sem contar o tempo da viagem. */
export function sellAndReturn(state: GameState): void {
  step(standAtDumpster(state), [{ type: 'sell' }], 0);
  standAtPile(state);
}

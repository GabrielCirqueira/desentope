import { INTERACTIONS } from '../../src/config/interactions';
import { GROUND } from '../../src/sim/ground';
import type { GameState } from '../../src/sim/state';
import { step } from '../../src/sim/step';

/**
 * Põe a pessoa de frente para a pilha antiga, onde ficava a plataforma (a água mais 0,24 do tabuado).
 * TODO(tópico 47): a pilha e a mira dela saem junto com este atalho.
 */
export function standAtPile(state: GameState): GameState {
  // O tabuado da plataforma acompanhava a água: 24 cm acima dela.
  Object.assign(state.player, { x: 0, y: state.waterMeters + 0.24, z: 5.6, yaw: 0, pitch: -0.5 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

/** Põe a pessoa diante da coleta. */
export function standAtDumpster(state: GameState): GameState {
  const { x, z } = INTERACTIONS.dumpster;
  Object.assign(state.player, { x, y: GROUND.heightAt(x, z) ?? 0, z, yaw: 0, pitch: 0 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

/** Vai à coleta, vende e volta para a pilha, sem contar o tempo da viagem. */
export function sellAndReturn(state: GameState): void {
  step(standAtDumpster(state), [{ type: 'sell' }], 0);
  standAtPile(state);
}

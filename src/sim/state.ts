import { LAYERS } from '../config/layers';

export interface GameState {
  seed: number;
  layerIndex: number;
  piecesLeft: number;
  /** Dano já feito na peça da vez. */
  damage: number;
  pullCooldownSeconds: number;
  backpackCount: number;
  finished: boolean;
}

export function createInitialState(seed: number): GameState {
  return {
    seed,
    layerIndex: 0,
    piecesLeft: LAYERS[0].pieces,
    damage: 0,
    pullCooldownSeconds: 0,
    backpackCount: 0,
    finished: false,
  };
}

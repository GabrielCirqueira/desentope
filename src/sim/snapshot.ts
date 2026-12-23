import type { UpgradeLevels } from '../config/upgrades';
import { WORLD } from '../config/world';
import { createPlayerPose, type PlayerPose } from './player';
import { createInitialState, type GameState } from './state';
import { groundHeightAt } from './walkable';
import { getWaterLevel } from './water';

/** Só o necessário para retomar a partida. O que é calculado não entra. */
export interface Snapshot {
  seed: number;
  layerIndex: number;
  piecesLeft: number;
  damage: number;
  money: number;
  levels: UpgradeLevels;
  backpack: number[];
  player: PlayerPose;
  playSeconds: number;
  done: GameState['done'];
}

export function takeSnapshot(state: GameState): Snapshot {
  return {
    seed: state.seed,
    layerIndex: state.layerIndex,
    piecesLeft: state.piecesLeft,
    damage: state.damage,
    money: state.money,
    levels: { ...state.levels },
    backpack: [...state.backpack],
    player: { ...state.player },
    playSeconds: state.playSeconds,
    done: { ...state.done },
  };
}

export function restoreState(snapshot: Snapshot): GameState {
  const state = createInitialState(snapshot.seed);
  Object.assign(state, structuredClone(snapshot));
  state.finished = state.piecesLeft === 0 && state.layerIndex === state.layerCount - 1;
  state.waterMeters = getWaterLevel(state);
  const platform = Math.max(state.waterMeters, WORLD.platformMinHeightMeters);
  // Uma posição onde não dá para ficar volta ao ponto de partida.
  if (groundHeightAt(state.player.x, state.player.z, platform) === null) {
    state.player = createPlayerPose();
  }
  state.previousPlayer = { ...state.player };
  return state;
}

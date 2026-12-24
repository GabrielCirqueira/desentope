import { LAYERS } from '../config/layers';
import type { RareId } from '../config/rares';
import type { UpgradeLevels } from '../config/upgrades';
import { type FinaleStage, startFinale } from './finale';
import { canStandAt, createPlayerPose, type PlayerPose } from './player';
import { getLayerRares } from './rares';
import type { RunStats } from './run-summary';
import { createInitialState, type GameState } from './state';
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
  raresFound: RareId[];
  /** Só a etapa: fechar no meio volta ao começo dela. */
  finaleStage: FinaleStage;
  stats: RunStats;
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
    raresFound: [...state.raresFound],
    finaleStage: state.finale.stage,
    stats: structuredClone(state.stats),
    player: { ...state.player },
    playSeconds: state.playSeconds,
    done: { ...state.done },
  };
}

/** Tudo limpo e sem etapa: partida de antes de haver final, que ganha a cena. */
function resumeFinale(state: GameState, cleared: boolean): void {
  if (cleared && state.finale.stage === 'none') startFinale(state);
  state.finished = state.finale.stage === 'done';
}

export function restoreState(snapshot: Snapshot): GameState {
  const state = createInitialState(snapshot.seed);
  const { finaleStage, ...saved } = structuredClone(snapshot);
  Object.assign(state, saved);
  state.finale = { stage: finaleStage, seconds: 0 };
  // Camada passada só passa com os raros dela coletados (vale para partidas antigas).
  const passed = LAYERS.slice(0, state.layerIndex).flatMap((_, index) => getLayerRares(index));
  state.raresFound = [...new Set([...passed, ...state.raresFound])];
  // TODO(tópico 58): os alvos entram no arquivo e os raros esperando voltam a valer.
  const waiting = false;
  // Partida terminada numa versão com menos camadas: segue para a próxima.
  const next = LAYERS[state.layerIndex + 1];
  if (state.piecesLeft === 0 && !waiting && next && state.layerIndex + 1 < state.layerCount) {
    state.layerIndex += 1;
    state.piecesLeft = next.pieces;
  }
  resumeFinale(state, state.piecesLeft === 0 && !waiting);
  state.waterMeters = getWaterLevel(state);
  // Uma posição onde não dá para ficar volta ao ponto de partida.
  if (!canStandAt(state.player.x, state.player.z)) state.player = createPlayerPose();
  state.previousPlayer = { ...state.player };
  return state;
}

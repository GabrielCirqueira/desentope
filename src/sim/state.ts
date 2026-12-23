import { ACTIVE_LAYERS } from '../config/build';
import { LAYERS } from '../config/layers';
import type { UpgradeLevels } from '../config/upgrades';
import { WORLD } from '../config/world';
import { createPlayerPose, type PlayerPose } from './player';

export interface GameState {
  seed: number;
  /** Quantas camadas esta partida tem. */
  layerCount: number;
  layerIndex: number;
  piecesLeft: number;
  /** Dano já feito na peça da vez. */
  damage: number;
  pullCooldownSeconds: number;
  money: number;
  levels: UpgradeLevels;
  /** Peças na mochila, por camada. */
  backpack: number[];
  finished: boolean;
  /** Altura da água vista no jogo, que persegue a calculada. */
  waterMeters: number;
  player: PlayerPose;
  /** Posição no passo anterior, para o desenho suavizar. */
  previousPlayer: PlayerPose;
}

export function createInitialState(seed: number, layerCount: number = ACTIVE_LAYERS): GameState {
  return {
    seed,
    layerCount,
    layerIndex: 0,
    piecesLeft: LAYERS[0].pieces,
    damage: 0,
    pullCooldownSeconds: 0,
    money: 0,
    levels: { strength: 0, speed: 0, backpack: 0, price: 0, boots: 0 },
    backpack: LAYERS.map(() => 0),
    finished: false,
    waterMeters: WORLD.initialWaterMeters,
    player: createPlayerPose(),
    previousPlayer: createPlayerPose(),
  };
}

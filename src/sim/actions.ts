import type { UpgradeId } from '../config/upgrades';

/** `pull` presente num passo significa botão segurado. */
export type Action =
  | { type: 'pull' }
  /** `x` para a direita, `y` para a frente, de -1 a 1. */
  | { type: 'move'; x: number; y: number }
  /** Pontos que o mouse andou. */
  | { type: 'look'; x: number; y: number }
  | { type: 'sell' }
  /** A tela de coleção foi aberta. */
  | { type: 'openCollection' }
  | { type: 'skipFinale' }
  | { type: 'buyUpgrade'; upgrade: UpgradeId };

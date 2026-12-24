import type { UpgradeId } from '../config/upgrades';

/** `use` presente num passo significa botão segurado. */
export type Action =
  | { type: 'use' }
  /** Segurado: empurra os soltos do leque à frente. */
  | { type: 'sweep' }
  /** `x` para a direita, `y` para a frente, de -1 a 1. `run`: o Shift está segurado. */
  | { type: 'move'; x: number; y: number; run?: boolean; crouch?: boolean }
  /** Um pulo, no passo em que se aperta. */
  | { type: 'jump' }
  /** Pontos que o mouse andou. */
  | { type: 'look'; x: number; y: number }
  | { type: 'sell' }
  /** A tela de coleção foi aberta. */
  | { type: 'openCollection' }
  | { type: 'skipFinale' }
  | { type: 'buyUpgrade'; upgrade: UpgradeId };

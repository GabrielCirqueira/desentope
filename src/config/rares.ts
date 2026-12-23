import type { LayerId } from './layers';
import type { ModelName } from './models';

export interface Rare {
  /** O mesmo nome do modelo: é o que fica no arquivo salvo. */
  id: ModelName;
  layer: LayerId;
}

const inLayer = <const Id extends ModelName>(layer: LayerId, ids: readonly Id[]) =>
  ids.map((id) => ({ id, layer }));

// A ordem é a dos nichos da prateleira. Ver a tabela em docs/jogo.md.
export const RARES = [
  ...inLayer('leaves', ['clover', 'nest', 'kite']),
  ...inLayer('bags', ['wallet', 'umbrella', 'flip-flop']),
  ...inLayer('bottles', ['message-bottle', 'glasses', 'old-phone']),
  ...inLayer('mud', ['watch', 'old-coin', 'rubber-duck']),
  ...inLayer('wood', ['guitar', 'paddle', 'beach-chair']),
  ...inLayer('tires', ['helmet', 'skateboard', 'soccer-ball']),
  ...inLayer('metal', ['trophy', 'golden-bicycle', 'safe']),
  ...inLayer('concrete', ['garden-gnome', 'statue', 'fossil']),
];

export type RareId = (typeof RARES)[number]['id'];

export const RARE = {
  perLayer: 3,
  /** Parte do que a camada inteira rende. */
  valueShare: 0.01,
} as const;

export const RARE_VIEW = {
  /** Maior lado do raro na pilha: um pouco exagerado, para ser visto. */
  sizeMeters: 0.75,
  aboveWaterMeters: 1.05,
  spacingMeters: 0.95,
  /** Distância do centro onde ele pode surgir. */
  maxRadiusMeters: 3,
  growSeconds: 0.35,
  flySeconds: 0.6,
  spinRadiansPerSecond: 1.6,
  bobMeters: 0.07,
  glowMeters: 1.25,
  /** Quanto de luz o disco soma: acima disto o desenho do raro some no clarão. */
  glowStrength: 0.4,
  glowColor: 0xffd45c,
  spark: {
    color: 0xffd45c,
    shape: [0.7, 0.7, 0.7],
    gravityScale: 0.5,
    tumbleRadiansPerSecond: 8,
  },
  sparks: 24,
} as const;

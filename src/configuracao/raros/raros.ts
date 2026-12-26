import type { ModelName } from '#configuracao/cena/modelos';
import type { LayerId } from '#configuracao/lixo/resistencia';

export interface Rare {
  /** O mesmo nome do modelo: é o que fica no arquivo salvo. */
  id: ModelName;
  layer: LayerId;
}

const inLayer = <const Id extends ModelName>(layer: LayerId, ids: readonly Id[]) =>
  ids.map((id) => ({ id, layer }));

// A ordem é a dos nichos da prateleira. Ver a tabela em docs/referencia/jogo.md.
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
  /** Quanto o raro flutua acima do chão do esconderijo. */
  aboveGroundMeters: 1.05,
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

/** A pista de um raro escondido (tópico 110): som e um brilho rápido, a poucos metros. */
export const RARE_HINT = {
  meters: 4,
  everySeconds: 3.5,
  flashSeconds: 0.6,
  /** Longe, na borda, o som sai a esta parte do volume. */
  farVolume: 0.4,
  panStrength: 0.8,
  pitch: 1.35,
  flashMeters: 0.45,
} as const;

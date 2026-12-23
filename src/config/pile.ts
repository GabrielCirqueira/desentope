import type { LayerId } from './layers';

export const PILE = {
  /** Cilindro usado pela mira. */
  radiusMeters: 4,
  aimBottomBelowWaterMeters: 0.5,
  aimTopAboveWaterMeters: 1.2,
  reachMeters: 6,
  /** O bloco boia um pouco afundado e achata conforme a camada é limpa. */
  baseBelowWaterMeters: 0.2,
  minHeightScale: 0.5,
  /** Fração restante em que o próximo bloco passa a ser desenhado, escondido por baixo. */
  nextBlockFraction: 0.15,
  riseSeconds: 0.8,
  /** Superfície do disco dos blocos (ver art/layers.py): altura no centro e queda na borda. */
  surfaceMeters: 0.5,
  surfaceEdgeDropMeters: 0.16,
} as const;

export const LOOSE = {
  radiusMeters: 3.7,
  liftMeters: 0.2,
  tiltRadians: 0.5,
  growSeconds: 0.25,
  trembleMeters: 0.05,
  /** Quanto a peça rachada se abre e afunda a cada estágio. */
  crackTiltRadians: 0.18,
  crackSinkMeters: 0.04,
  trembleRadiansPerSecond: 55,
} as const;

/** Quantas peças soltas aparecem e em que tamanho. As sacolas pesam mais em triângulos. */
export const LOOSE_BY_LAYER: Partial<Record<LayerId, { count: number; scale: number }>> = {
  leaves: { count: 150, scale: 1.8 },
  bags: { count: 110, scale: 1.1 },
  bottles: { count: 120, scale: 1.3 },
  mud: { count: 100, scale: 1 },
  wood: { count: 90, scale: 1 },
  tires: { count: 80, scale: 1 },
  metal: { count: 100, scale: 1 },
  concrete: { count: 100, scale: 1.2 },
};
export const LOOSE_DEFAULT = { count: 120, scale: 1 } as const;

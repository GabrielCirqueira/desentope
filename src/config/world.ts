export const WORLD = {
  plazaSizeMeters: 36,
  sidewalkHeightMeters: 4.5,
  initialWaterMeters: 4,
  waterDropMetersPerLayer: 0.5,
  dumpsterDistanceMeters: 18,
  clogDiameterMeters: 8,
  clogHeightMeters: 4,
  /** Comprimento horizontal da rampa, da plataforma até a calçada. */
  rampRunMeters: 11.1,
  /** Altura do tabuado sobre a base da plataforma. */
  platformDeckMeters: 0.24,
  platformMinHeightMeters: 0.36,
  /** O desenho persegue a altura das regras sem passar desta velocidade. */
  waterMaxDropMetersPerSecond: 0.25,
  platformSwayMeters: 0.015,
  platformSwayRadiansPerSecond: 1.3,
  waterColor: 0x3c5a50,
  waterOpacity: 0.92,
} as const;

export interface Terrace {
  centerX: number;
  centerZ: number;
  widthMeters: number;
  depthMeters: number;
  heightMeters: number;
  /** Para que lado a escada desce. */
  stairs: { x: number; z: number };
  steps: number;
}

const terrace = (
  [centerX, centerZ, widthMeters, depthMeters, heightMeters]: readonly number[],
  stairs: Terrace['stairs'],
  steps: number,
): Terrace => ({
  centerX: centerX ?? 0,
  centerZ: centerZ ?? 0,
  widthMeters: widthMeters ?? 0,
  depthMeters: depthMeters ?? 0,
  heightMeters: heightMeters ?? 0,
  stairs,
  steps,
});

// A praça sem água. Mesmas medidas de art/plaza.py: [x, z, largura, fundo, altura].
export const DRY_PLAZA = {
  terraces: [
    terrace([-11.7, -12.9, 7, 6.4, 1.2], { x: 0, z: 1 }, 5),
    terrace([11.7, -12.9, 7, 7.2, 1.2], { x: 0, z: 1 }, 5),
    terrace([-14.9, 0, 4.4, 5, 0.8], { x: 1, z: 0 }, 3),
    terrace([14.9, 0, 4.4, 5, 0.8], { x: -1, z: 0 }, 3),
    terrace([12.2, 12.2, 5.5, 5.5, 0.4], { x: -1, z: 0 }, 1),
  ],
  stepDepthMeters: 0.32,
  stairHalfWidthMeters: 1.2,
  drainRadiusMeters: 2.98,
  drainHeightMeters: 0.29,
  /** Maior degrau que se sobe ou desce andando. */
  maxStepMeters: 0.75,
} as const;

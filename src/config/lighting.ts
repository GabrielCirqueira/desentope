// Luz fixa do lote 1: fim de tarde com céu encoberto. O clima que muda é o tópico 33.
export const LIGHTING = {
  skyColor: 0xaebfcc,
  groundColor: 0x6b6458,
  ambientIntensity: 1.7,
  sunColor: 0xfff0d8,
  sunIntensity: 2.2,
  sunPosition: { x: -22, y: 34, z: 20 },
  shadowMapSize: 2048,
  shadowHalfMeters: 32,
  /** Quanto a água precisa descer para a sombra ser refeita. */
  shadowRefreshMeters: 0.05,
  fogNearMeters: 60,
  fogFarMeters: 170,
  streetColor: 0x494c52,
} as const;

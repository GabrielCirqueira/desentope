// Os 4 momentos do clima (docs/referencia/tecnico.md, "Luz e clima"). `at` é o progresso pelo
// total de peças: as camadas 1 e 2 acabam em 0,05 e a 5 em 0,38.
export interface Moment {
  at: number;
  /** Cor do céu no alto, no meio e rente ao horizonte (que é também a cor da névoa). */
  skyTopColor: number;
  skyColor: number;
  horizonColor: number;
  groundColor: number;
  ambientIntensity: number;
  sunColor: number;
  sunIntensity: number;
  /** Giro do sol em volta da praça e altura dele no céu. */
  sunAzimuthDegrees: number;
  sunElevationDegrees: number;
  fogNearMeters: number;
  fogFarMeters: number;
  waterColor: number;
  /** Quanto do céu as nuvens cobrem, de 0 a 1. */
  cloudCover: number;
}

export const MOMENTS: readonly Moment[] = [
  // Manhã azul, com nuvens: a praça começa viva, nunca cinza.
  {
    at: 0.03,
    skyTopColor: 0x2f7fd6,
    skyColor: 0x86c3ee,
    horizonColor: 0xdbe9f0,
    groundColor: 0x7a705e,
    ambientIntensity: 1.3,
    sunColor: 0xffe6bd,
    sunIntensity: 2.8,
    sunAzimuthDegrees: -52,
    sunElevationDegrees: 36,
    fogNearMeters: 38,
    fogFarMeters: 190,
    waterColor: 0x3f6f6a,
    cloudCover: 0.56,
  },
  // Nuvens abrindo.
  {
    at: 0.22,
    skyTopColor: 0x3a86d6,
    skyColor: 0x92c8ee,
    horizonColor: 0xe3ecee,
    groundColor: 0x7d6a50,
    ambientIntensity: 1.3,
    sunColor: 0xffeccc,
    sunIntensity: 2.9,
    sunAzimuthDegrees: -44,
    sunElevationDegrees: 38,
    fogNearMeters: 38,
    fogFarMeters: 190,
    waterColor: 0x3c7570,
    cloudCover: 0.46,
  },
  // Azul de fim de tarde: quente e vivo.
  {
    at: 0.65,
    skyTopColor: 0x2f7fd6,
    skyColor: 0x8ec5f0,
    horizonColor: 0xf4e3c8,
    groundColor: 0x7d6a50,
    ambientIntensity: 1.3,
    sunColor: 0xffe2b0,
    sunIntensity: 3,
    sunAzimuthDegrees: -30,
    sunElevationDegrees: 32,
    fogNearMeters: 45,
    fogFarMeters: 200,
    waterColor: 0x35706a,
    cloudCover: 0.4,
  },
  // Pôr do sol dourado, no final.
  {
    at: 1,
    skyTopColor: 0x4a6fb0,
    skyColor: 0xf0b585,
    horizonColor: 0xf6b477,
    groundColor: 0x8a6440,
    ambientIntensity: 1.2,
    sunColor: 0xffc468,
    sunIntensity: 3.1,
    sunAzimuthDegrees: -14,
    sunElevationDegrees: 20,
    fogNearMeters: 45,
    fogFarMeters: 200,
    waterColor: 0x4a7a78,
    cloudCover: 0.5,
  },
];

export const WEATHER = {
  updateSeconds: 0.25,
  /** A sombra só é refeita quando o sol anda mais que isto. */
  shadowAngleDegrees: 0.5,
  sunDistanceMeters: 45,
} as const;

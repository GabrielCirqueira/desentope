// Os 4 momentos do clima (docs/tecnico.md, "Luz e clima"). `at` é o progresso pelo
// total de peças: as camadas 1 e 2 acabam em 0,05 e a 5 em 0,38.
export interface Moment {
  at: number;
  skyColor: number;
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
}

export const MOMENTS: readonly Moment[] = [
  // Nublado: frio e apagado.
  {
    at: 0.03,
    skyColor: 0xaab6c0,
    groundColor: 0x5f5b54,
    ambientIntensity: 1.65,
    sunColor: 0xdfe6f0,
    sunIntensity: 1.7,
    sunAzimuthDegrees: -48,
    sunElevationDegrees: 52,
    fogNearMeters: 45,
    fogFarMeters: 140,
    waterColor: 0x3a524c,
  },
  // Nuvens abrindo: neutro.
  {
    at: 0.22,
    skyColor: 0xb6cbde,
    groundColor: 0x6b6458,
    ambientIntensity: 1.7,
    sunColor: 0xfff4e4,
    sunIntensity: 2.2,
    sunAzimuthDegrees: -40,
    sunElevationDegrees: 48,
    fogNearMeters: 60,
    fogFarMeters: 170,
    waterColor: 0x3c5a50,
  },
  // Azul, de fim de tarde: quente e vivo.
  {
    at: 0.65,
    skyColor: 0x8ec5f0,
    groundColor: 0x7d6a50,
    ambientIntensity: 1.65,
    sunColor: 0xffe2b0,
    sunIntensity: 2.7,
    sunAzimuthDegrees: -28,
    sunElevationDegrees: 40,
    fogNearMeters: 75,
    fogFarMeters: 200,
    waterColor: 0x35706a,
  },
  // Pôr do sol dourado, no final.
  {
    at: 1,
    skyColor: 0xf6b477,
    groundColor: 0x8a6440,
    ambientIntensity: 1.6,
    sunColor: 0xffc468,
    sunIntensity: 3.1,
    sunAzimuthDegrees: -14,
    sunElevationDegrees: 27,
    fogNearMeters: 75,
    fogFarMeters: 200,
    waterColor: 0x4a7a78,
  },
];

export const WEATHER = {
  updateSeconds: 0.25,
  /** A sombra só é refeita quando o sol anda mais que isto. */
  shadowAngleDegrees: 0.5,
  sunDistanceMeters: 45,
} as const;

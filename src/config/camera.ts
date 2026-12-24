export const CAMERA = {
  fovDegrees: 75,
  nearMeters: 0.05,
  farMeters: 300,
  eyeHeightMeters: 1.6,
} as const;

/** Giro lento em volta da praça, no menu. */
export const MENU_ORBIT = {
  /** O centro da parte baixa da praça (o bueiro grande). */
  centerZ: -4,
  radiusMeters: 46,
  heightMeters: 24,
  targetHeightMeters: 0,
  radiansPerSecond: 0.05,
} as const;

/** Câmeras fixas de conferência, só em desenvolvimento: `?camera=mid`. */
export const DEBUG_VIEWS = {
  start: { fovDegrees: 75, position: [0, 2.2, 21], target: [0, 0.6, -4] },
  mid: { fovDegrees: 45, position: [-22, 42, 62], target: [0, 0, 2] },
  end: { fovDegrees: 50, position: [64, 34, 26], target: [0, 0, -4] },
  top: { fovDegrees: 40, position: [0, 92, 6], target: [0, 0, -2] },
} as const;

/** O voo do começo da partida: do alto e depois a descida até os olhos. */
export const INTRO = {
  highSeconds: 4,
  totalSeconds: 6,
  from: [14, 52, 46],
  to: [-4, 46, 40],
  target: [0, 0, -4],
} as const;

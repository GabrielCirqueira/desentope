export const CAMERA = {
  fovDegrees: 75,
  nearMeters: 0.05,
  farMeters: 300,
  eyeHeightMeters: 1.6,
} as const;

/** Giro lento em volta da praça, no menu. */
export const MENU_ORBIT = {
  radiusMeters: 24,
  heightMeters: 14,
  targetHeightMeters: 2,
  radiansPerSecond: 0.05,
} as const;

/** Câmeras fixas de conferência, só em desenvolvimento: `?camera=mid`. */
export const DEBUG_VIEWS = {
  start: { fovDegrees: 75, position: [0, 6.1, 20.6], target: [0, 3.6, 0] },
  mid: { fovDegrees: 55, position: [-12, 16, 23], target: [0.6, 2.4, 1.5] },
  end: { fovDegrees: 55, position: [20, 14, -24], target: [0, 1, 0] },
} as const;

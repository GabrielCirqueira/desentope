export const PLAYER = {
  /** Folga entre o centro da pessoa e uma borda ou obstáculo. */
  radiusMeters: 0.3,
  maxPitchRadians: (85 * Math.PI) / 180,
  radiansPerMousePoint: 0.0022,
} as const;

/** Mesmo ponto do encaixe `player-start` da calçada; um teste confere. */
export const PLAYER_START = { x: 0, y: 4.5, z: 20.6, yaw: 0 } as const;

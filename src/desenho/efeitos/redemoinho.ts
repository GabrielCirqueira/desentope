import { FINALE, FINALE_VIEW } from '#configuracao/final/cena-final';
import type { Finale } from '#regras/final/final';

const { radiusMeters, depthMeters, fadeSeconds } = FINALE_VIEW.whirlpool;
const center = `vec2(${FINALE_VIEW.center.x.toFixed(1)}, ${FINALE_VIEW.center.z.toFixed(1)})`;

// Pedaços do material da água: o redemoinho é uma deformação e um desenho em espiral.
export const WHIRL_VERTEX = /* glsl */ `
uniform float uSwirl;
float whirlDip(vec2 world) {
  vec2 p = world - ${center};
  float near = max(0.0, 1.0 - length(p) / ${radiusMeters.toFixed(1)});
  return uSwirl * ${depthMeters.toFixed(2)} * near * near;
}`;

export const WHIRL_FRAGMENT = /* glsl */ `
uniform float uSwirl;
float whirlStripes(vec2 world, float time) {
  vec2 p = world - ${center};
  float d = length(p);
  float near = max(0.0, 1.0 - d / ${radiusMeters.toFixed(1)});
  float arm = sin(atan(p.y, p.x) * 3.0 + d * 2.4 - time * 7.0);
  return uSwirl * near * smoothstep(0.3, 1.0, arm) * 0.35;
}`;

/** Força do redemoinho, de 0 a 1: começa e termina aos poucos. */
export function getSwirl({ stage, seconds }: Finale): number {
  if (stage !== 'draining') return 0;
  const edge = Math.min(seconds, FINALE.drainSeconds - seconds) / fadeSeconds;
  return Math.max(0, Math.min(1, edge));
}

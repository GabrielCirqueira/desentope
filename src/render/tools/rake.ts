import type { Curve } from './tool-behavior';

/** Estende e puxa para trás, juntando. */
export const rakeCurve: Curve = (progress, out) => {
  out.reach = Math.cos(Math.PI * progress);
  out.dip = Math.sin(Math.PI * progress);
};

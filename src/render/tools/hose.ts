import type { Curve } from './tool-behavior';

/** A mangueira dá um tranco curto para trás a cada leva. */
export const hoseCurve: Curve = (progress, out) => {
  const kick = Math.sin(Math.PI * progress);
  out.reach = -kick;
  out.tilt = kick;
};

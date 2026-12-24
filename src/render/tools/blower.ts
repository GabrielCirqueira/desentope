import type { Curve } from './tool-behavior';

/** O soprador só dá um tranco curto para trás. */
export const blowerCurve: Curve = (progress, out) => {
  out.reach = -Math.sin(Math.PI * progress);
};

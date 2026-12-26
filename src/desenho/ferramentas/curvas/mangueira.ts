import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** A mangueira dá um tranco curto para trás a cada leva. */
export const hoseCurve: Curve = (progress, out) => {
  const kick = Math.sin(Math.PI * progress);
  out.reach = -kick;
  out.tilt = kick;
};

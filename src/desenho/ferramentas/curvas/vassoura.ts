import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** Esfregar: vai para a frente e volta, com o cabo balançando junto. */
export const broomCurve: Curve = (progress, out) => {
  const sweep = Math.sin(2 * Math.PI * progress);
  out.reach = sweep;
  out.tilt = sweep * 0.5;
};

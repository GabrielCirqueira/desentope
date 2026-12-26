import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** Enfia por baixo e levanta: desce na ida e sobe na volta. */
export const shovelCurve: Curve = (progress, out) => {
  out.reach = Math.sin(Math.PI * progress);
  out.dip = Math.sin(Math.PI * 2 * progress);
  out.tilt = -Math.sin(Math.PI * 2 * progress);
};

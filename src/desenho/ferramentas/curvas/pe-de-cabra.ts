import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** Enfia a ponta e faz força para o lado, vai e volta: o pé de cabra na porta. */
export const pryCurve: Curve = (progress, out) => {
  const t = Math.sin(Math.PI * progress);
  out.reach = 0.6 * t;
  out.tilt = 0.9 * Math.sin(Math.PI * 2 * progress);
  out.dip = 0.1 * t;
};

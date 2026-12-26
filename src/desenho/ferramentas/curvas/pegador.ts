import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** Estica e fecha a garra. */
export const grabberCurve: Curve = (progress, out) => {
  const push = Math.sin(Math.PI * progress);
  out.reach = push;
  out.dip = push * 0.5;
};

import type { Curve } from '#desenho/ferramentas/comum/comportamento';

/** O bocal avança e sacode quando engole. */
export const suctionCurve: Curve = (progress, out) => {
  const swallow = Math.sin(Math.PI * progress);
  out.reach = swallow;
  out.tilt = Math.sin(Math.PI * 4 * progress) * swallow;
};

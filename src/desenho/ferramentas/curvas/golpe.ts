import type { Curve } from '#desenho/ferramentas/comum/comportamento';

const WIND_END = 0.4;
const HIT_END = 0.55;

/** Levanta devagar, bate com tudo e volta: o machado e a marreta. */
export const swingCurve: Curve = (progress, out) => {
  if (progress < WIND_END) {
    const t = progress / WIND_END;
    out.reach = -0.5 * t;
    out.tilt = -t;
    out.dip = -0.6 * t;
    return;
  }
  if (progress < HIT_END) {
    const t = (progress - WIND_END) / (HIT_END - WIND_END);
    out.reach = -0.5 + 1.5 * t;
    out.tilt = -1 + 2.2 * t;
    out.dip = -0.6 + 1.8 * t;
    return;
  }
  const t = (progress - HIT_END) / (1 - HIT_END);
  out.reach = 1 - t;
  out.tilt = 1.2 * (1 - t);
  out.dip = 1.2 * (1 - t);
};

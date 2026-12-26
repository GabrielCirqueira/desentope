import type { Curve } from '#desenho/ferramentas/comum/comportamento';

const STAB_END = 0.25;
const DRAG_END = 0.7;
/** Quanto o gancho vem para trás da posição de parada. */
const DRAG_BACK = -0.8;

/** Crava na frente, arrasta para trás e volta devagar ao lugar. */
export const hookCurve: Curve = (progress, out) => {
  if (progress < STAB_END) {
    const t = progress / STAB_END;
    out.reach = Math.sin((Math.PI / 2) * t);
    out.tilt = t;
    out.dip = t;
    return;
  }
  if (progress < DRAG_END) {
    const t = (progress - STAB_END) / (DRAG_END - STAB_END);
    out.reach = 1 + (DRAG_BACK - 1) * t * t;
    out.tilt = 1 - 2 * t;
    out.dip = 1 - t;
    return;
  }
  const t = (progress - DRAG_END) / (1 - DRAG_END);
  out.reach = DRAG_BACK * (1 - t);
  out.tilt = -(1 - t);
};

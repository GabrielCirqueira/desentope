import type { Curve } from './tool-behavior';

/** Avança, agarra e volta. */
export const handCurve: Curve = (progress, out) => {
  const push = Math.sin(Math.PI * progress);
  out.reach = push;
  out.dip = push;
};

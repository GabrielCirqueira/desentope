// O que o objeto grande faz no lugar antes de voar: a betoneira gira, o barco arrasta, a piscina
// murcha (F28 e F29).
import { BIG_SHOW } from '#configuracao/objetos-grandes/espetaculo';
import type { Flight } from '#desenho/objetos-grandes/objeto-grande';

/** `share` vai de 0 a 1 durante a espera. */
const ACT: Record<string, ((flight: Flight, share: number) => void) | undefined> = {
  // O tambor não é peça separada: o objeto inteiro gira um pouco e volta.
  'concrete-mixer': ({ object, rotationY }, share) => {
    object.rotation.y = rotationY + Math.sin(share * Math.PI) * BIG_SHOW.mixerRadians;
  },
  rowboat: ({ object, from, takeOff, rotationY }, share) => {
    const { slideMeters, rockRadians, rockTimes } = BIG_SHOW.boat;
    // De lado é o eixo z do modelo: o comprimento do barco é o x.
    takeOff.set(
      from.x + Math.sin(rotationY) * slideMeters * share,
      from.y,
      from.z + Math.cos(rotationY) * slideMeters * share,
    );
    object.position.copy(takeOff);
    object.rotation.z = Math.sin(share * Math.PI * 2 * rockTimes) * rockRadians * (1 - share);
  },
  'kiddie-pool': ({ object }, share) => {
    const { flatShare, spreadShare } = BIG_SHOW.pool;
    const wide = 1 + spreadShare * share;
    object.scale.set(wide, 1 - (1 - flatShare) * share, wide);
  },
};

/** Verdadeiro enquanto o objeto ainda não saiu do lugar. */
export function waiting(flight: Flight): boolean {
  if (flight.seconds >= 0) return false;
  const share = 1 + flight.seconds / (BIG_SHOW.holdSeconds[flight.model] ?? 1);
  ACT[flight.model]?.(flight, share);
  return true;
}

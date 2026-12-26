// Os objetos grandes que ainda barram a passagem.

import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const bloqueios = new WeakMap<readonly Alvo[], (x: number, z: number) => boolean>();

/**
 * Enquanto preso, o objeto grande é obstáculo (pessoa e soltos varridos não passam por ele).
 * Solto, ele some da lista sem empurrar ninguém.
 */
export function blocosEm(estado: EstadoDoJogo): (x: number, z: number) => boolean {
  let blocos = bloqueios.get(estado.alvos);
  if (!blocos) {
    const { alvos } = estado;
    blocos = (x, z) => {
      for (const alvo of alvos) {
        if (alvo.tipo !== 'big' || alvo.pecasRestantes === 0) continue;
        if (Math.hypot(x - alvo.x, z - alvo.z) < RAIO_DO_ALVO_EM_METROS.big) return true;
      }
      return false;
    };
    bloqueios.set(alvos, blocos);
  }
  return blocos;
}

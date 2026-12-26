// Se o chão em volta de um ponto já está limpo.

import type { Alvo } from '#regras/lixo/alvos/alvo';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Sem lodo nem monte no raio em volta do ponto. */
export function ehLimpoEmVolta(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  raio: number,
  quantidades: (alvo: Alvo) => boolean = () => true,
): boolean {
  for (const alvo of estado.alvos) {
    if (alvo.pecasRestantes <= 0 || alvo.tipo === 'loose' || !quantidades(alvo)) continue;
    if (Math.hypot(alvo.x - x, alvo.z - z) <= raio + 0.6) return false;
  }
  const passo = raio / 2;
  for (let dx = -raio; dx <= raio; dx += passo) {
    for (let dz = -raio; dz <= raio; dz += passo) {
      if (Math.hypot(dx, dz) > raio) continue;
      if (temLodoEm(estado.lodo, x + dx, z + dz)) return false;
    }
  }
  return true;
}

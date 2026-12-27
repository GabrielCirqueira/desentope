// O que é um resto e onde está a lama mais perto da pessoa.
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { LODO } from '#configuracao/lodo/lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O que a seta aponta: um alvo da lista, um raro à espera ou a lama. */
export type TipoDoResto = TipoDoAlvo | 'raro' | 'lama';

export interface PontoDoResto {
  tipo: TipoDoResto;
  x: number;
  y: number;
  z: number;
}

/** A casa suja mais perto da pessoa. */
export function acharLama(estado: EstadoDoJogo, area: number): PontoDoResto | null {
  const { lodo, jogador } = estado;
  let melhor = -1;
  let menor = Number.POSITIVE_INFINITY;
  for (let k = 0; k < lodo.casas.length; k++) {
    if (lodo.casas[k] === 0 || lodo.zonas[k] !== area) continue;
    const dx = xDaCelula(k % LODO.tamanhoDaGrade) - jogador.x;
    const dz = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade)) - jogador.z;
    const metros = dx * dx + dz * dz;
    if (metros >= menor) continue;
    menor = metros;
    melhor = k;
  }
  if (melhor < 0) return null;
  const x = xDaCelula(melhor % LODO.tamanhoDaGrade);
  const z = zDaCelula(Math.floor(melhor / LODO.tamanhoDaGrade));
  return { tipo: 'lama', x, y: dadosDe(estado).terreno.alturaEm(x, z) ?? 0, z };
}

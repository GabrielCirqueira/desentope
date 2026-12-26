// O lodo embaixo de monte, objeto grande e mancha, que só sai depois deles.

import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { type Lodo, limites } from '#regras/lodo/grade-do-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';

const COBERTURA: readonly Alvo['tipo'][] = ['pile', 'big', 'dirt'];

export function cobrirCasas(alvos: readonly Alvo[]): Int16Array {
  const cobertura = new Int16Array(LODO.tamanhoDaGrade * LODO.tamanhoDaGrade);
  for (const alvo of alvos) {
    if (!COBERTURA.includes(alvo.tipo) || alvo.emPe) continue;
    const raio = RAIO_DO_ALVO_EM_METROS[alvo.tipo];
    const [i0, i1, j0, j1] = limites(alvo.x - raio, alvo.x + raio, alvo.z - raio, alvo.z + raio);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (Math.hypot(xDaCelula(i) - alvo.x, zDaCelula(j) - alvo.z) > raio) continue;
        cobertura[j * LODO.tamanhoDaGrade + i] = alvo.indice + 1;
      }
    }
  }
  return cobertura;
}

export function estaCoberto(lodo: Lodo, alvos: readonly Alvo[], k: number): boolean {
  const dono = (lodo.cobertura[k] ?? 0) - 1;
  return dono >= 0 && (alvos[dono]?.pecasRestantes ?? 0) > 0;
}

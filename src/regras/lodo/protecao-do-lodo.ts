// O lodo embaixo de monte, objeto grande e mancha, que só sai depois deles.

import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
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

/** A largura do monte agora, de 0 a 1: a mesma conta do desenho. */
const larguraDoMonte = ({ pecas, pecasRestantes }: Alvo): number =>
  DESENHO.escalaDaLarguraMinimaDoMonte +
  (1 - DESENHO.escalaDaLarguraMinimaDoMonte) * Math.min(1, pecasRestantes / Math.max(1, pecas));

export function estaCoberto(lodo: Lodo, alvos: readonly Alvo[], k: number): boolean {
  const dono = (lodo.cobertura[k] ?? 0) - 1;
  if (dono < 0) return false;
  const alvo = alvos[dono];
  if (!alvo || alvo.pecasRestantes <= 0) return false;
  if (alvo.tipo !== 'pile') return true;
  // O monte murcha conforme se tira: a lama que ficou fora da base dele já pode sair.
  const dx = xDaCelula(k % LODO.tamanhoDaGrade) - alvo.x;
  const dz = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade)) - alvo.z;
  const raio = RAIO_DO_ALVO_EM_METROS.pile * larguraDoMonte(alvo);
  return dx * dx + dz * dz <= raio * raio;
}

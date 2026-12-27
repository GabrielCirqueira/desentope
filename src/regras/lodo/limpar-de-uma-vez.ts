// Limpar um pedaço inteiro de lodo de uma vez.

import { LODO } from '#configuracao/lodo/lodo';
import { definirCelula, type Lodo, limites } from '#regras/lodo/grade-do-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';

/** Lava tudo o que há num círculo (a caixa-d'água derramando): as casas dentro dele ficam limpas. */
export function limparCirculo(lodo: Lodo, x: number, z: number, raioEmMetros: number): void {
  const [i0, i1, j0, j1] = limites(
    x - raioEmMetros,
    x + raioEmMetros,
    z - raioEmMetros,
    z + raioEmMetros,
  );
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      if (Math.hypot(xDaCelula(i) - x, zDaCelula(j) - z) > raioEmMetros) continue;
      const k = j * LODO.tamanhoDaGrade + i;
      if ((lodo.casas[k] ?? 0) > 0) definirCelula(lodo, k, 0);
    }
  }
  lodo.version += 1;
}

/** Tudo que está mais longe do ponto do que isto fica limpo: a lama recua para o bueiro. */
export function limparPorFora(lodo: Lodo, x: number, z: number, raioEmMetros: number): void {
  const grade = LODO.tamanhoDaGrade;
  for (let k = 0; k < lodo.casas.length; k++) {
    if ((lodo.casas[k] ?? 0) === 0) continue;
    const longe = Math.hypot(xDaCelula(k % grade) - x, zDaCelula(Math.floor(k / grade)) - z);
    if (longe > raioEmMetros) definirCelula(lodo, k, 0);
  }
  lodo.version += 1;
}

/** A área acabou: o resto do lodo dela sai de uma vez. */
export function limparZona(lodo: Lodo, zona: number): void {
  const { zonas } = lodo;
  for (let k = 0; k < lodo.casas.length; k++) {
    if (zonas[k] === zona) definirCelula(lodo, k, 0);
  }
  lodo.version += 1;
}

/** Limpa uma parte das casas de uma zona, em faixas. Usado para pular no desenvolvimento. */
export function apagarParte(lodo: Lodo, zona: number, parte: number): void {
  const { zonas } = lodo;
  const limite = (lodo.total[zona] ?? 0) / LODO.full;
  let pronto = 0;
  for (let k = 0; k < lodo.casas.length && pronto < limite * parte; k++) {
    if (zonas[k] !== zona) continue;
    definirCelula(lodo, k, 0);
    pronto += 1;
  }
  lodo.version += 1;
}

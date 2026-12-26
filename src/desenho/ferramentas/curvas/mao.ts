// O movimento da mão vazia.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Avança, agarra e volta. */
export const curvaDaMao: Curva = (progresso, saida) => {
  const empurrao = Math.sin(Math.PI * progresso);
  saida.alcance = empurrao;
  saida.mergulho = empurrao;
};

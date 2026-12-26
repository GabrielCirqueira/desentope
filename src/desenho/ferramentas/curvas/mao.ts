// O movimento da mão vazia.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Avança, agarra e volta. */
export const curvaDaMao: Curva = (progresso, paraFora) => {
  const empurrao = Math.sin(Math.PI * progresso);
  paraFora.alcance = empurrao;
  paraFora.mergulho = empurrao;
};

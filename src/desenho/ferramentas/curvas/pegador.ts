// O movimento do pegador na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Estica e fecha a garra. */
export const curvaDoPegador: Curva = (progresso, paraFora) => {
  const empurrao = Math.sin(Math.PI * progresso);
  paraFora.alcance = empurrao;
  paraFora.mergulho = empurrao * 0.5;
};

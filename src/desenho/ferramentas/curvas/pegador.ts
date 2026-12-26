// O movimento do pegador na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Estica e fecha a garra. */
export const curvaDoPegador: Curva = (progresso, saida) => {
  const empurrao = Math.sin(Math.PI * progresso);
  saida.alcance = empurrao;
  saida.mergulho = empurrao * 0.5;
};

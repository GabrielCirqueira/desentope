// O movimento da vassoura na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Esfregar: vai para a frente e volta, com o cabo balançando junto. */
export const curvaDaVassoura: Curva = (progresso, saida) => {
  const varrida = Math.sin(2 * Math.PI * progresso);
  saida.alcance = varrida;
  saida.inclinacao = varrida * 0.5;
};

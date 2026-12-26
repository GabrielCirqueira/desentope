// O movimento da mangueira na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** A mangueira dá um tranco curto para trás a cada leva. */
export const curvaDaMangueira: Curva = (progresso, saida) => {
  const empurrar = Math.sin(Math.PI * progresso);
  saida.alcance = -empurrar;
  saida.inclinacao = empurrar;
};

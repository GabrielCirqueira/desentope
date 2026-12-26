// O movimento da mangueira na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** A mangueira dá um tranco curto para trás a cada leva. */
export const curvaDaMangueira: Curva = (progresso, paraFora) => {
  const empurrar = Math.sin(Math.PI * progresso);
  paraFora.alcance = -empurrar;
  paraFora.inclinacao = empurrar;
};

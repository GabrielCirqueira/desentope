// O movimento do soprador na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** O soprador só dá um tranco curto para trás. */
export const curvaDoSoprador: Curva = (progresso, paraFora) => {
  paraFora.alcance = -Math.sin(Math.PI * progresso);
};

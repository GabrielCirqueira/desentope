// O movimento do rastelo na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Estende e puxa para trás, juntando. */
export const curvaDoRastelo: Curva = (progresso, paraFora) => {
  paraFora.alcance = Math.cos(Math.PI * progresso);
  paraFora.mergulho = Math.sin(Math.PI * progresso);
};

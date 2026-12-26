// O movimento do rastelo na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Estende e puxa para trás, juntando. */
export const curvaDoRastelo: Curva = (progresso, saida) => {
  saida.alcance = Math.cos(Math.PI * progresso);
  saida.mergulho = Math.sin(Math.PI * progresso);
};

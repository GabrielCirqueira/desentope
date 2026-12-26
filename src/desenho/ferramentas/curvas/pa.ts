// O movimento da pá na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Enfia por baixo e levanta: desce na ida e sobe na volta. */
export const curvaDaPa: Curva = (progresso, saida) => {
  saida.alcance = Math.sin(Math.PI * progresso);
  saida.mergulho = Math.sin(Math.PI * 2 * progresso);
  saida.inclinacao = -Math.sin(Math.PI * 2 * progresso);
};

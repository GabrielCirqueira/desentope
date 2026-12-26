// O movimento do pé de cabra na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** Enfia a ponta e faz força para o lado, vai e volta: o pé de cabra na porta. */
export const curvaDaAlavanca: Curva = (progresso, paraFora) => {
  const t = Math.sin(Math.PI * progresso);
  paraFora.alcance = 0.6 * t;
  paraFora.inclinacao = 0.9 * Math.sin(Math.PI * 2 * progresso);
  paraFora.mergulho = 0.1 * t;
};

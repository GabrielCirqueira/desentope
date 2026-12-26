// O movimento da sucção na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** O bocal avança e sacode quando engole. */
export const curvaDaSuccao: Curva = (progresso, paraFora) => {
  const engolir = Math.sin(Math.PI * progresso);
  paraFora.alcance = engolir;
  paraFora.inclinacao = Math.sin(Math.PI * 4 * progresso) * engolir;
};

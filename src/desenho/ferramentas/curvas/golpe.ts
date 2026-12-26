// O movimento do machado e da marreta na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

const FIM_DO_VENTO = 0.4;
const FIM_DA_BATIDA = 0.55;

/** Levanta devagar, bate com tudo e volta: o machado e a marreta. */
export const curvaDoGolpe: Curva = (progresso, paraFora) => {
  if (progresso < FIM_DO_VENTO) {
    const t = progresso / FIM_DO_VENTO;
    paraFora.alcance = -0.5 * t;
    paraFora.inclinacao = -t;
    paraFora.mergulho = -0.6 * t;
    return;
  }
  if (progresso < FIM_DA_BATIDA) {
    const t = (progresso - FIM_DO_VENTO) / (FIM_DA_BATIDA - FIM_DO_VENTO);
    paraFora.alcance = -0.5 + 1.5 * t;
    paraFora.inclinacao = -1 + 2.2 * t;
    paraFora.mergulho = -0.6 + 1.8 * t;
    return;
  }
  const t = (progresso - FIM_DA_BATIDA) / (1 - FIM_DA_BATIDA);
  paraFora.alcance = 1 - t;
  paraFora.inclinacao = 1.2 * (1 - t);
  paraFora.mergulho = 1.2 * (1 - t);
};

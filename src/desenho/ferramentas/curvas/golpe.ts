// O movimento do machado e da marreta na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

const FIM_DO_VENTO = 0.4;
const FIM_DA_BATIDA = 0.55;

/** Levanta devagar, bate com tudo e volta: o machado e a marreta. */
export const curvaDoGolpe: Curva = (progresso, saida) => {
  if (progresso < FIM_DO_VENTO) {
    const t = progresso / FIM_DO_VENTO;
    saida.alcance = -0.5 * t;
    saida.inclinacao = -t;
    saida.mergulho = -0.6 * t;
    return;
  }
  if (progresso < FIM_DA_BATIDA) {
    const t = (progresso - FIM_DO_VENTO) / (FIM_DA_BATIDA - FIM_DO_VENTO);
    saida.alcance = -0.5 + 1.5 * t;
    saida.inclinacao = -1 + 2.2 * t;
    saida.mergulho = -0.6 + 1.8 * t;
    return;
  }
  const t = (progresso - FIM_DA_BATIDA) / (1 - FIM_DA_BATIDA);
  saida.alcance = 1 - t;
  saida.inclinacao = 1.2 * (1 - t);
  saida.mergulho = 1.2 * (1 - t);
};

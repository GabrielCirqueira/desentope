// O movimento do gancho na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

const FIM_DA_ESPETADA = 0.25;
const FIM_DO_ARRASTO = 0.7;
/** Quanto o gancho vem para trás da posição de parada. */
const FUNDO_DO_ARRASTO = -0.8;

/** Crava na frente, arrasta para trás e volta devagar ao lugar. */
export const curvaDoGancho: Curva = (progresso, saida) => {
  if (progresso < FIM_DA_ESPETADA) {
    const t = progresso / FIM_DA_ESPETADA;
    saida.alcance = Math.sin((Math.PI / 2) * t);
    saida.inclinacao = t;
    saida.mergulho = t;
    return;
  }
  if (progresso < FIM_DO_ARRASTO) {
    const t = (progresso - FIM_DA_ESPETADA) / (FIM_DO_ARRASTO - FIM_DA_ESPETADA);
    saida.alcance = 1 + (FUNDO_DO_ARRASTO - 1) * t * t;
    saida.inclinacao = 1 - 2 * t;
    saida.mergulho = 1 - t;
    return;
  }
  const t = (progresso - FIM_DO_ARRASTO) / (1 - FIM_DO_ARRASTO);
  saida.alcance = FUNDO_DO_ARRASTO * (1 - t);
  saida.inclinacao = -(1 - t);
};

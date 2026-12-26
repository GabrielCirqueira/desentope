// O movimento do pegador na mão.
import type { Curva } from '#desenho/ferramentas/comum/comportamento';

/** A parte do gesto em que a garra chega e fecha; no resto ela traz a peça. */
const FECHA_EM = 0.3;

/** Estica depressa, fecha a garra com um giro curto e só então volta com a peça. */
export const curvaDoPegador: Curva = (progresso, saida) => {
  const indo = progresso < FECHA_EM;
  const volta = (progresso - FECHA_EM) / (1 - FECHA_EM);
  const empurrao = indo ? Math.sin((Math.PI / 2) * (progresso / FECHA_EM)) : (1 - volta) ** 2;
  saida.alcance = empurrao;
  saida.mergulho = empurrao * 0.5;
  saida.inclinacao = indo ? 0 : Math.sin(Math.PI * Math.sqrt(volta));
};

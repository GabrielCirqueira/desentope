// Vender segurando E na caçamba (lote 8, tópico 147; F08).
export const VENDENDO = {
  /** A peça sai da mochila e cai na caçamba neste tempo: só paga quando cai. */
  vooEmSegundos: 0.45,
  /** Da primeira peça à última: um mínimo, um tanto por peça e o limite da mochila cheia. */
  maisCurtoEmSegundos: 0.35,
  segundosPorPeca: 0.012,
  maisLongoEmSegundos: 2,
  /** No começo sai a esta parte do ritmo médio; no fim, ao que falta para a conta fechar. */
  ritmoInicial: 0.25,
  /** Vender com a mochila cheia paga esta parte a mais. */
  bonusCheio: 0.1,
  /** Vendendo, a pessoa anda nesta parte da velocidade. */
  parteDaCaminhada: 0.5,
} as const;

// Vender segurando E na caçamba (lote 8, tópico 147; F08).
export const SELLING = {
  /** A peça sai da mochila e cai na caçamba neste tempo: só paga quando cai. */
  flightSeconds: 0.45,
  /** Da primeira peça à última: um mínimo, um tanto por peça e o limite da mochila cheia. */
  shortestSeconds: 0.35,
  secondsPerPiece: 0.012,
  longestSeconds: 2,
  /** No começo sai a esta parte do ritmo médio; no fim, ao que falta para a conta fechar. */
  startPace: 0.25,
  /** Vender com a mochila cheia paga esta parte a mais. */
  fullBonus: 0.1,
  /** Vendendo, a pessoa anda nesta parte da velocidade. */
  walkShare: 0.5,
} as const;

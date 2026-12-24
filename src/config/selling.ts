// Vender segurando E na caçamba (lote 8, tópico 147).
export const SELLING = {
  /** Peças por segundo ao começar a segurar, e quando a venda já acelerou por inteiro. */
  startPiecesPerSecond: 10,
  endPiecesPerSecond: 160,
  /** Tempo que a venda leva para chegar à velocidade máxima. */
  rampSeconds: 1.5,
  /** Vender com a mochila cheia paga esta parte a mais. */
  fullBonus: 0.1,
  /** Vendendo, a pessoa anda nesta parte da velocidade. */
  walkShare: 0.5,
} as const;

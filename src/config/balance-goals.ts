// Limites de ritmo conferidos pelo jogador automático. Ver docs/jogo.md.
export const BALANCE_GOALS = {
  minTotalSeconds: 100 * 60,
  maxTotalSeconds: 150 * 60,
  maxFirstPurchaseSeconds: 2 * 60,
  /** Só vale para quem compra bem: quem sorteia às vezes espera mais. */
  maxWaitSeconds: 8 * 60,
  /** A reta final não pode ficar vazia. */
  lateSeconds: 30 * 60,
  minLatePurchases: 9,
} as const;

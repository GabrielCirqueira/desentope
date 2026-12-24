// Limites de ritmo conferidos pelo jogador automático (tópico 98). Ver docs/jogo.md.
export const BALANCE_GOALS = {
  minTotalSeconds: 90 * 60,
  maxTotalSeconds: 135 * 60,
  maxFirstPurchaseSeconds: 30,
  maxWaitSeconds: 6 * 60,
  minCleanShare: 0.4,
  maxCleanShare: 0.6,
  maxSellShare: 0.1,
  maxStreakSeconds: 3 * 60,
} as const;

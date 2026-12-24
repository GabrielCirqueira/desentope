// Limites de ritmo conferidos pelo jogador automático. Ver docs/jogo.md.
export const BALANCE_GOALS = {
  minTotalSeconds: 100 * 60,
  maxTotalSeconds: 150 * 60,
  maxFirstPurchaseSeconds: 2 * 60,
  /** Só vale para quem compra bem: quem sorteia às vezes espera mais. */
  maxWaitSeconds: 9 * 60,
  /** As três rotas (fácil, cara, ao acaso) não podem diferir mais que isto no tempo total. */
  maxRouteGapShare: 0.2,
  /** Nenhuma atividade passa desta parte de um trecho de 10 minutos. */
  maxActivityShare: 0.6,
  /** Alcance e Botas precisam ter sido comprados ao menos até esta parte do máximo. */
  minReachAndBootsShare: 0.5,
  /** A reta final não pode ficar vazia. */
  lateSeconds: 30 * 60,
  minLatePurchases: 9,
} as const;

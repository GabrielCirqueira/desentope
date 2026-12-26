// A gente da feira (F30, tópico 190): quem compra anda de barraca em barraca.
export const SHOPPING = {
  /** Os dois fregueses: de que barraca da volta cada um parte e com que atraso. */
  customers: [
    { model: 'man', startStall: 1, delaySeconds: 0 },
    { model: 'grandma', startStall: 4, delaySeconds: 5 },
  ],
  /** A Dona Cida faz a mesma volta, com o carrinho de compras. */
  cida: { startStall: 6, delaySeconds: 3 },
  /** A ordem da volta, pelos números das barracas. */
  order: [0, 5, 2, 7, 4, 1, 6, 3],
  /** Menos que isto de barracas montadas, não há volta a fazer. */
  minStalls: 2,
  /** Para a esta distância na frente da barraca. */
  standMeters: 2,
  pauseSeconds: 8,
  walkMetersPerSecond: 0.9,
  /** O Seu Jorge chama os fregueses ao lado da barraca de peixe: atrás dela já há quem venda. */
  fish: { stall: 1, sideMeters: -1.2, frontMeters: 1.1 },
  /** O Léo corre de uma ponta à outra do corredor. */
  // A ponta de oeste fica longe do portão, onde o E é dele.
  runner: { fromX: -15, toX: 19, z: -4, metersPerSecond: 3.2 },
  trolleyAheadMeters: 0.75,
} as const;

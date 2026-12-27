// A gente da feira: quem compra anda de barraca em barraca.
export const COMPRAS = {
  /** Os dois fregueses: as barracas da volta de cada um, longe de quem tem o mesmo modelo; de que barraca da volta cada um parte e com que atraso. */
  fregueses: [
    { model: 'man', ordem: [3, 7], barracaDoComeco: 0, atrasoEmSegundos: 0 },
    { model: 'grandma', ordem: [2, 7, 6, 3], barracaDoComeco: 1, atrasoEmSegundos: 5 },
  ],
  /** A Dona Cida fica nas barracas de oeste, com o carrinho de compras. */
  cida: { ordem: [0, 4], barracaDoComeco: 0, atrasoEmSegundos: 3 },
  /** Menos que isto de barracas montadas, não há volta a fazer. */
  barracasMinimas: 2,
  /** Para a esta distância na frente da barraca. */
  posicaoEmMetros: 2,
  pausaEmSegundos: 8,
  caminhadaEmMetrosPorSegundo: 0.9,
  /** O Seu Jorge chama os fregueses ao lado da barraca de peixe: atrás dela já há quem venda. */
  peixe: { barraca: 1, ladoEmMetros: -1.2, frenteEmMetros: 1.1 },
  /** O Léo corre de uma ponta à outra do corredor. */
  // A ponta de oeste fica longe do portão, onde o E é dele.
  corredor: { deX: -15, paraX: 19, z: -4, metrosPorSegundo: 3.2 },
  carrinhoAdianteEmMetros: 0.75,
} as const;

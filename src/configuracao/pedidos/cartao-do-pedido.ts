// O cartão e as marcas do pedido.

/** O modelo de cada morador, que dá nome à foto dele em `public/icons/3d/portraits/`. */
export const RETRATOS = {
  cida: 'grandma',
  jorge: 'man',
  manoel: 'baker',
  leo: 'kid',
} as const;

export const MARCAS_DO_PEDIDO = {
  /** O "!" sobre quem quer pedir: visível de longe. */
  batida: { alturaEmMetros: 2.45, cauleEmMetros: 0.42, raioEmMetros: 0.1, cor: 0xffd21f },
  /** De longe o "!" cresce, até este tanto, para continuar legível a 30 m. */
  crescimento: { inicioEmMetros: 7, maximo: 3.5 },
  /** O contorno pontilhado no chão, em volta do lugar ou do alvo. */
  anel: {
    tracos: 28,
    larguraEmMetros: 0.12,
    parteDoTraco: 0.6,
    raioDoAlvoEmMetros: 1.6,
    elevacaoEmMetros: 0.06,
    viradaEmRadianosPorSegundo: 0.3,
    cor: 0xffd21f,
  },
  /** Ir além disto depois de ter visto o cartão é recusar. */
  recusaEmMetros: 6,
} as const;

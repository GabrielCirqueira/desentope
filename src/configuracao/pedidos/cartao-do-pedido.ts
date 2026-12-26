// O cartão e as marcas do pedido (F19, tópicos 172 a 174).

/** As cores do retrato de cada morador: pele, cabelo ou chapéu, e roupa. */
export const RETRATOS = {
  cida: { pele: '#f0b98d', cabelo: '#d9d9e0', camisa: '#9b59b6' },
  jorge: { pele: '#a9683f', cabelo: '#1f1a17', camisa: '#3f9b46' },
  manoel: { pele: '#e3a374', cabelo: '#ffffff', camisa: '#f4efe2' },
  leo: { pele: '#c98a5c', cabelo: '#d8402f', camisa: '#f0a32c' },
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

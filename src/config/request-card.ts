// O cartão e as marcas do pedido (F19, tópicos 172 a 174).

/** As cores do retrato de cada morador: pele, cabelo ou chapéu, e roupa. */
export const PORTRAITS = {
  cida: { skin: '#f0b98d', hair: '#d9d9e0', shirt: '#9b59b6' },
  jorge: { skin: '#a9683f', hair: '#1f1a17', shirt: '#3f9b46' },
  manoel: { skin: '#e3a374', hair: '#ffffff', shirt: '#f4efe2' },
  leo: { skin: '#c98a5c', hair: '#d8402f', shirt: '#f0a32c' },
} as const;

export const REQUEST_MARKS = {
  /** O "!" sobre quem quer pedir: visível de longe. */
  bang: { heightMeters: 2.45, stemMeters: 0.42, radiusMeters: 0.1, color: 0xffd21f },
  /** De longe o "!" cresce, até este tanto, para continuar legível a 30 m. */
  grow: { fromMeters: 7, max: 3.5 },
  /** O contorno pontilhado no chão, em volta do lugar ou do alvo. */
  ring: {
    dashes: 28,
    widthMeters: 0.12,
    dashShare: 0.6,
    targetRadiusMeters: 1.6,
    liftMeters: 0.06,
    turnRadiansPerSecond: 0.3,
    color: 0xffd21f,
  },
  /** Ir além disto depois de ter visto o cartão é recusar. */
  declineMeters: 6,
} as const;

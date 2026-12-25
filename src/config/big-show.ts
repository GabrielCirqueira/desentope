// O que cada objeto grande da feira faz ao ser arrancado (F28, tópico 189).

/** As latinhas que caem da máquina de bebida: soltos de verdade, que se catam. */
export const VENDING_CANS = {
  machine: 'vending-machine',
  model: 'can',
  count: 5,
  /** Onde caem, em volta de onde a máquina estava. */
  ringMeters: 1.1,
} as const;

export const BIG_SHOW = {
  /** Espera antes de voar, para o que o objeto faz no lugar ser visto. */
  holdSeconds: {
    'concrete-mixer': 0.6,
    arcade: 0.5,
    rowboat: 1,
    'kiddie-pool': 0.8,
  } as Record<string, number>,
  /** O barco sai arrastando de lado, este tanto, rangendo de um lado para o outro. */
  boat: { slideMeters: 2.2, rockRadians: 0.12, rockTimes: 3 },
  /** A piscina murcha até esta parte da altura e se espalha um pouco. */
  pool: { flatShare: 0.15, spreadShare: 0.12 },
  /** A água da caixa: um disco que abre até o raio que ela lava. */
  spill: {
    rings: 3,
    seconds: 2.6,
    openSeconds: 1,
    color: 0x6fc7ff,
    opacity: 0.5,
    liftMeters: 0.04,
    /** Cada onda sai um pouco depois da outra. */
    gapShare: 0.25,
  },
  /** A betoneira balança até este giro e volta. */
  mixerRadians: 0.35,
  /** A tela do fliperama, na frente do modelo (+z). Fica acesa 1,7 s: a espera e o voo. */
  screen: { widthMeters: 0.62, heightMeters: 0.5, upMeters: 1.3, outMeters: 0.46, color: 0xbdf7ff },
  notes: {
    count: 3,
    seconds: 1.4,
    riseMeters: 1.1,
    fromMeters: 1.6,
    spreadMeters: 0.55,
    sizeMeters: 0.22,
    color: 0x22263f,
    /** Só de tempos em tempos, para os trancos seguidos não embolarem. */
    gapSeconds: 0.5,
  },
  balls: {
    count: 8,
    seconds: 6,
    radiusMeters: 0.11,
    fromMeters: 0.9,
    metersPerSecond: 1.5,
    /** Freio por segundo: a bola vai parando. */
    drag: 0.9,
    colors: [0xffffff, 0xf2c14e, 0x2a6fdb, 0xd8322a, 0x7b4fb0, 0xf08030, 0x2e9e5b, 0x22263f],
  },
  papers: {
    count: 8,
    seconds: 6,
    widthMeters: 0.24,
    heightMeters: 0.32,
    color: 0xfaf6ea,
    fromMeters: 1.2,
    upMetersPerSecond: 3,
    outMetersPerSecond: 1.3,
    gravity: 6,
    /** Papel cai devagar. */
    fallMetersPerSecond: 0.7,
    swayMeters: 0.25,
    swayHertz: 1.1,
    floorMeters: 0.03,
  },
} as const;

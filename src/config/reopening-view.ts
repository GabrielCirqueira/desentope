/** Os portões da praça (tópico 185): grade, cones e a abertura. */
export const PORTAL_VIEW = {
  coneSideMeters: 1.6,
  coneInMeters: 1,
  openSeconds: 1,
  /** A grade gira meia volta para o lado, como uma porta de dobradiça. */
  openAngle: -Math.PI / 2,
  coneJumpSeconds: 0.6,
  coneJumpMeters: 0.8,
} as const;

// Como a praça mostra consertos e portas (lote 9, tópicos 163, 164 e 166).
export const REOPENING_VIEW = {
  /** A peça quebrada treme, encolhe até este tamanho e some; a inteira nasce menor e assenta. */
  brokenEndScale: 0.9,
  wholeStartScale: 0.8,
  wholeOvershootScale: 1.05,
  shakeMeters: 0.04,
  /** A tábua solta gira, cai até o chão, saindo da parede, fica um tempo e some. */
  plankFallSeconds: 0.55,
  plankFloorMeters: 0.06,
  plankOutMeters: 0.7,
  plankSpinRadians: 1.3,
  plankStaySeconds: 6,
  /** O cartaz voa (lado, alto, para fora) e a lama escorre na terceira tábua. */
  posterFallSeconds: 0.9,
  posterFlight: [1.2, 0.9, 1.8],
  posterSpinRadians: 6,
  mudSinkMeters: 0.35,
  mudSlideSeconds: 1.2,
  mudSpreadShare: 0.08,
  /** O que sobra da porta de aço enrolada. */
  shutterRolledShare: 0.02,
} as const;

/** O carrinho da feira (tópico 187): onde o lixo aparece dentro e como balança. */
export const CART_VIEW = {
  loadColor: 0x6b5a4a,
  /** A caçamba do carrinho, como parte do tamanho do modelo. */
  bedWidthShare: 0.7,
  bedLengthShare: 0.5,
  bedBaseShare: 0.5,
  levelRiseShare: 0.14,
  /** Cheio, o carrinho balança. */
  wobbleRadians: 0.03,
  wobbleHertz: 7,
} as const;

/** A marca no chão onde a barraca será montada (tópico 188). */
export const STALL_VIEW = {
  markColor: 0x2a2f45,
  dirtColor: 0x4a3524,
  /** A árvore passa um pouco do tamanho e volta. */
  plantOvershoot: 0.12,
  markShare: 0.9,
  markLiftMeters: 0.03,
} as const;

/** Os tomates de código sobre a barraca de frutas da feira (tópico 190). */
export const TOMATOES = {
  slotId: 'stall-1',
  count: 7,
  radiusMeters: 0.1,
  color: 0xd8322a,
  /** Onde ficam, em volta do meio do tampo, em metros. */
  spreadMeters: 0.5,
  /** A altura do tampo, em partes da altura da barraca. */
  topShare: 0.42,
} as const;

/** O gramado que nasce em volta de cada planta do parque (tópico 192). */
export const LAWN = {
  radiusMeters: 2,
  color: 0x6cbf4a,
  opacity: 0.55,
  liftMeters: 0.045,
  /** Pontinhos de flor sobre o gramado. */
  flowers: 5,
  flowerColors: [0xffd23f, 0xff7aa8, 0xffffff],
  flowerRadiusMeters: 0.08,
} as const;

/** A loja aberta (F15). Medidas no modelo da loja: a frente é +z. */
export const OPEN_SHOP = {
  /** A luz quente da vitrine: um plano claro por cima do vidro, sem luz nova na cena. */
  glow: {
    widthMeters: 3.3,
    heightMeters: 1.9,
    centerMeters: 1.2,
    outMeters: 1.14,
    color: 0xffb45a,
    opacity: 0.22,
  },
  /** Quem fica na porta de cada loja, na ordem de `SHOPS`: o padeiro na padaria. */
  keepers: ['baker', 'man', 'grandma', 'man', 'grandma', 'kid', 'grandma', 'man'],
  keeperSpot: [1.35, 0, 1.55],
  keeperBreathMeters: 0.012,
  /** O saquinho de moedas do aluguel cheio, acima do toldo. */
  bag: {
    radiusMeters: 0.52,
    heightMeters: 3.75,
    outMeters: 1.2,
    bobMeters: 0.08,
    color: 0xffc83d,
    glowColor: 0x6b4a00,
    tieColor: 0x7a3b1e,
  },
  /** As moedas do aluguel. `counterScreen` é o contador na tela, de -1 a 1. */
  rent: {
    minCoins: 4,
    maxCoins: 12,
    gapSeconds: 0.05,
    flightSeconds: 0.8,
    arcMeters: 0.9,
    fromMeters: 1.6,
    counterScreen: [0.88, 0.86],
    counterMeters: 1.4,
  },
} as const;

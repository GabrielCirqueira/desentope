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
  /** A tábua solta cai por este tempo e some. */
  plankFallSeconds: 1,
  plankFallMeters: 0.7,
  /** O cartaz e a lama saem na terceira tábua. */
  posterFallSeconds: 0.8,
  mudSinkMeters: 0.35,
  /** O chão de uma loja aberta mantém as tábuas caídas por este tempo. */
  plankStaySeconds: 6,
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

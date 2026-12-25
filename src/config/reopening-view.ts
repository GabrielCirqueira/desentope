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

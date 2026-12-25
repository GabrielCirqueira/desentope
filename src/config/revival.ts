// Quando uma área está quase limpa (tópico 75). Só o localizador por enquanto.
export const LOCATOR = {
  /** Com tantas peças ou menos na área, as que faltam ganham um feixe de luz. */
  piecesLeftAtMost: 10,
  maxBeams: 40,
  radiusMeters: 0.06,
  heightMeters: 14,
  color: 0xfff0a0,
  opacity: 0.55,
  /** Quantas vezes por segundo a lista de feixes é refeita. */
  refreshPerSecond: 4,
} as const;

/** A onda que sai do ralo quando a área acaba. */
export const WAVE = {
  seconds: 3,
  radiusMeters: 11,
  liftMeters: 0.12,
  color: 0xbff4ff,
  opacity: 0.8,
  /** Espessura do anel, em parte do raio. */
  ringShare: 0.12,
} as const;

/** A praça voltando à vida, por área e pelo total limpo (tópico 109). */
export const REVIVAL = {
  /** Cada mudança leva este tempo, na frente da pessoa. */
  changeSeconds: 4,
  /** Frações do total em que algo muda. */
  birdsAt: 0.25,
  fountainAt: 0.75,
  lampsAt: 1,
  /** Faixa na tela a cada marco. */
  milestones: [0.25, 0.5, 0.75, 1],
  flowers: {
    perAnchor: 14,
    ringMeters: 0.85,
    heightMeters: 0.22,
    sizeMeters: 0.11,
    colors: [0xff6f9c, 0xffd84a, 0xf4f4ff, 0xff8a3d, 0xb48cff],
    /** Peças do mapa em volta das quais as flores nascem. */
    anchors: [
      'sidewalk-tree',
      'planter',
      'planter-square',
      'flower-bed',
      'lamp-post',
      'palm',
      'tree-large',
      'bench',
      'newsstand',
    ],
  },
  lamps: {
    model: 'lamp-post',
    headMeters: 3.55,
    radiusMeters: 0.42,
    color: 0xffdf8a,
    opacity: 0.75,
    /** O poste consertado deixa os da área dele assim. */
    boost: 1.5,
  },
  birds: {
    count: 14,
    heightMeters: 17,
    radiusMeters: 19,
    turnsPerSecond: 0.035,
    spanMeters: 0.55,
    flapsPerSecond: 2.2,
    color: 0x2b2f38,
  },
  butterflies: {
    count: 24,
    spanMeters: 0.13,
    roamMeters: 0.9,
    heightMeters: 0.9,
    flapsPerSecond: 6,
    color: 0xffb63d,
  },
  fountain: {
    x: 0,
    y: 0.6,
    z: -25.4,
    jetColor: 0xd8f6ff,
    drops: 90,
    jetMeters: 1.5,
    spreadMeters: 1.3,
    fromMeters: 1.7,
    dropMeters: 0.07,
    cycleSeconds: 1.4,
  },
} as const;

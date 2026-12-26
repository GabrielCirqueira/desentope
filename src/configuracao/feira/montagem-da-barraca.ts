// A montagem da barraca em etapas (F27, tópico 188). Alturas em metros, a contar do chão.
export const STALL_BUILD = {
  seconds: 1.6,
  /** O corte sobe: os pés, o tampo e a lona, cada um até o seu momento e a sua altura. */
  steps: [
    { untilSeconds: 0.45, cutMeters: 0.75 },
    { untilSeconds: 0.8, cutMeters: 1.15 },
    { untilSeconds: 1.3, cutMeters: 2.6 },
  ],
  /** A lona estica e volta. */
  stretch: { fromSeconds: 1, toSeconds: 1.3, share: 0.08 },
  /** A mercadoria cai no tampo nos últimos 0,3 s. */
  goods: {
    fromSeconds: 1.3,
    dropMeters: 0.3,
    count: 7,
    radiusMeters: 0.1,
    spreadMeters: 0.5,
    /** A altura do tampo, em partes da altura da barraca. */
    topShare: 0.42,
    colors: { 'stall-fruit': 0xd8322a, 'stall-fish': 0x8fb8d0, 'stall-pastel': 0xf2c14e },
  },
  /** Acima de qualquer barraca: nada é cortado. */
  openMeters: 100,
  /** As marteladas, em segundos depois de começar. */
  /** Cada uma no instante em que a etapa encaixa. */
  hammerSeconds: [0.45, 0.8, 1.3],
} as const;

/** O ponteiro da balança ao lado da barraca. */
export const SCALE_NEEDLE = { radians: 0.35, hertz: 2.3 } as const;

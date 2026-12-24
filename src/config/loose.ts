// Catar e varrer os soltos. Ver "Áreas da praça" em docs/jogo.md.
export const PICK_UP = {
  /** Catar não segue a Velocidade: o limite é só o da mão. Segurar repete neste ritmo. */
  clicksPerSecond: 4,
  /** Soltos juntos viram um punhado: um clique recolhe todos que couberem na mochila. */
  clumpMinPieces: 6,
  clumpRadiusMeters: 0.8,
} as const;

export const SWEEP = {
  /** Até onde, à frente, o leque alcança. */
  fanMeters: 1.4,
  /** Metade da abertura do leque. */
  fanHalfDegrees: 60,
  /** Os soltos andam esta parte do que a pessoa andou, e por isso se juntam à frente dela. */
  followShare: 0.9,
  /** Perto demais, eles são empurrados para fora, em vez de passar pela pessoa. */
  minDistanceMeters: 0.55,
} as const;

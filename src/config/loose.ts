// Catar e varrer os soltos. Ver "Áreas da praça" em docs/jogo.md.
export const PICK_UP = {
  /** A ferramenta alcança um pouco além da largura dela. */
  toolMarginMeters: 0.2,
  /** Com a mochila cheia: quantas peças o rolo leva e a que distância à frente. */
  pushMaxPieces: 12,
  pushAheadMeters: 0.25,
  /** Catar não segue a Velocidade: o limite é só o da mão. Segurar repete neste ritmo. */
  clicksPerSecond: 4,
  /** Soltos juntos viram um punhado: um clique recolhe todos que couberem na mochila. */
  clumpMinPieces: 6,
  /** O punhado nunca é menor que isto, mesmo com o raio de catar ainda curto. */
  clumpMinRadiusMeters: 0.8,
} as const;

/** Alcance: o raio de catar cresce a cada nível e libera ferramentas. */
export const REACH = {
  baseMeters: 0.5,
  perLevelMeters: 0.35,
  /** Nível a partir do qual a pegador entra no lugar da mão. */
  grabberLevel: 2,
  /** Nível a partir do qual o soprador varre em vez do rastelo. */
  blowerLevel: 4,
  /** Nível a partir do qual a sucção recolhe tudo no raio. */
  suctionLevel: 6,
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
  /** Com o soprador (Alcance 4), o leque vai mais longe. */
  blowerFanMeters: 2.6,
} as const;

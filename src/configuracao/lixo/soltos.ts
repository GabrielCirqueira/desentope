// Catar e varrer os soltos. Ver "Áreas da praça" em docs/referencia/jogo.md.
export const CATAR = {
  /** A ferramenta alcança um pouco além da largura dela. */
  margemDaFerramentaEmMetros: 0.2,
  /** Com a mochila cheia: quantas peças o rolo leva e a que distância à frente. */
  pecasMaximasDoEmpurrao: 12,
  empurraoAdianteEmMetros: 0.25,
  /** Catar não segue a Velocidade: o limite é só o da mão. Segurar repete neste ritmo. */
  cliquesPorSegundo: 4,
  /** Soltos juntos viram um punhado: um clique recolhe todos que couberem na mochila. */
  pecasMinimasDoTufo: 6,
  /** O punhado nunca é menor que isto, mesmo com o raio de catar ainda curto. */
  raioMinimoDoTufoEmMetros: 0.8,
} as const;

/** Alcance: o raio de catar cresce a cada nível e libera ferramentas. */
export const ALCANCE = {
  baseEmMetros: 0.5,
} as const;

export const VARRIDA = {
  /** Até onde, à frente, o leque alcança. */
  lequeEmMetros: 1.4,
  /** Metade da abertura do leque. */
  meioLequeEmGraus: 60,
  /** Os soltos andam esta parte do que a pessoa andou, e por isso se juntam à frente dela. */
  parteDoAcompanhamento: 0.9,
  /** Perto demais, eles são empurrados para fora, em vez de passar pela pessoa. */
  distanciaMinimaEmMetros: 0.55,
  /** Com o soprador (Alcance 4), o leque vai mais longe. */
  lequeDoSopradorEmMetros: 2.6,
} as const;

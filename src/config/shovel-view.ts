/** A pá na mão e o torrão (F04). */
export const SHOVEL_VIEW = {
  /** O torrão de cada material, preso à lâmina. */
  clods: { mud: 'mud-small', concrete: 'concrete-block' },
  /** Onde ele assenta no modelo da pá, e o tamanho com a barrinha cheia. */
  clodPosition: [0, 0.13, -0.02],
  clodScale: 0.75,
  /** A pá mergulha nesta parte da carga e depois sobe. */
  diveShare: 0.25,
  /** Deslocamentos em relação à posição de parada: direita, cima, frente negativa. */
  dive: { move: [-0.05, -0.16, -0.2], tilt: [-0.18, 0, 0] },
  lifted: { move: [-0.05, 0.06, -0.04], tilt: [0.15, 0, 0] },
  /** Jogar por cima do ombro direito. */
  thrown: { move: [0.12, 0.3, 0.3], tilt: [0.6, 0, -0.35] },
  throwSeconds: 0.32,
  /** A parte do gesto em que a pá sobe; no resto ela volta. */
  throwUpShare: 0.4,
  /** O torrão no ar: pesado, sobe pouco e cai na mochila. */
  flightSeconds: 0.55,
  flightFrom: [0.3, -0.12, -1.25],
  flightArcMeters: 0.75,
  /** Direto na caçamba (nível 15): o arco e a altura da boca. */
  tossArcMeters: 1.6,
  tossHeightMeters: 1.6,
  flightScale: 0.62,
  flightEndScale: 0.35,
  flightSpinRadians: 3,
} as const;

/** Um lugar da ferramenta em relação ao de parada. */
export interface PoseOffset {
  move: readonly [number, number, number];
  tilt: readonly [number, number, number];
}

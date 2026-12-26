/** A pá na mão e o torrão. */
export const DESENHO_DA_PA = {
  /** O torrão de cada material, preso à lâmina. */
  torroes: { mud: 'mud-small', concrete: 'concrete-block' },
  /** Onde ele assenta no modelo da pá, e o tamanho com a barrinha cheia. */
  posicaoDoTorrao: [0, 0.13, -0.02],
  escalaDoTorrao: 0.75,
  /** A pá mergulha nesta parte da carga e depois sobe. */
  parteDoMergulho: 0.25,
  /** Deslocamentos em relação à posição de parada: direita, cima, frente negativa. */
  mergulho: { mover: [-0.05, -0.16, -0.2], inclinacao: [-0.18, 0, 0] },
  erguido: { mover: [-0.05, 0.06, -0.04], inclinacao: [0.15, 0, 0] },
  /** Jogar por cima do ombro direito. */
  jogado: { mover: [0.12, 0.3, 0.3], inclinacao: [0.6, 0, -0.35] },
  arremessoEmSegundos: 0.32,
  /** A parte do gesto em que a pá sobe; no resto ela volta. */
  arremessoParaCimaParte: 0.4,
  /** O torrão no ar: pesado, sobe pouco e cai na mochila. */
  vooEmSegundos: 0.55,
  vooDe: [0.3, -0.12, -1.25],
  arcoDoVooEmMetros: 0.75,
  /** Direto na caçamba (nível 15): o arco e a altura da boca. */
  arcoDoArremessoEmMetros: 1.6,
  alturaDoArremessoEmMetros: 1.6,
  escalaDoVoo: 0.62,
  escalaDoFimDoVoo: 0.35,
  /** Solta na faixa clara, a pá joga um torrão maior. */
  fatorDoTorraoBom: 1.4,
  rodopioDoVooEmRadianos: 3,
} as const;

/** Um lugar da ferramenta em relação ao de parada. */
export interface DesvioDaPose {
  mover: readonly [number, number, number];
  inclinacao: readonly [number, number, number];
}

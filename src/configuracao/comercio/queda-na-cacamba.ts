// O que se vê e se ouve quando cada material cai na caçamba.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

export type SomDaQueda = 'binMetal' | 'binConcrete' | 'binTire' | 'binWood' | 'binLight';

/** O som e o peso da queda: 1 é a peça comum; mais que isso balança mais a caçamba. */
export const QUEDA_POR_MATERIAL: Record<IdDoMaterial, { som: SomDaQueda; peso: number }> = {
  leaves: { som: 'binLight', peso: 0.4 },
  bags: { som: 'binLight', peso: 0.7 },
  bottles: { som: 'binLight', peso: 0.6 },
  mud: { som: 'binTire', peso: 1.2 },
  wood: { som: 'binWood', peso: 1.3 },
  tires: { som: 'binTire', peso: 1.6 },
  metal: { som: 'binMetal', peso: 1.8 },
  concrete: { som: 'binConcrete', peso: 2.2 },
};

/** O lixo que sobe dentro da caçamba enquanto se vende. */
export const LIXO_NA_CACAMBA = {
  model: 'mixed',
  /** Parte da largura e da profundidade da caçamba que ele ocupa. */
  ocupa: 0.72,
  /** Altura, em partes da caçamba: vazia e com a mochila cheia. */
  alturaVazia: 0.2,
  alturaCheia: 0.88,
  subidaPorSegundo: 8,
} as const;

/** Vender com a carga cheia: a tampa bate mais forte e o visor pisca. */
export const CARGA_CHEIA = {
  forcaDaTampa: 2.4,
  tremorDaCacamba: 3,
  piscadas: 4,
  piscadaEmSegundos: 0.16,
} as const;

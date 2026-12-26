// Quantos triângulos cabem em cada modelo detalhado, por pasta. Vem de docs/referencia/modelos-detalhados.md.
/** Tetos dos detalhados, de perto e de longe, em triângulos. */
export const LIMITES_DO_DETALHADO: Record<string, readonly [number, number]> = {
  big: [5_600, 500],
  clog: [10_500, 0],
  dirt: [1_800, 0],
  drains: [1_100, 0],
  kit: [9_700, 1_310],
  people: [13_400, 2_720],
  piles: [11_700, 1_300],
  props: [9_300, 1_000],
  rares: [9_200, 0],
  scenery: [24_900, 6_400],
  stations: [18_400, 1_850],
  tools: [10_000, 0],
  trash: [4_000, 650],
};

/** De longe, quem tem letreiro ou vitrine leva mais triângulos: simplificado, o nome sumia. */
export const LIMITES_DO_LETREIRO_DE_LONGE = new Map<string, number>([
  ['shop-bakery', 4_600],
  ['shop-bar', 4_600],
  ['shop-barber', 4_600],
  ['shop-bookstore', 4_600],
  ['shop-closed', 1_400],
  ['shop-florist', 4_600],
  ['shop-icecream', 4_600],
  ['shop-market', 4_600],
  ['shop-pharmacy', 4_600],
  ['recycling-bins', 1_500],
  ['stall-pastel', 1_500],
  ['street-sign', 1_100],
  ['dumpster', 9_200],
  ['shop', 5_900],
]);

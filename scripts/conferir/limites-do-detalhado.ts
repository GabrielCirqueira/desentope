// Quantos triângulos cabem em cada modelo do nível Ultra, por pasta. Vem de docs/referencia/modelos-detalhados.md.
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

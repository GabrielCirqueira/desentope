// Regar a muda recém-plantada com a mangueira (lote 10, tópico 192).
export const WATERING = {
  /** Quanto tempo depois de plantar o jato ainda vale. */
  windowSeconds: 60,
  /** Dentro deste cone à frente da pessoa, em radianos, a muda está na mira. */
  coneRadians: 0.4,
  /** A árvore regada fica este tanto maior. */
  growthShare: 0.15,
  /** O prêmio de regar, em dólares. */
  prizeDollars: 120,
} as const;

/** O adubo do parque (tópico 192): folha e lama vendidas viram adubo, e a muda custa adubo. */
export const COMPOST = {
  /** Os materiais que dão adubo ao vender uma peça (1 por peça). */
  materials: ['leaves', 'mud'],
  /** A muda custa o preço em dólares dividido por isto, em unidades de adubo. */
  dollarsPerUnit: 20,
} as const;

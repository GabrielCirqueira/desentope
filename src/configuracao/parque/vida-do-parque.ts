// A vida do parque que cresce com as plantas (lote 10, tópico 192): borboletas e passarinhos.
export const VIDA_DO_PARQUE = {
  /** Com todas as plantas, quantos pontos coloridos voam (até 12). */
  bichinhosMaximos: 12,
  /** Quantas plantas fazem a vida toda aparecer. */
  plantasParaTodo: 18,
  raioEmMetros: 0.12,
  /** Cada ponto voa em volta de uma planta, neste raio (metros) e altura (metros). */
  orbitaEmMetros: 2.2,
  alturaEmMetros: 1.6,
  balancoEmMetros: 0.35,
  /** Voltas por segundo (uns mais rápidos que outros). */
  voltasPorSegundo: 0.12,
  cores: [0xffd23f, 0xff7aa8, 0x8fd3ff, 0xffffff, 0xff9f40, 0xc7a3ff],
} as const;

/** As lâmpadas do coreto, que acendem na primeira vez que a pessoa sobe nele (tópico 193). */
export const LUZES_DO_CORETO = {
  quantidade: 12,
  raioEmMetros: 3.2,
  alturaEmMetros: 3.1,
  lampadaEmMetros: 0.16,
  cores: [0xffd23f, 0xff7aa8, 0x8fd3ff, 0xffffff],
  /** Quanto tempo o pisca de cada lâmpada leva, em segundos. */
  piscadaEmSegundos: 1.2,
} as const;

/** A luz do parque esquenta com as plantas (tópico 192): o sol vai para esta cor com todas feitas. */
export const CALOR_DO_PARQUE = {
  corDoSol: 0xffc98a,
  /** Quanto da cor chega ao total (0 a 1) com as 18 plantas. */
  parteMaxima: 0.6,
  /** Quanto a luz anda por segundo em direção ao alvo, para não dar salto. */
  acompanhamentoPorSegundo: 0.8,
} as const;

/** As crianças brincando nos brinquedos prontos (tópico 193): onde cada uma fica, em metros. */
export const CRIANCAS_BRINCANDO = {
  model: 'kid',
  /** Vêm quando esta parte das áreas do parque está limpa. */
  deParteLimpa: 0.5,
  /** A criança do escorregador recomeça de tanto em tanto, com os pés abaixo dos olhos. */
  intervaloDoDeslizeEmSegundos: 3.2,
  pesDoDeslizeEmMetros: 1,
  quedaDaSentadaDoDeslizeEmMetros: 1.5,
  /** A altura do quadril da criança no modelo e do assento da gangorra em repouso. */
  quadrilEmMetros: 0.5,
  assentoDaGangorraEmMetros: 0.65,
} as const;

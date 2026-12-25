// O jeito novo de usar de cada ferramenta nos níveis 5, 10, 15 e 20 (tópicos 155 e 195).
import type { LayerId } from './layers';

/** Um valor por marco: vale o do último marco que o nível já passou. */
export type ByLevel = readonly (readonly [level: number, value: number])[];

export const MILESTONES = {
  rake: {
    /** A partir daqui também varre estes soltos. */
    mixAt: 5,
    mix: ['bottles', 'bags'] as readonly LayerId[],
    /** Folha solta neste raio vem sozinha, em redemoinho. */
    pullMeters: [[10, 1.6]] as ByLevel,
    pullMetersPerSecond: 4.5,
    /** O quanto ela gira em volta do rastelo enquanto chega, em relação ao que anda para ele. */
    swirlShare: 1.4,
  },
  shovel: {
    /** A faixa clara cresce este tanto para cada lado. */
    widerBand: [
      [1, 0],
      [5, 0.07],
    ] as ByLevel,
    /** Cheia, derruba no mínimo esta parte do monte. */
    pileShare: [[10, 0.25]] as ByLevel,
  },
  hook: {
    /** Quantas peças prende. */
    pieces: [
      [1, 1],
      [5, 2],
    ] as ByLevel,
    /** Preso num objeto grande, recuar por este tempo o arranca de uma vez. */
    yankAt: 10,
    yankSeconds: 0.35,
  },
  hose: {
    /** A partir daqui o jato se vê aberto em leque. */
    fanAt: 5,
    /** A largura do risco no lodo. */
    lineMeters: [
      [1, 0.4],
      [5, 1],
    ] as ByLevel,
    /** O que está a até este tanto de onde a água bate também se molha. */
    splashMeters: [
      [1, 0.7],
      [5, 1.1],
      [10, 2.4],
    ] as ByLevel,
    /** A partir daqui, os montes em volta são lavados junto. */
    aroundAt: 10,
  },
} as const;

/** O anel no cabo diz o nível de longe (D7). `cell` é o quadradinho da cor em `art/palette.json`. */
export const LEVEL_RINGS = {
  marks: [
    { level: 5, cell: 22 },
    { level: 10, cell: 16 },
    { level: 15, cell: 19 },
    { level: 20, cell: 14 },
  ],
  paletteColumns: 16,
  /** Em que altura do modelo, em metros da base. */
  heightMeters: {
    rake: 0.62,
    grabber: 0.55,
    shovel: 0.55,
    hook: 0.62,
    hose: 0.62,
    axe: 0.42,
    sledgehammer: 0.42,
  } as Partial<Record<string, number>>,
  /** Mais largo que o cabo, e a grossura da cinta. */
  radiusFactor: 1.5,
  minRadiusMeters: 0.024,
  bandMeters: 0.08,
  sides: 14,
} as const;

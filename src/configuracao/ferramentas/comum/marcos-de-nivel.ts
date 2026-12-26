// O jeito novo de usar de cada ferramenta nos níveis 5, 10, 15 e 20 (tópicos 155 e 195).

import type { LayerId } from '#configuracao/lixo/resistencia';
import { FLOOR_TOOLS } from '#configuracao/lodo/escovoes';

/** Um valor por marco: vale o do último marco que o nível já passou. */
export type ByLevel = readonly (readonly [level: number, value: number])[];

export const MILESTONES = {
  rake: {
    /** A partir daqui também varre estes soltos. */
    mixAt: 5,
    mix: ['bottles', 'bags'] as readonly LayerId[],
    /** Folha solta neste raio vem sozinha, em redemoinho. */
    pullMeters: [
      [10, 1.6],
      [15, 3],
    ] as ByLevel,
    pullMetersPerSecond: 4.5,
    /** O quanto ela gira em volta do rastelo enquanto chega, em relação ao que anda para ele. */
    swirlShare: 1.4,
    /** Ao soltar, o monte mirado inteiro vem. */
    wholeAt: 20,
  },
  shovel: {
    /** A faixa clara cresce este tanto para cada lado. */
    widerBand: [
      [1, 0],
      [5, 0.07],
    ] as ByLevel,
    /** Cheia, derruba no mínimo esta parte do monte. */
    pileShare: [
      [10, 0.25],
      [20, 0.5],
    ] as ByLevel,
    /** Cheia na faixa certa, vai direto para a caçamba que estiver na mira. */
    tossAt: 15,
    tossMeters: 8,
    tossDegrees: 15,
  },
  hook: {
    /** Quantas peças prende. */
    pieces: [
      [1, 1],
      [5, 2],
      [15, 4],
    ] as ByLevel,
    /** Preso num objeto grande, recuar por este tempo o arranca de uma vez. */
    yankAt: 10,
    yankSeconds: 0.35,
    /** Prende um segundo objeto grande a até este tanto do primeiro. */
    pairAt: 20,
    pairMeters: 5,
  },
  hose: {
    /** A partir daqui o jato se vê aberto em leque. */
    fanAt: 5,
    /** A largura do risco no lodo. */
    lineMeters: [
      [1, 0.4],
      [5, 1],
      // No 20, a largura do Escovão nível 5.
      [20, FLOOR_TOOLS[4]?.widthMeters ?? 1],
    ] as ByLevel,
    /** O que está a até este tanto de onde a água bate também se molha. */
    splashMeters: [
      [1, 0.7],
      [5, 1.1],
      [10, 2.4],
    ] as ByLevel,
    /** A partir daqui, os montes em volta são lavados junto. */
    aroundAt: 10,
    /** Lavando um monte, o lodo em volta dele sai junto, nesta largura. */
    floorAt: 15,
    floorMeters: 2.6,
  },
  grabber: {
    /** A abertura, para cada lado, em que o solto conta como sob a mira. */
    aimDegrees: 14,
    /** Também recolhe o que está atrás da pessoa. */
    behindAt: 15,
    behindMeters: 2,
    /** Mirar um monte de garrafas já o esvazia, sem segurar. */
    emptyAt: 20,
    emptyPerSecond: 8,
  },
  axe: {
    /** Cada golpe derruba no mínimo esta parte do monte de madeira. */
    pileShare: [
      [15, 0.5],
      [20, 1],
    ] as ByLevel,
  },
  sledgehammer: {
    /** O golpe abre uma rachadura em linha, para a frente. */
    crackAt: 20,
    crackMeters: 4,
    crackHalfMeters: 0.5,
  },
  scrubber: {
    /** Correndo, a limpeza rende só esta parte; do nível 20 em diante rende inteira. */
    runFreeAt: 20,
    runStrengthShare: 0.6,
    /** Limpando, a faixa cresce sozinha para os dois lados. */
    spreadAt: 15,
    spreadMeters: 0.3,
    spreadSeconds: 0.5,
  },
} as const;

/** O anel no cabo diz o nível de longe (D7). `cell` é o quadradinho da cor em `art/geradores/comum/palette.json`. */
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
  /** Na máquina do Escovão, no guidão. Ela aparece achatada: por isso o anel é grosso. */
  machineBar: { center: [0, 1.05, 0.6], radiusMeters: 0.07, lengthMeters: 0.2 },
  /** Mais largo que o cabo, e a grossura da cinta. */
  radiusFactor: 1.5,
  minRadiusMeters: 0.024,
  bandMeters: 0.08,
  sides: 14,
} as const;

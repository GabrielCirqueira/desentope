// O jeito novo de usar de cada ferramenta nos níveis 5, 10, 15 e 20 (tópicos 155 e 195).

import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';

/** Um valor por marco: vale o do último marco que o nível já passou. */
export type PorNivel = readonly (readonly [level: number, value: number])[];

export const MARCOS = {
  rake: {
    /** A partir daqui também varre estes soltos. */
    misturaEm: 5,
    mistura: ['bottles', 'bags'] as readonly IdDoMaterial[],
    /** Folha solta neste raio vem sozinha, em redemoinho. */
    puxadaEmMetros: [
      [10, 1.6],
      [15, 3],
    ] as PorNivel,
    puxadaEmMetrosPorSegundo: 4.5,
    /** O quanto ela gira em volta do rastelo enquanto chega, em relação ao que anda para ele. */
    parteDoRedemoinho: 1.4,
    /** Ao soltar, o monte mirado inteiro vem. */
    inteiroEm: 20,
  },
  shovel: {
    /** A faixa clara cresce este tanto para cada lado. */
    maisLargoFaixa: [
      [1, 0],
      [5, 0.07],
    ] as PorNivel,
    /** Cheia, derruba no mínimo esta parte do monte. */
    parteDoMonte: [
      [10, 0.25],
      [20, 0.5],
    ] as PorNivel,
    /** Cheia na faixa certa, vai direto para a caçamba que estiver na mira. */
    arremessoEm: 15,
    arremessoEmMetros: 8,
    arremessoEmGraus: 15,
  },
  hook: {
    /** Quantas peças prende. */
    pecas: [
      [1, 1],
      [5, 2],
      [15, 4],
    ] as PorNivel,
    /** Preso num objeto grande, recuar por este tempo o arranca de uma vez. */
    arranqueEm: 10,
    arranqueEmSegundos: 0.35,
    /** Prende um segundo objeto grande a até este tanto do primeiro. */
    parEm: 20,
    parEmMetros: 5,
  },
  hose: {
    /** A partir daqui o jato se vê aberto em leque. */
    lequeEm: 5,
    /** A largura do risco no lodo. */
    linhaEmMetros: [
      [1, 0.4],
      [5, 1],
      // No 20, a largura do Escovão nível 5.
      [20, FERRAMENTAS_DO_CHAO[4]?.larguraEmMetros ?? 1],
    ] as PorNivel,
    /** O que está a até este tanto de onde a água bate também se molha. */
    respingoEmMetros: [
      [1, 0.7],
      [5, 1.1],
      [10, 2.4],
    ] as PorNivel,
    /** A partir daqui, os montes em volta são lavados junto. */
    emVoltaEm: 10,
    /** Lavando um monte, o lodo em volta dele sai junto, nesta largura. */
    chaoEm: 15,
    chaoEmMetros: 2.6,
  },
  grabber: {
    /** A abertura, para cada lado, em que o solto conta como sob a mira. */
    miraEmGraus: 14,
    /** Também recolhe o que está atrás da pessoa. */
    atrasEm: 15,
    atrasEmMetros: 2,
    /** Mirar um monte de garrafas já o esvazia, sem segurar. */
    vazioEm: 20,
    vazioPorSegundo: 8,
  },
  axe: {
    /** Cada golpe derruba no mínimo esta parte do monte de madeira. */
    parteDoMonte: [
      [15, 0.5],
      [20, 1],
    ] as PorNivel,
  },
  sledgehammer: {
    /** O golpe abre uma rachadura em linha, para a frente. */
    rachaduraEm: 20,
    rachaduraEmMetros: 4,
    meiaRachaduraEmMetros: 0.5,
  },
  scrubber: {
    /** Correndo, a limpeza rende só esta parte; do nível 20 em diante rende inteira. */
    corridaLivreEm: 20,
    parteDaForcaDaCorrida: 0.6,
    /** Limpando, a faixa cresce sozinha para os dois lados. */
    espalhamentoEm: 15,
    espalhamentoEmMetros: 0.3,
    espalhamentoEmSegundos: 0.5,
  },
} as const;

/** O anel no cabo diz o nível de longe (D7). `cell` é o quadradinho da cor em `art/geradores/comum/palette.json`. */
export const ANEIS_DO_NIVEL = {
  marcas: [
    { nivel: 5, celula: 22 },
    { nivel: 10, celula: 16 },
    { nivel: 15, celula: 19 },
    { nivel: 20, celula: 14 },
  ],
  colunasDaPaleta: 16,
  /** Em que altura do modelo, em metros da base. */
  alturaEmMetros: {
    rake: 0.62,
    grabber: 0.55,
    shovel: 0.55,
    hook: 0.62,
    hose: 0.62,
    axe: 0.42,
    sledgehammer: 0.42,
  } as Partial<Record<string, number>>,
  /** Na máquina do Escovão, no guidão. Ela aparece achatada: por isso o anel é grosso. */
  barraDaMaquina: { center: [0, 1.05, 0.6], raioEmMetros: 0.07, comprimentoEmMetros: 0.2 },
  /** Mais largo que o cabo, e a grossura da cinta. */
  fatorDoRaio: 1.5,
  raioMinimoEmMetros: 0.024,
  faixaEmMetros: 0.08,
  lados: 14,
} as const;

import type { ModelName } from '#configuracao/cena/modelos';
import type { ToolId } from '#configuracao/ferramentas/comum/ferramentas';

/** O que se vê na mão: as ferramentas do jogo e a vassoura, que só aparece ao esfregar. */
export type ToolViewId =
  ToolId | 'broom' | 'grabber' | 'rake' | 'blower' | 'axe' | 'sledgehammer' | 'crowbar';

/** Posição, tempos e força do movimento de cada ferramenta. */
export interface ToolFeel {
  model: ModelName;
  /** Posição em relação aos olhos: direita, cima, frente negativa. */
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  scale: number;
  /** Giro em volta do cabo: aponta para o alvo o lado que bate. */
  rollRadians?: number;
  pull: { seconds: number; reachMeters: number; dipMeters: number; tiltRadians: number };
  /** Com o botão segurado a ferramenta vai para esta posição, neste tempo. */
  hold?: {
    position: readonly [number, number, number];
    rotation: readonly [number, number, number];
    seconds: number;
  };
  /** Só esta parte do modelo aparece em primeira pessoa. */
  part?: string;
  /** Efeito que dura enquanto o botão está segurado. */
  continuous?: {
    kind: 'water' | 'air';
    /** Onde o bocal aparece, em relação aos olhos. */
    mouth: readonly [number, number, number];
    vibrationMeters: number;
  };
}

const HAND: ToolFeel = {
  model: 'hand',
  position: [0.24, -0.24, -0.55],
  rotation: [0.25, 0.3, 0],
  scale: 1,
  pull: { seconds: 0.2, reachMeters: 0.14, dipMeters: 0.04, tiltRadians: 0 },
};
const SHOVEL: ToolFeel = {
  model: 'shovel',
  // A origem é a lâmina: ela vai longe, e o cabo vem na direção da pessoa.
  position: [0.294, -0.16, -1.162],
  rotation: [1.564, 0.003, 0.003],
  scale: 0.95,
  // Enfia, abaixa e levanta a carga.
  pull: { seconds: 0.34, reachMeters: 0.16, dipMeters: 0.1, tiltRadians: 0.28 },
};
const HOOK: ToolFeel = {
  model: 'hook',
  position: [0.309, -0.168, -1.221],
  rotation: [1.554, 0.021, 0.022],
  scale: 0.95,
  // Crava na frente e puxa para trás.
  pull: { seconds: 0.45, reachMeters: 0.32, dipMeters: 0.08, tiltRadians: 0.22 },
};

const AXE: ToolFeel = {
  model: 'axe',
  position: [0.244, -0.133, -0.965],
  rotation: [1.604, -0.09, -0.087],
  scale: 0.95,
  // No modelo o fio aponta para a direita; aqui ele desce, um pouco virado para o centro da tela.
  rollRadians: -1.95,
  // Levanta e racha o que está na frente.
  pull: { seconds: 0.6, reachMeters: 0.3, dipMeters: 0.14, tiltRadians: 0.5 },
};
const SLEDGEHAMMER: ToolFeel = {
  model: 'sledgehammer',
  position: [0.246, -0.133, -0.971],
  rotation: [1.603, -0.086, -0.083],
  scale: 0.95,
  // No modelo as faces ficam de lado; aqui a que bate olha para baixo.
  rollRadians: -1.95,
  // Mais lenta e mais pesada que o machado.
  pull: { seconds: 0.85, reachMeters: 0.34, dipMeters: 0.18, tiltRadians: 0.6 },
};
const CROWBAR: ToolFeel = {
  model: 'crowbar',
  position: [0.253, -0.138, -1.002],
  rotation: [1.596, -0.067, -0.065],
  scale: 0.95,
  // Enfia a ponta e faz força para o lado, sem parar enquanto o E está segurado.
  pull: { seconds: 0.5, reachMeters: 0.18, dipMeters: 0.04, tiltRadians: 0.3 },
};

const HOSE: ToolFeel = {
  model: 'hose',
  // A origem é o bico: ele vai longe e a mangueira vem na direção da pessoa.
  position: [0.238, -0.129, -0.941],
  rotation: [1.609, -0.107, -0.103],
  scale: 0.95,
  pull: { seconds: 0.2, reachMeters: 0.05, dipMeters: 0, tiltRadians: -0.08 },
  continuous: { kind: 'water', mouth: [0.4, -0.23, -1.05], vibrationMeters: 0.006 },
};
const BROOM: ToolFeel = {
  model: 'broom',
  // A origem são as cerdas: elas vão longe e o cabo vem na direção da pessoa.
  position: [0.3, -0.42, -1.15],
  rotation: [1.25, 0.2, 0],
  scale: 0.9,
  // Vai e volta, esfregando.
  pull: { seconds: 0.3, reachMeters: 0.2, dipMeters: 0.03, tiltRadians: 0.12 },
};
const GRABBER: ToolFeel = {
  model: 'grabber',
  position: [0.297, -0.161, -1.174],
  rotation: [1.562, 0.007, 0.007],
  scale: 0.95,
  // Estica o braço e fecha a garra.
  pull: { seconds: 0.25, reachMeters: 0.2, dipMeters: 0.04, tiltRadians: 0.12 },
};
const RAKE: ToolFeel = {
  model: 'rake',
  position: [0.335, -0.182, -1.326],
  rotation: [1.538, 0.047, 0.048],
  scale: 0.95,
  // Puxa para trás, juntando.
  pull: { seconds: 0.3, reachMeters: 0.22, dipMeters: 0.05, tiltRadians: 0.1 },
  // Juntando, os dentes ficam no chão.
  hold: { position: [0.209, -0.314, -1.316], rotation: [1.422, -0.049, -0.057], seconds: 0.12 },
};
const BLOWER: ToolFeel = {
  model: 'leaf-blower',
  position: [0.3, -0.45, -1.0],
  rotation: [1.35, 0.22, 0],
  scale: 0.9,
  pull: { seconds: 0.2, reachMeters: 0.03, dipMeters: 0, tiltRadians: -0.05 },
  continuous: { kind: 'air', mouth: [0.36, -0.5, -1.25], vibrationMeters: 0.008 },
};
const SUCTION: ToolFeel = {
  model: 'suction',
  // O motor fica nas costas: na tela só aparece o bocal.
  part: 'nozzle',
  position: [0.34, -0.4, -1.15],
  rotation: [1.3, 0.22, 0],
  scale: 0.62,
  pull: { seconds: 0.25, reachMeters: 0.09, dipMeters: 0.02, tiltRadians: 0.1 },
  continuous: { kind: 'air', mouth: [0.42, -0.5, -1.15], vibrationMeters: 0.01 },
};

export const TOOL_FEEL: Record<ToolViewId, ToolFeel> = {
  broom: BROOM,
  grabber: GRABBER,
  rake: RAKE,
  blower: BLOWER,
  hand: HAND,
  shovel: SHOVEL,
  hook: HOOK,
  hose: HOSE,
  suction: SUCTION,
  axe: AXE,
  sledgehammer: SLEDGEHAMMER,
  crowbar: CROWBAR,
};

export const JET = {
  radiusMeters: 0.07,
  /** Do nível 5 em diante o jato abre em leque: a boca fica desta altura e a ponta, da largura do risco. */
  fanHeightMeters: 0.06,
  spraySeconds: 0.08,
  aroundDrops: 8,
  perDrop: 2,
  spray: {
    color: 0xcdeaf5,
    shape: [0.6, 0.9, 0.6],
    gravityScale: 1.2,
    tumbleRadiansPerSecond: 0,
  },
} as const;

export const STREAM = {
  pieces: 20,
  seconds: 0.45,
  turns: 2,
  radiusMeters: 0.45,
  pieceMeters: 0.11,
} as const;

export const TOOL_VIEW = {
  fovDegrees: 55,
  /** A mão e as ferramentas ocupam 62% do tamanho de antes. */
  sizeFactor: 0.62,
  /** Troca: na primeira metade a antiga desce, na segunda a nova sobe. */
  swapSeconds: 0.25,
  swapDropMeters: 0.7,
  /** Com Velocidade alta, o movimento encurta para caber entre duas puxadas. */
  maxPullShare: 0.85,
} as const;

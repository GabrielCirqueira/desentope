import type { ModelName } from './models';
import type { ToolId } from './tools';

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
  pull: { seconds: number; reachMeters: number; dipMeters: number; tiltRadians: number };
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
  position: [0.3, -0.36, -1.2],
  rotation: [1.32, 0.22, 0],
  scale: 0.9,
  // Enfia, abaixa e levanta a carga.
  pull: { seconds: 0.34, reachMeters: 0.16, dipMeters: 0.1, tiltRadians: 0.28 },
};
const HOOK: ToolFeel = {
  model: 'hook',
  position: [0.3, -0.34, -1.3],
  rotation: [1.3, 0.2, 0],
  scale: 0.9,
  // Crava na frente e puxa para trás.
  pull: { seconds: 0.45, reachMeters: 0.32, dipMeters: 0.08, tiltRadians: 0.22 },
};

const AXE: ToolFeel = {
  model: 'axe',
  position: [0.3, -0.36, -1.15],
  rotation: [1.3, 0.2, 0],
  scale: 0.9,
  // Levanta e racha o que está na frente.
  pull: { seconds: 0.6, reachMeters: 0.3, dipMeters: 0.14, tiltRadians: 0.5 },
};
const SLEDGEHAMMER: ToolFeel = {
  model: 'sledgehammer',
  position: [0.3, -0.38, -1.2],
  rotation: [1.3, 0.2, 0],
  scale: 0.85,
  // Mais lenta e mais pesada que o machado.
  pull: { seconds: 0.85, reachMeters: 0.34, dipMeters: 0.18, tiltRadians: 0.6 },
};
const CROWBAR: ToolFeel = {
  model: 'crowbar',
  position: [0.28, -0.34, -1.0],
  rotation: [1.3, 0.2, 0],
  scale: 0.9,
  // Enfia a ponta e faz força para o lado, sem parar enquanto o E está segurado.
  pull: { seconds: 0.5, reachMeters: 0.18, dipMeters: 0.04, tiltRadians: 0.3 },
};

const HOSE: ToolFeel = {
  model: 'hose',
  // A origem é o bico: ele vai longe e a mangueira vem na direção da pessoa.
  position: [0.24, -0.3, -1.05],
  rotation: [1.35, 0.22, 0],
  scale: 0.8,
  pull: { seconds: 0.2, reachMeters: 0.05, dipMeters: 0, tiltRadians: -0.08 },
  continuous: { kind: 'water', mouth: [0.34, -0.42, -1.05], vibrationMeters: 0.006 },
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
  position: [0.3, -0.38, -1.2],
  rotation: [1.3, 0.2, 0],
  scale: 0.9,
  // Estica o braço e fecha a garra.
  pull: { seconds: 0.25, reachMeters: 0.2, dipMeters: 0.04, tiltRadians: 0.12 },
};
const RAKE: ToolFeel = {
  model: 'rake',
  position: [0.3, -0.42, -1.2],
  rotation: [1.25, 0.2, 0],
  scale: 0.85,
  // Puxa para trás, juntando.
  pull: { seconds: 0.3, reachMeters: 0.22, dipMeters: 0.05, tiltRadians: 0.1 },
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
  spraySeconds: 0.08,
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
  /** Troca: a antiga desce e a nova sobe, brilhando. */
  swapSeconds: 0.8,
  /** Trocar de ferramenta por mudar de alvo é rápido: a pessoa olha e já faz. */
  quickSwapSeconds: 0.2,
  swapDropMeters: 0.7,
  swapGlow: 2.5,
  /** Com Velocidade alta, o movimento encurta para caber entre duas puxadas. */
  maxPullShare: 0.85,
} as const;

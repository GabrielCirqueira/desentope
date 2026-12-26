// A ferramenta de chão: cresce com o nível de Tamanho. A cabeça fica à frente da pessoa e apaga
// uma faixa da largura dela (tópicos 86 e 91).

import { LATE_SIZE, UPGRADES } from '#configuracao/comercio/melhorias';

export type FloorToolKind = 'brush' | 'broom' | 'mop' | 'squeegee' | 'washer' | 'machine';

/** A ferramenta de cada nível de Tamanho; do 9 em diante é sempre a máquina. */
const KINDS: readonly FloorToolKind[] = [
  'brush',
  'broom',
  'broom',
  'mop',
  'mop',
  'squeegee',
  'squeegee',
  'washer',
  'washer',
  'machine',
];
const { baseValue, effectPerLevel } = UPGRADES.size;

export interface FloorTool {
  kind: FloorToolKind;
  widthMeters: number;
  /** O quanto limpa mais fundo que a força da pessoa. */
  strengthFactor: number;
  /** Esfrega de um lado para o outro; os outros empurram reto. */
  scrubs: boolean;
}

/** O modelo de cada tipo e a largura da cabeça dele, em metros, antes de alargar. */
export const FLOOR_MODELS = {
  brush: { model: 'hand-brush', widthMeters: 0.55 },
  broom: { model: 'push-broom', widthMeters: 0.72 },
  mop: { model: 'mop', widthMeters: 1.01 },
  squeegee: { model: 'squeegee', widthMeters: 1.62 },
  washer: { model: 'floor-scrubber', widthMeters: 2.48 },
  machine: { model: 'mega-scrubber', widthMeters: 3.81 },
} as const;

/** Quantos níveis além do último tipo. */
const lateOf = (level: number): number => Math.max(0, level - LATE_SIZE.afterLevel);

const LEVELS = Array.from({ length: UPGRADES.size.maxLevel + 1 }, (_, level) => ({
  level,
  kind: KINDS[Math.min(level, KINDS.length - 1)] ?? 'machine',
}));

export const FLOOR_TOOLS: readonly FloorTool[] = LEVELS.map(({ kind, level }) => ({
  kind,
  widthMeters:
    baseValue *
    (1 + effectPerLevel) ** (level - lateOf(level)) *
    (1 + LATE_SIZE.effectPerLevel) ** lateOf(level),
  strengthFactor: 1 + LATE_SIZE.strengthPerLevel * lateOf(level),
  scrubs: kind === 'brush' || kind === 'broom' || kind === 'mop',
}));

export const FLOOR_TOOL = {
  /** A cabeça fica entre estas distâncias à frente, conforme a altura do olhar. */
  nearMeters: 1.3,
  farMeters: 2.6,
  /**
   * A gigante fica mais longe, para caber na vista, e a pessoa sobe um pouco. Ela nunca cobre a
   * mira: baixou o olhar, vem para perto o bastante para o alto dela ficar abaixo do centro.
   */
  giant: {
    nearMeters: 1.1,
    farMeters: 3.2,
    eyeLiftMeters: 0.1,
    /** O corpo é achatado nesta parte e quase não sai do chão: o alto fica a esta altura. */
    liftMeters: 0.06,
    heightShare: 0.35,
    topMeters: 0.6,
    /** Do meio até a borda da frente. */
    frontMeters: 0.63,
    /** A folga entre o alto dela e a mira. */
    clearRadians: 0.15,
  },
  eyeHeightMeters: 1.6,
  scrubRadiansPerSecond: 9,
  scrubMeters: 0.16,
  /** Lodo que paga: por m² vezes a resistência da zona, mais um bônus por área. */
  moneyPerResistanceMeter: 0.202,
  areaBonus: 0.06,
  /** Resistência de cada zona (as 8 áreas e o resto), para o pagamento. */
  zoneResistance: [8, 15, 27, 48, 88, 161, 294, 535, 4],
} as const;

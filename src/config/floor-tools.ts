// A ferramenta de chão: cresce com o nível de Tamanho. A cabeça fica à frente da pessoa e apaga
// uma faixa da largura dela (tópicos 86 e 91).

import { UPGRADES } from './upgrades';

export type FloorToolKind = 'brush' | 'broom' | 'mop' | 'squeegee' | 'washer' | 'machine';

/** A ferramenta de cada nível de Tamanho, do 0 ao 9. */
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
  /** Esfrega de um lado para o outro; os outros empurram reto. */
  scrubs: boolean;
}

export const FLOOR_TOOLS: readonly FloorTool[] = KINDS.map((kind, level) => ({
  kind,
  widthMeters: baseValue * (1 + effectPerLevel) ** level,
  scrubs: kind === 'brush' || kind === 'broom' || kind === 'mop',
}));

export const FLOOR_TOOL = {
  /** A cabeça fica entre estas distâncias à frente, conforme a altura do olhar. */
  nearMeters: 1.3,
  farMeters: 2.6,
  eyeHeightMeters: 1.6,
  scrubRadiansPerSecond: 9,
  scrubMeters: 0.16,
  /** Lodo que paga: por m² vezes a resistência da zona, mais um bônus por área. */
  moneyPerResistanceMeter: 0.24,
  areaBonus: 0.06,
  /** Resistência de cada zona (as 8 áreas e o resto), para o pagamento. */
  zoneResistance: [8, 15, 27, 48, 88, 161, 294, 535, 4],
} as const;

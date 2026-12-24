// A ferramenta de chão: cresce com o nível de Tamanho. A cabeça fica à frente da pessoa e apaga
// uma faixa da largura dela (tópicos 86 e 91).

export type FloorToolKind = 'brush' | 'broom' | 'mop' | 'squeegee' | 'washer' | 'machine';

/** Do nível 0 ao 9: +24% de largura por nível, a partir de 55 cm. */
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
const BASE_WIDTH_METERS = 0.55;
const WIDTH_PER_LEVEL = 1.24;

export interface FloorTool {
  kind: FloorToolKind;
  widthMeters: number;
  /** Esfrega de um lado para o outro; os outros empurram reto. */
  scrubs: boolean;
}

export const FLOOR_TOOLS: readonly FloorTool[] = KINDS.map((kind, level) => ({
  kind,
  widthMeters: BASE_WIDTH_METERS * WIDTH_PER_LEVEL ** level,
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
  moneyPerResistanceMeter: 0.13,
  areaBonus: 0.06,
  /** Resistência de cada zona (as 8 áreas e o resto), para o pagamento. */
  zoneResistance: [8, 15, 27, 48, 88, 161, 294, 535, 4],
} as const;

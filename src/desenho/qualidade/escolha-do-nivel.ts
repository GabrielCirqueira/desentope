import { QUALITY_LEVELS, type QualityLevel } from '#configuracao/qualidade/niveis';

/** Qual nível usar: o que a pessoa escolheu, ou, no automático, pelo nome da placa. */
export function resolveLevel(choice: string, softwareRenderer: boolean): QualityLevel {
  const chosen = QUALITY_LEVELS.find((level) => level === choice);
  if (chosen) return chosen;
  return softwareRenderer ? 'light' : 'normal';
}

/** O nível logo abaixo, ou null se já é o mais baixo. */
export function lowerLevel(level: QualityLevel): QualityLevel | null {
  return QUALITY_LEVELS[QUALITY_LEVELS.indexOf(level) - 1] ?? null;
}

// Quando uma área está quase limpa (tópico 75). Só o localizador por enquanto.
export const LOCATOR = {
  /** Com tantas peças ou menos na área, as que faltam ganham um feixe de luz. */
  piecesLeftAtMost: 10,
  maxBeams: 40,
  radiusMeters: 0.06,
  heightMeters: 14,
  color: 0xfff0a0,
  opacity: 0.55,
  /** Quantas vezes por segundo a lista de feixes é refeita. */
  refreshPerSecond: 4,
} as const;

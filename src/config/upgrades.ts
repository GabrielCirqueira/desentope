// As 4 melhorias. O efeito é composto a cada nível: valor × (1 + effectPerLevel) ^ nível.
// O preço do próximo nível é baseCost × costGrowth ^ nível atual.
export interface Upgrade {
  maxLevel: number;
  baseValue: number;
  effectPerLevel: number;
  baseCost: number;
  costGrowth: number;
}

export const UPGRADES = {
  /** Largura da ferramenta de chão, em metros. */
  size: { maxLevel: 9, baseValue: 0.55, effectPerLevel: 0.24, baseCost: 10, costGrowth: 2.55 },
  /** Quanto o lodo cede e o dano por puxada. */
  strength: { maxLevel: 18, baseValue: 2, effectPerLevel: 0.35, baseCost: 8, costGrowth: 1.86 },
  /** Puxadas por segundo. */
  speed: { maxLevel: 8, baseValue: 1.6, effectPerLevel: 0.09, baseCost: 16, costGrowth: 2.75 },
  /** Peças que cabem na mochila. */
  backpack: { maxLevel: 10, baseValue: 20, effectPerLevel: 0.25, baseCost: 25, costGrowth: 1.85 },
} as const satisfies Record<string, Upgrade>;

/** A Velocidade também apressa o passo, este tanto por nível. */
export const WALK_PER_SPEED_LEVEL = 0.045;

export type UpgradeId = keyof typeof UPGRADES;
export type UpgradeLevels = Record<UpgradeId, number>;

/** A ordem dos cartões: as teclas 1 a 4. */
export const UPGRADE_IDS: readonly UpgradeId[] = ['size', 'strength', 'speed', 'backpack'];

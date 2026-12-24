// As 6 melhorias. O efeito é composto a cada nível: valor × (1 + effectPerLevel) ^ nível.
// O preço do próximo nível é baseCost × costGrowth ^ nível atual.
export interface Upgrade {
  maxLevel: number;
  baseValue: number;
  effectPerLevel: number;
  baseCost: number;
  costGrowth: number;
}

export const UPGRADES = {
  /** Dano por puxada. */
  strength: { maxLevel: 20, baseValue: 2, effectPerLevel: 0.35, baseCost: 16, costGrowth: 1.84 },
  /** Puxadas por segundo. */
  speed: { maxLevel: 10, baseValue: 1.6, effectPerLevel: 0.09, baseCost: 35, costGrowth: 2.28 },
  /** Peças que cabem na mochila. */
  backpack: { maxLevel: 15, baseValue: 10, effectPerLevel: 0.32, baseCost: 26, costGrowth: 1.95 },
  /** Multiplicador do valor de venda. */
  price: { maxLevel: 10, baseValue: 1, effectPerLevel: 0.1, baseCost: 54, costGrowth: 2.28 },
  /** Segundos por viagem até a coleta. */
  boots: { maxLevel: 5, baseValue: 14, effectPerLevel: -0.12, baseCost: 65, costGrowth: 3.04 },
  /** Raio de catar, em metros. O ganho por nível é fixo (`REACH` em `loose.ts`), não composto. */
  reach: { maxLevel: 6, baseValue: 0.5, effectPerLevel: 0, baseCost: 30, costGrowth: 2.6 },
} as const satisfies Record<string, Upgrade>;

export type UpgradeId = keyof typeof UPGRADES;
export type UpgradeLevels = Record<UpgradeId, number>;

export const UPGRADE_IDS: readonly UpgradeId[] = [
  'strength',
  'speed',
  'backpack',
  'price',
  'boots',
  'reach',
];

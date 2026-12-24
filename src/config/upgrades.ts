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
  strength: { maxLevel: 20, baseValue: 2, effectPerLevel: 0.35, baseCost: 10, costGrowth: 1.848 },
  /** Puxadas por segundo. */
  speed: { maxLevel: 10, baseValue: 1.6, effectPerLevel: 0.09, baseCost: 24, costGrowth: 2.25 },
  /** Peças que cabem na mochila. */
  backpack: { maxLevel: 15, baseValue: 10, effectPerLevel: 0.32, baseCost: 19, costGrowth: 1.92 },
  /** Multiplicador do valor de venda. */
  price: { maxLevel: 10, baseValue: 1, effectPerLevel: 0.1, baseCost: 38, costGrowth: 2.25 },
  /** Segundos por viagem até a coleta. */
  boots: { maxLevel: 5, baseValue: 14, effectPerLevel: -0.12, baseCost: 46, costGrowth: 3.0 },
  /** Raio de catar, em metros. O ganho por nível é fixo (`REACH` em `loose.ts`), não composto. */
  reach: { maxLevel: 6, baseValue: 0.5, effectPerLevel: 0, baseCost: 22, costGrowth: 2.57 },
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

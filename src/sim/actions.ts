import type { UpgradeId } from '../config/upgrades';

/** `pull` presente num passo significa botão segurado. */
export type Action =
  { type: 'pull' } | { type: 'sell' } | { type: 'buyUpgrade'; upgrade: UpgradeId };

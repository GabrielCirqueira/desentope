import { UPGRADES, type UpgradeId } from '../../config/upgrades';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { getStats, type Stats } from '../../sim/stats';
import { getUpgradeCost } from '../../sim/upgrades';
import { formatDecimal, formatMoney } from '../format';

export interface CardModel {
  status: 'available' | 'expensive' | 'maxed';
  level: string;
  effect: string;
  action: string;
}

const EFFECTS: Record<UpgradeId, (stats: Stats) => string> = {
  strength: (stats) => formatDecimal(stats.strength),
  speed: (stats) => formatDecimal(stats.pullsPerSecond),
  backpack: (stats) => String(stats.capacity),
  price: (stats) => `×${formatDecimal(stats.priceMultiplier)}`,
  boots: (stats) => formatDecimal(stats.tripSeconds),
  reach: (stats) => formatDecimal(stats.reachMeters),
};

function effectText(state: GameState, id: UpgradeId, maxed: boolean): string {
  const format = EFFECTS[id];
  const now = format(getStats(state.levels));
  if (maxed) return t(`upgrade.${id}.now`, { now });
  const levels = { ...state.levels, [id]: state.levels[id] + 1 };
  return t(`upgrade.${id}.change`, { now, next: format(getStats(levels)) });
}

/** O que o cartão mostra. A conta é toda das regras. */
export function getCardModel(state: GameState, id: UpgradeId): CardModel {
  const level = state.levels[id];
  const { maxLevel } = UPGRADES[id];
  const levelText = t('shop.level', { level, max: maxLevel });
  const effect = effectText(state, id, level >= maxLevel);
  if (level >= maxLevel) {
    return { status: 'maxed', level: levelText, effect, action: t('shop.max') };
  }
  const cost = getUpgradeCost(id, level);
  if (state.money < cost) {
    const action = t('shop.missing', { value: formatMoney(cost - state.money) });
    return { status: 'expensive', level: levelText, effect, action };
  }
  const action = t('shop.buy', { value: formatMoney(cost) });
  return { status: 'available', level: levelText, effect, action };
}

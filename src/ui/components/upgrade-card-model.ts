import { FLOOR_TOOLS } from '../../config/floor-tools';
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
  /** Só no Tamanho: as larguras de antes e depois, de 0 a 1 da maior. */
  bars: readonly [number, number] | null;
}

const EFFECTS: Record<UpgradeId, (stats: Stats, level: number) => string> = {
  size: (_stats, level) => formatDecimal(FLOOR_TOOLS[level]?.widthMeters ?? 0),
  strength: (stats) => formatDecimal(stats.strength),
  speed: (stats) => formatDecimal(stats.pullsPerSecond),
  backpack: (stats) => String(stats.capacity),
};

function effectText(state: GameState, id: UpgradeId, maxed: boolean): string {
  const format = EFFECTS[id];
  const now = format(getStats(state.levels), state.levels[id]);
  if (maxed) return t(`upgrade.${id}.now`, { now });
  const levels = { ...state.levels, [id]: state.levels[id] + 1 };
  return t(`upgrade.${id}.change`, { now, next: format(getStats(levels), levels[id]) });
}

function sizeBars(level: number, maxLevel: number): [number, number] {
  const widest = FLOOR_TOOLS[maxLevel]?.widthMeters ?? 1;
  const share = (at: number) => (FLOOR_TOOLS[Math.min(at, maxLevel)]?.widthMeters ?? 0) / widest;
  return [share(level), share(level + 1)];
}

/** O que o cartão mostra. A conta é toda das regras. */
export function getCardModel(state: GameState, id: UpgradeId): CardModel {
  const level = state.levels[id];
  const { maxLevel } = UPGRADES[id];
  const levelText = t('shop.level', { level, max: maxLevel });
  const effect = effectText(state, id, level >= maxLevel);
  const bars = id === 'size' ? sizeBars(level, maxLevel) : null;
  if (level >= maxLevel) {
    return { status: 'maxed', level: levelText, effect, bars, action: t('shop.max') };
  }
  const cost = getUpgradeCost(id, level);
  if (state.money < cost) {
    const action = t('shop.missing', { value: formatMoney(cost - state.money) });
    return { status: 'expensive', level: levelText, effect, bars, action };
  }
  const action = t('shop.buy', { value: formatMoney(cost) });
  return { status: 'available', level: levelText, effect, bars, action };
}

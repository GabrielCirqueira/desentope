import type { UpgradeId } from '#configuracao/comercio/melhorias';
import { FLOOR_TOOLS } from '#configuracao/lodo/escovoes';
import { formatMoney } from '#interface/pecas/formatar';
import { getUpgradeCost, upgradeCap } from '#regras/comercio/melhorias';
import { getStats, type Stats } from '#regras/comercio/numeros-das-melhorias';
import type { GameState } from '#regras/partida/estado';
import { t } from '../../locales/index';

export interface CardModel {
  status: 'available' | 'expensive' | 'maxed';
  level: number;
  maxLevel: number;
  /** O nome da ferramenta, só no Tamanho. */
  tool: string;
  /** O antes e o depois do cartão rápido; no máximo, só o que vale agora. */
  change: readonly [string] | readonly [string, string];
  /** A frase do cartão da banca. */
  description: string;
  action: string;
}

const meters = (level: number): string =>
  t('card.meters', {
    value: (FLOOR_TOOLS[level]?.widthMeters ?? 0).toFixed(2).replace('.', ','),
  });

const VALUES: Record<UpgradeId, (stats: Stats, level: number) => string> = {
  size: (_stats, level) => meters(level),
  strength: () => '',
  speed: (stats) =>
    t('card.speed', { value: stats.walkMetersPerSecond.toFixed(1).replace('.', ',') }),
  backpack: (stats) => String(stats.capacity),
};

/** O que vale agora e, se ainda sobe, o que passa a valer. */
function values(state: GameState, id: UpgradeId, maxed: boolean): CardModel['change'] {
  const format = VALUES[id];
  const now = format(getStats(state.levels), state.levels[id]);
  if (maxed) return [now];
  const levels = { ...state.levels, [id]: state.levels[id] + 1 };
  return [now, format(getStats(levels), levels[id])];
}

function texts(id: UpgradeId, [now, next]: CardModel['change']) {
  if (id === 'strength') {
    const text = t('card.strength');
    return { change: [text] as const, description: text };
  }
  if (id === 'speed') {
    const change = next === undefined ? ([now] as const) : ([now, next] as const);
    return { change, description: t('card.speedText') };
  }
  if (next === undefined) {
    const text = t(`card.${id}.now`, { now });
    return { change: [id === 'size' ? now : text] as const, description: text };
  }
  const change =
    id === 'size' ? ([now, next] as const) : ([now, t('card.pieces', { value: next })] as const);
  return { change, description: t(`card.${id}.change`, { now, next }) };
}

/** O que o cartão mostra. A conta é toda das regras. */
export function getCardModel(state: GameState, id: UpgradeId): CardModel {
  const level = state.levels[id];
  const maxLevel = upgradeCap(state, id);
  const maxed = level >= maxLevel;
  const kind = FLOOR_TOOLS[Math.min(level, FLOOR_TOOLS.length - 1)]?.kind;
  const tool = id === 'size' && kind ? t(`floorTool.${kind}`) : '';
  const base = { level, maxLevel, tool, ...texts(id, values(state, id, maxed)) };
  if (maxed) return { ...base, status: 'maxed', action: t('shop.max') };
  const cost = getUpgradeCost(id, level);
  if (state.money < cost) {
    const action = t('shop.missing', { value: formatMoney(cost - state.money) });
    return { ...base, status: 'expensive', action };
  }
  return { ...base, status: 'available', action: t('shop.buy', { value: formatMoney(cost) }) };
}

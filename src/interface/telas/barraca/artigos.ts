// O que a barraca vende: as 8 ferramentas e as 3 melhorias da pessoa, com o número de agora e o do
// nível seguinte. A conta é toda das regras; aqui ela só vira texto.

import type { UpgradeId } from '#configuracao/comercio/melhorias';
import { TOOLBAR, TOOLBAR_SLOTS } from '#configuracao/ferramentas/comum/barra';
import {
  type GariToolId,
  TOOL_LEVEL_CAPS,
  TOOL_LEVELS,
} from '#configuracao/ferramentas/comum/ferramentas';
import { FLOOR_MODELS, FLOOR_TOOLS } from '#configuracao/lodo/escovoes';
import { UPGRADE_PICTURES } from '#interface/painel/bolso/proximas-melhorias';
import { getUpgradeCost, upgradeCap } from '#regras/comercio/melhorias';
import { getStats, type Stats } from '#regras/comercio/numeros-das-melhorias';
import { levelPower, reachAt } from '#regras/ferramentas/comum/gestos';
import { getToolCost, toolLevelCap } from '#regras/ferramentas/comum/posse-e-troca';
import { rakeLimitAt } from '#regras/ferramentas/rastelo/rastelo';
import type { GameState } from '#regras/partida/estado';
import { perkFactors } from '#regras/reabertura/vantagens-das-lojas';
import { type TextKey, t } from '../../../locales/index';

/** O Escovão sobe pela melhoria de Tamanho; as outras ferramentas têm nível próprio. */
export type ItemId = GariToolId | Exclude<UpgradeId, 'size'>;

export interface ShopItem {
  id: ItemId;
  name: string;
  picture: string;
  owned: boolean;
  level: number;
  maxLevel: number;
  /** Nulo no nível máximo de agora. */
  cost: number | null;
  now: string;
  /** Nulo se não há nível seguinte ou se a pessoa ainda não tem a ferramenta. */
  next: string | null;
  /** O que muda no próximo marco, se houver. */
  milestone: string | null;
  /** No limite de agora: qual rua abre mais níveis, ou nível máximo. */
  limit: string;
}

export const TOOL_ITEMS: readonly GariToolId[] = TOOLBAR_SLOTS.map((slot) => slot.tool);
export const PERSON_ITEMS = ['strength', 'speed', 'backpack'] as const;

const isTool = (id: ItemId): id is GariToolId => (TOOL_ITEMS as readonly ItemId[]).includes(id);

const decimal = (value: number, places: number): string =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: places });
const meters = (value: number): string => t('card.meters', { value: decimal(value, 2) });
const power = (tool: GariToolId, level: number): string =>
  t('stall.percent', { value: Math.round(levelPower(tool, level) * 100) });

/** O número que cada ferramenta mostra, pelo nível dela. */
const TOOL_VALUE: Partial<Record<GariToolId, (level: number) => string>> = {
  scrubber: (level) => meters(FLOOR_TOOLS[level - 1]?.widthMeters ?? 0),
  rake: (level) => t('stall.leaves', { value: rakeLimitAt(level) }),
  grabber: (level) => meters(reachAt('grabber', level)),
  shovel: (level) => power('shovel', level),
  hook: (level) => meters(reachAt('hook', level)),
  hose: (level) => meters(reachAt('hose', level)),
  axe: (level) => power('axe', level),
  sledgehammer: (level) => power('sledgehammer', level),
};

const PERSON_VALUE: Record<(typeof PERSON_ITEMS)[number], (stats: Stats) => string> = {
  strength: (stats) => decimal(stats.strength, 1),
  speed: (stats) => t('card.speed', { value: decimal(stats.walkMetersPerSecond, 2) }),
  backpack: (stats) => t('stall.pieces', { value: decimal(stats.capacity, 0) }),
};

/** Sem preço: no limite de agora diz qual rua abre mais níveis; no máximo de tudo diz máx. */
function limitText(state: GameState, more: boolean): string {
  if (!more) return t('shop.max');
  return t(state.regionsOpen.includes('market') ? 'shop.openPark' : 'shop.openMarket');
}

/** O próximo tipo de Escovão, e a partir de que nível. */
function nextFloor(level: number): string | null {
  const now = FLOOR_TOOLS[level - 1]?.kind;
  const at = FLOOR_TOOLS.findIndex((tool, index) => index >= level && tool.kind !== now);
  const kind = FLOOR_TOOLS[at]?.kind;
  if (at < 0 || !kind) return null;
  return t('stall.nextFloor', { level: at + 1, tool: t(`floorTool.${kind}`) });
}

function toolMilestone(tool: GariToolId, level: number): string | null {
  const mark = TOOL_LEVELS.milestones.find((candidate) => {
    const known = candidate > 10 || !['axe', 'sledgehammer', 'scrubber'].includes(tool);
    return candidate > level && known;
  });
  return mark ? t(`toolMilestone.${tool}.${mark}` as TextKey) : null;
}

function scrubberItem(state: GameState): ShopItem {
  const level = state.levels.size + 1;
  const maxLevel = upgradeCap(state, 'size') + 1;
  const kind = FLOOR_TOOLS[level - 1]?.kind ?? 'brush';
  const value = TOOL_VALUE.scrubber;
  return {
    id: 'scrubber',
    name: t('tool.scrubber'),
    picture: `${TOOLBAR.iconFolder}/${FLOOR_MODELS[kind].model}.webp`,
    owned: true,
    level,
    maxLevel,
    cost: level >= maxLevel ? null : getUpgradeCost('size', level - 1),
    now: value?.(level) ?? '',
    next: level >= maxLevel ? null : (value?.(level + 1) ?? null),
    milestone: nextFloor(level) ?? toolMilestone('scrubber', level),
    limit: limitText(state, level < TOOL_LEVEL_CAPS.park),
  };
}

function toolItem(state: GameState, tool: GariToolId): ShopItem {
  const level = state.tools.levels[tool] ?? 0;
  const cost = getToolCost(state, tool);
  const value = TOOL_VALUE[tool];
  const icon = TOOLBAR_SLOTS.find((slot) => slot.tool === tool)?.icon ?? '';
  return {
    id: tool,
    name: t(`tool.${tool}` as TextKey),
    picture: `${TOOLBAR.iconFolder}/${icon}.webp`,
    owned: level > 0,
    level,
    maxLevel: toolLevelCap(state),
    cost,
    now: value?.(Math.max(1, level)) ?? '',
    next: level > 0 && cost !== null ? (value?.(level + 1) ?? null) : null,
    milestone: toolMilestone(tool, level),
    limit: limitText(state, level < TOOL_LEVEL_CAPS.park),
  };
}

function personItem(state: GameState, id: (typeof PERSON_ITEMS)[number]): ShopItem {
  const level = state.levels[id];
  const maxLevel = upgradeCap(state, id);
  const perks = perkFactors(state);
  const value = PERSON_VALUE[id];
  const maxed = level >= maxLevel;
  return {
    id,
    name: t(`upgrade.${id}.name`),
    picture: UPGRADE_PICTURES[id],
    owned: true,
    level,
    maxLevel,
    cost: maxed ? null : getUpgradeCost(id, level),
    now: value(getStats(state.levels, perks)),
    next: maxed ? null : value(getStats({ ...state.levels, [id]: level + 1 }, perks)),
    milestone: null,
    limit: limitText(state, !state.regionsOpen.includes('park')),
  };
}

export function getShopItem(state: GameState, id: ItemId): ShopItem {
  if (id === 'scrubber') return scrubberItem(state);
  return isTool(id) ? toolItem(state, id) : personItem(state, id as (typeof PERSON_ITEMS)[number]);
}

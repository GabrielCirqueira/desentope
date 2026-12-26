// Uma moeda antiga (`rares/old-coin`) escondida por área na feira e no parque (F25, tópico 186).
// Paga 90 segundos de ganho na hora e não entra nos 24 raros da prateleira da praça.

import { REGION_COIN } from '#configuracao/feira/areas-da-feira';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import type { RareId } from '#configuracao/raros/raros';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { randomAt } from '#regras/partida/sorteio';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface VisibleRareItem {
  key: string;
  id: RareId;
  area: number;
  target: Target;
}

const coinHideouts = new WeakMap<readonly Target[], Target[]>();

function hideoutsForRegion(state: GameState): Target[] {
  const cached = coinHideouts.get(state.targets);
  if (cached) return cached;
  const list: Target[] = [];
  const count = dataOf(state).areas.length;
  for (let area = 0; area < count; area++) {
    const piles = state.targets.filter((t) => t.area === area && t.kind === 'pile');
    const pool = piles.length > 0 ? piles : state.targets.filter((t) => t.area === area);
    const pick = pool[Math.floor(randomAt(state.seed, 500 + area) * pool.length)];
    if (pick) list[area] = pick;
  }
  coinHideouts.set(state.targets, list);
  return list;
}

const isCoinRevealed = (target: Target): boolean =>
  target.kind === 'pile' ? target.piecesLeft * 2 <= target.pieces : target.piecesLeft === 0;

function ensureArrays(state: GameState): { found: boolean[]; announced: boolean[] } {
  const count = dataOf(state).areas.length;
  if (!state.revival.coinsFound || state.revival.coinsFound.length < count) {
    const prev = state.revival.coinsFound ?? [];
    state.revival.coinsFound = Array.from({ length: count }, (_, i) => prev[i] === true);
  }
  if (!state.revival.coinsAnnounced || state.revival.coinsAnnounced.length < count) {
    const prev = state.revival.coinsAnnounced ?? [];
    state.revival.coinsAnnounced = Array.from({ length: count }, (_, i) => prev[i] === true);
  }
  return { found: state.revival.coinsFound, announced: state.revival.coinsAnnounced };
}

/** Ganho estimado por segundo quando a média recente ainda está zerada (ex.: abertura direta). */
function fallbackRate(state: GameState, area: number): number {
  const rules = dataOf(state).areas[area];
  if (!rules) return 0;
  const { strength, pullsPerSecond } = getStatsOf(state);
  const resistance = Math.max(1, rules.resistance * TARGET_RULES.pile.resistanceFactor);
  const piecesPerSecond = (strength * pullsPerSecond) / resistance;
  return piecesPerSecond * rules.moneyPerPiece;
}

/** Quanto paga a moeda antiga: 90 segundos do ganho da pessoa. */
export function getRegionCoinReward(state: GameState, area: number): number {
  const rate = state.revival.incomeRate > 0 ? state.revival.incomeRate : fallbackRate(state, area);
  return Math.max(REGION_COIN.minDollars, Math.round(rate * REGION_COIN.incomeSeconds));
}

export function getVisibleRegionCoins(state: GameState): VisibleRareItem[] {
  if (state.region === 'plaza') return [];
  const { found } = ensureArrays(state);
  const hideouts = hideoutsForRegion(state);
  const out: VisibleRareItem[] = [];
  for (let area = 0; area < hideouts.length; area++) {
    const target = hideouts[area];
    if (!target || found[area] || !isCoinRevealed(target)) continue;
    out.push({ key: `coin-${state.region}-${area}`, id: 'old-coin', area, target });
  }
  return out;
}

export function getHiddenRegionCoins(state: GameState): Array<{ area: number; target: Target }> {
  if (state.region === 'plaza') return [];
  const { found } = ensureArrays(state);
  const hideouts = hideoutsForRegion(state);
  const out: Array<{ area: number; target: Target }> = [];
  for (let area = 0; area < hideouts.length; area++) {
    const target = hideouts[area];
    if (!target || found[area] || isCoinRevealed(target)) continue;
    out.push({ area, target });
  }
  return out;
}

export function pendingRegionCoinsIn(state: GameState, area: number): number {
  return getVisibleRegionCoins(state).some((coin) => coin.area === area) ? 1 : 0;
}

export function announceRegionCoins(state: GameState, events: GameEvent[]): void {
  const { announced } = ensureArrays(state);
  for (const coin of getVisibleRegionCoins(state)) {
    if (announced[coin.area]) continue;
    announced[coin.area] = true;
    events.push({ type: 'rareRevealed', id: 'old-coin' });
  }
}

export function collectRegionCoinInReach(state: GameState, events: GameEvent[]): boolean {
  const { player } = state;
  const lookX = -Math.sin(player.yaw);
  const lookZ = -Math.cos(player.yaw);
  const cos = Math.cos((AIM.coneDegrees * 2 * Math.PI) / 180);
  const { found } = ensureArrays(state);
  for (const coin of getVisibleRegionCoins(state)) {
    const dx = coin.target.x - player.x;
    const dz = coin.target.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance > AIM.reachMeters) continue;
    if (distance >= 0.5 && (dx * lookX + dz * lookZ) / distance < cos) continue;
    const money = getRegionCoinReward(state, coin.area);
    state.money += money;
    found[coin.area] = true;
    events.push({ type: 'rareCollected', id: 'old-coin', money, key: coin.key });
    return true;
  }
  return false;
}

/** Marca como recolhidas as moedas já reveladas (usado pelo palco ao abrir áreas já limpas). */
export function collectAllVisibleRegionCoins(state: GameState): void {
  if (state.region === 'plaza') return;
  const { found, announced } = ensureArrays(state);
  for (const coin of getVisibleRegionCoins(state)) {
    found[coin.area] = true;
    announced[coin.area] = true;
  }
}

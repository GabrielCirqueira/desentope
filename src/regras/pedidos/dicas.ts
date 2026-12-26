import { UPGRADE_IDS } from '#configuracao/comercio/melhorias';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import type { TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import { canBuy } from '#regras/comercio/melhorias';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { canSkipFinale } from '#regras/final/final';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { getBackpackCount, getFreeSpace } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { freshNovelty } from '#regras/pedidos/novidades';
import { canPay, repairStage } from '#regras/reabertura/consertos';
import { shopStage } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export type Hint =
  | 'wipe'
  | 'run'
  | 'pile'
  | 'sell'
  | 'buy'
  | 'big'
  | 'drain'
  | 'collection'
  | 'repair'
  | 'shop'
  | 'request'
  | 'rake'
  | 'cida'
  | 'hook'
  | 'area';
export type Prompt = 'sell' | 'shop' | 'collection' | 'plug' | 'skip';

/** O que cada tipo de alvo ensina na primeira vez que se usa. */
const LEARNED_BY: Partial<Record<TargetKind, 'pile' | 'big' | 'drain'>> = {
  pile: 'pile',
  big: 'big',
  drain: 'drain',
};

/** Marca o que já foi feito pela primeira vez, para a dica não voltar. */
export function rememberActions(state: GameState, events: readonly GameEvent[]): void {
  if (state.running) state.done.run = true;
  if (state.floorTool.removed > 0) state.done.wipe = true;
  for (const event of events) {
    if (event.type === 'pieceRemoved') state.done.pull = true;
    if (event.type === 'sold') state.done.sell = true;
    if (event.type === 'upgradeBought') state.done.buy = true;
    if (event.type !== 'targetHit') continue;
    const kind = state.targets[event.target]?.kind;
    const learned = kind ? LEARNED_BY[kind] : undefined;
    if (learned) state.done[learned] = true;
  }
}

/**
 * A dica de um alvo por perto que a pessoa ainda não sabe usar. Na mira quem fala é a ação,
 * então a dica some.
 */
function nearbyHint(state: GameState): Hint | null {
  const { player, targets, done } = state;
  for (const target of targets) {
    const flag = LEARNED_BY[target.kind];
    if (!flag || done[flag] || target.piecesLeft === 0) continue;
    const meters = Math.hypot(target.x - player.x, target.z - player.z);
    if (meters > AIM.reachMeters * AIM.hintReachShare) continue;
    return targets[state.aimTarget]?.kind === target.kind ? null : flag;
  }
  return null;
}

/** As novidades do lote 9, uma de cada vez e só até a primeira vez. */
function revivalHint(state: GameState): Hint | null {
  const { revival } = state;
  if (revival.request.stage === 'offered') return 'request';
  const firstShopFree = dataOf(state).shops.some((_, index) => shopStage(state, index) === 'freed');
  if (firstShopFree && !revival.shopOpen.some(Boolean)) return 'shop';
  const repairReady = dataOf(state).repairs.some(
    (_, index) => repairStage(state, index) === 'ready' && canPay(state, index),
  );
  return repairReady && !revival.repaired.some(Boolean) ? 'repair' : null;
}

/** As novidades que não têm uma lição própria acima. */
function noveltyHint(state: GameState): Hint | null {
  const fresh = freshNovelty(state);
  return fresh === 'rake' || fresh === 'cida' || fresh === 'hook' || fresh === 'area'
    ? fresh
    : null;
}

/**
 * Uma dica por vez, na ordem em que se aprende: segurar e andar, correr, tirar do monte, vender,
 * comprar, arrancar, lavar, desentupir. Cada uma aparece só quando a situação acontece e some
 * depois de feita.
 */
export function getActiveHint(state: GameState): Hint | null {
  const { done } = state;
  if (!done.wipe) return 'wipe';
  if (!done.run) return 'run';
  const nearby = nearbyHint(state);
  if (nearby === 'pile') return nearby;
  const full = getFreeSpace(state, getStatsOf(state).capacity) === 0;
  if (!done.sell && full) return 'sell';
  if (!done.buy && done.sell && UPGRADE_IDS.some((id) => canBuy(state, id))) return 'buy';
  if (nearby) return nearby;
  if (!done.collection && state.raresFound.length > 0) return 'collection';
  return noveltyHint(state) ?? revivalHint(state);
}

/** O que a tecla de interagir faria agora. */
export function getPrompt(state: GameState): Prompt | null {
  if (state.finale.stage === 'plug') return 'plug';
  if (canSkipFinale(state)) return 'skip';
  const nearby = getNearbyInteraction(state);
  if (nearby === 'dumpster') return getBackpackCount(state) > 0 ? 'sell' : null;
  if (nearby === 'shelf') return 'collection';
  return nearby;
}

// A fila das novidades: uma de cada vez, na ordem da tabela, com folga entre elas (tópico 177).
import { NOVELTIES, NOVELTY, type NoveltyId } from '#configuracao/pedidos/novidades';
import { residentArrived } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { RAKE_PRICE_DOLLARS, REPAIR_PRICE_DOLLARS } from '#regras/pedidos/precos-das-novidades';
import { shopStage } from '#regras/reabertura/lojas';

export interface NoveltyState {
  /** Quantas já foram anunciadas, e quando foi a última. */
  count: number;
  atSeconds: number;
}

/** A pessoa já fez, ou já viu: a dica não tem o que ensinar. */
const DONE: Record<NoveltyId, (state: GameState) => boolean> = {
  wipe: (s) => s.done.wipe === true,
  sell: (s) => s.done.sell === true,
  rake: (s) => (s.tools.levels.rake ?? 0) > 0,
  cida: () => false,
  request: (s) => s.revival.requestsDone > 0 || s.revival.request.stage === 'accepted',
  repair: (s) => s.revival.repaired.some(Boolean),
  hook: (s) => (s.tools.levels.hook ?? 0) > 0,
  area: () => false,
  shop: (s) => s.revival.shopOpen.some(Boolean),
};

/** Há o que anunciar? */
const READY: Record<NoveltyId, (state: GameState) => boolean> = {
  wipe: () => true,
  sell: (s) => s.backpack.some((count) => (count ?? 0) > 0),
  rake: (s) => s.money >= RAKE_PRICE_DOLLARS,
  cida: (s) => residentArrived(s, 'cida'),
  request: (s) => s.revival.request.stage !== 'none',
  repair: (s) => s.money >= REPAIR_PRICE_DOLLARS,
  hook: () => true,
  area: (s) => s.areas[0]?.done === true,
  shop: (s) => shopStage(s, 0) === 'freed',
};

export function updateNovelty(state: GameState): void {
  const { novelty } = state;
  if (state.region !== 'plaza' || state.playSeconds > NOVELTY.learningSeconds) return;
  const next = NOVELTIES[novelty.count];
  if (!next) return;
  const wait = novelty.count === 0 ? 0 : novelty.atSeconds + NOVELTY.gapSeconds;
  if (state.playSeconds < Math.max(next.fromSeconds, wait) || !READY[next.id](state)) return;
  novelty.count += 1;
  novelty.atSeconds = state.playSeconds;
}

/** A novidade que ainda pede a dica, ou nada. */
export function freshNovelty(state: GameState): NoveltyId | null {
  const last = NOVELTIES[state.novelty.count - 1];
  if (!last || state.playSeconds - state.novelty.atSeconds > NOVELTY.hintSeconds) return null;
  return DONE[last.id](state) ? null : last.id;
}

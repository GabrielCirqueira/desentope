// Pula a partida para um ponto qualquer, pelas próprias regras. Só o modo de desenvolvimento
// importa este arquivo (app/dev-jump), então ele não entra na versão final.
import { AREAS } from '../config/areas';
import { UPGRADES, type UpgradeId } from '../config/upgrades';
import type { GameEvent } from './events';
import { clearZone, wipeShare } from './sludge';
import type { GameState } from './state';
import { getStats } from './stats';
import { finishTarget, payWhole, type Target } from './targets';

export interface Jump {
  /** Quanto da praça já está limpo, de 0 a 100. */
  cleanPercent?: number | undefined;
  /** Quantas áreas já prontas. */
  areas?: number | undefined;
  money?: number | undefined;
  levels?: Partial<Record<UpgradeId, number>>;
}

function clearTarget(state: GameState, target: Target, events: GameEvent[]): void {
  if (target.piecesLeft === 0) return;
  const { strength, capacity, priceMultiplier, reachMeters } = getStats(state.levels);
  payWhole(state, target, { strength, capacity, priceMultiplier, reachMeters }, events);
  finishTarget(state, target, events);
}

/** Uma parte (0 a 1) da área: os primeiros alvos e o mesmo tanto do lodo. */
function clearArea(state: GameState, area: number, share: number, events: GameEvent[]): void {
  const targets = state.targets.filter((target) => target.area === area);
  // O ralo é o primeiro da lista e o último a sair.
  const ordered = [...targets.slice(1), ...targets.slice(0, 1)];
  const count = Math.floor(ordered.length * share);
  for (const target of ordered.slice(0, count)) clearTarget(state, target, events);
  if (share >= 1) clearZone(state.sludge, area);
  else wipeShare(state.sludge, area, share);
}

export function jumpTo(state: GameState, jump: Jump): void {
  const events: GameEvent[] = [];
  state.money = jump.money ?? state.money;
  for (const [id, level] of Object.entries(jump.levels ?? {})) {
    const max = UPGRADES[id as UpgradeId].maxLevel;
    state.levels[id as UpgradeId] = Math.max(0, Math.min(max, level));
  }
  const money = state.money;
  const percent = Math.max(0, Math.min(100, jump.cleanPercent ?? 0));
  const areas = jump.areas ?? (percent / 100) * AREAS.length;
  for (let area = 0; area < AREAS.length; area++) {
    const share = Math.max(0, Math.min(1, areas - area));
    if (share > 0) clearArea(state, area, share, events);
  }
  // O resto da praça (calçada e centro) é a zona depois das áreas.
  wipeShare(state.sludge, AREAS.length, percent / 100);
  // O pulo não dá dinheiro: só o que foi pedido.
  state.money = money;
}

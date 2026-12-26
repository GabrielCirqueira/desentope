import { PLANTING } from '#configuracao/parque/plantio';
import { PORTAL } from '#configuracao/regioes/regioes';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import {
  acceptRequest,
  declineRequest,
  offerRequest,
  trackIncome,
  updateRequest,
} from '#regras/pedidos/pedidos';
import {
  canPay,
  finishRepair,
  holdSecondsOf,
  nearbyRepair,
  repairStage,
} from '#regras/reabertura/consertos';
import { holdShop, nearbyShop, updateRent } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { gateStage, nearbyPortal, openRegion } from '#regras/regioes/regioes';

/** Para o que o E segurado serve agora: conserto, porta de loja ou nada. */
function holdTarget(state: GameState): {
  kind: 'repair' | 'shop' | 'gate' | 'none';
  index: number;
} {
  const repair = nearbyRepair(state);
  if (repair >= 0) return { kind: 'repair', index: repair };
  const shop = nearbyShop(state);
  if (shop >= 0) return { kind: 'shop', index: shop };
  return { kind: 'none', index: -1 };
}

/** O portão: segurar paga a abertura; com a região aberta, o E só entra. */
function holdGate(state: GameState, dt: number, pressed: boolean, events: GameEvent[]): void {
  const to = nearbyPortal(state);
  if (to === null) return;
  const stage = gateStage(state, to);
  if (stage === 'enter' && pressed) events.push({ type: 'regionEnter', region: to });
  if (stage !== 'ready') {
    state.revival.holdSeconds = 0;
    return;
  }
  state.revival.holdSeconds += dt;
  if (state.revival.holdSeconds < PORTAL.holdSeconds) return;
  state.revival.holdSeconds = 0;
  openRegion(state, to, events);
}

/** As batidas da pá, no ritmo. */
function strike(before: number, after: number, events: GameEvent[]): void {
  for (const at of PLANTING.strikeSeconds) {
    if (before < at && after >= at) events.push({ type: 'plantStrike' });
  }
}

function holdRepair(state: GameState, index: number, dt: number, events: GameEvent[]): void {
  const revival = state.revival;
  const ready = repairStage(state, index) === 'ready' && canPay(state, index);
  if (!ready) {
    revival.holdSeconds = 0;
    return;
  }
  const before = revival.holdSeconds;
  revival.holdSeconds += dt;
  if (dataOf(state).repairs[index]?.plant) strike(before, revival.holdSeconds, events);
  if (revival.holdSeconds < holdSecondsOf(state, index)) return;
  revival.holdSeconds = 0;
  finishRepair(state, index, events);
}

/** Único lugar do lote 9 que muda o estado a cada passo. `holdE`: E segurado. */
export function updateRevival(
  state: GameState,
  holdE: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const revival = state.revival;
  const pressed = holdE && !revival.held;
  revival.held = holdE;
  trackIncome(state, dtSeconds);
  revival.partySeconds = Math.max(0, (revival.partySeconds ?? 0) - dtSeconds);
  updateRent(state, dtSeconds, events);
  offerRequest(state, events);
  declineRequest(state);
  // Diante da caçamba, da barraca ou da prateleira o E é deles.
  const free = getNearbyInteraction(state) === null;
  if (free && (holdE || pressed)) {
    const gate = nearbyPortal(state);
    if (gate !== null) {
      holdGate(state, dtSeconds, pressed, events);
      revival.holdKind = 'gate';
      updateRequest(state, events);
      return;
    }
  }
  const target = free && holdE ? holdTarget(state) : { kind: 'none' as const, index: -1 };
  if (pressed && free) acceptRequest(state, events);
  if (target.kind !== revival.holdKind || target.index !== revival.holdIndex) {
    revival.holdSeconds = 0;
    revival.holdKind = target.kind;
    revival.holdIndex = target.index;
  }
  if (target.kind === 'repair') holdRepair(state, target.index, dtSeconds, events);
  if (target.kind === 'shop') holdShop(state, target.index, dtSeconds, events);
  updateRequest(state, events);
}

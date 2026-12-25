import { REQUEST } from '../config/requests';
import { getNearbyInteraction } from './interactions';
import { dataOf } from './region-data';
import { nearbyRepair, repairPrice, repairStage } from './repairs';
import { residentPose } from './residents';
import { nearbyShop, shopStage } from './shops';
import type { GameState } from './state';

export type RevivalHint =
  | { kind: 'none' }
  | { kind: 'repair'; index: number; stage: 'dirty' | 'need' | 'ready'; price: number }
  | { kind: 'shop'; index: number; stage: 'closed' | 'need' | 'ready'; price: number }
  | { kind: 'accept' };

const NONE: RevivalHint = { kind: 'none' };

function acceptable(state: GameState): boolean {
  const { request } = state.revival;
  if (request.stage !== 'offered' || !request.giver) return false;
  const pose = residentPose(state, request.giver);
  if (!pose) return false;
  return Math.hypot(state.player.x - pose.x, state.player.z - pose.z) <= REQUEST.offerMeters;
}

function repairHint(state: GameState, index: number): RevivalHint {
  const price = repairPrice(state, index);
  if (repairStage(state, index) === 'dirty')
    return { kind: 'repair', index, stage: 'dirty', price };
  const stage = state.money >= price ? 'ready' : 'need';
  return { kind: 'repair', index, stage, price };
}

function shopHint(state: GameState, index: number): RevivalHint {
  const price = dataOf(state).shops[index]?.priceDollars ?? 0;
  if (shopStage(state, index) === 'closed') return { kind: 'shop', index, stage: 'closed', price };
  const paid = state.revival.shopPaid[index] === true;
  const stage = paid || state.money >= price ? 'ready' : 'need';
  return { kind: 'shop', index, stage, price };
}

/** O que mostrar na mira: conserto, porta de loja ou pedido de morador ao alcance. */
export function getRevivalHint(state: GameState): RevivalHint {
  if (getNearbyInteraction(state) !== null || state.finale.stage !== 'none') return NONE;
  if (acceptable(state)) return { kind: 'accept' };
  const repair = nearbyRepair(state);
  if (repair >= 0) return repairHint(state, repair);
  const shop = nearbyShop(state);
  return shop >= 0 ? shopHint(state, shop) : NONE;
}

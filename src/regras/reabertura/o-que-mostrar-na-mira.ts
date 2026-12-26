import { REQUEST } from '#configuracao/pedidos/pedidos';
import type { RegionId } from '#configuracao/regioes/regioes';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { residentPose } from '#regras/moradores/moradores';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import { canPay, nearbyRepair, repairPrice, repairStage } from '#regras/reabertura/consertos';
import { nearbyShop, shopStage } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { areasMissing, gatePrice, gateStage, nearbyPortal } from '#regras/regioes/regioes';

export type RevivalHint =
  | { kind: 'none' }
  | { kind: 'repair'; index: number; stage: 'dirty' | 'need' | 'ready'; price: number }
  | { kind: 'shop'; index: number; stage: 'closed' | 'need' | 'ready'; price: number }
  | { kind: 'accept' }
  | {
      kind: 'gate';
      to: RegionId;
      stage: 'locked' | 'need' | 'ready' | 'enter';
      price: number;
      missing: number;
    };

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
  const stage = canPay(state, index) ? 'ready' : 'need';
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
  if (getNearbyInteraction(state) !== null || finaleBusy(state)) return NONE;
  if (acceptable(state)) return { kind: 'accept' };
  const repair = nearbyRepair(state);
  if (repair >= 0) return repairHint(state, repair);
  const shop = nearbyShop(state);
  if (shop >= 0) return shopHint(state, shop);
  const to = nearbyPortal(state);
  if (to === null) return NONE;
  const price = gatePrice(state, to);
  return { kind: 'gate', to, stage: gateStage(state, to), price, missing: areasMissing(state, to) };
}

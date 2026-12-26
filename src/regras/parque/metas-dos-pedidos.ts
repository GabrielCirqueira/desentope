// Os pedidos do parque (F35): a árvore, os móveis e o escorregador.

import type { RequestRules } from '#configuracao/pedidos/pedidos';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { canPay, isCleanAround } from '#regras/reabertura/consertos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export const SLIDE_ID = 'slide-1';

export interface Spot {
  x: number;
  z: number;
}

type CanClean = (x: number, z: number, radius: number) => boolean;

/** Um conserto por fazer que a pessoa consegue limpar e pagar. */
function buildable(state: GameState, index: number, canClean: CanClean): boolean {
  const rules = dataOf(state).repairs[index];
  if (!rules || state.revival.repaired[index] === true) return false;
  return canPay(state, index) && canClean(rules.x, rules.z, REPAIR.cleanRadiusMeters);
}

/** A árvore por plantar mais perto da Dona Cida. */
export function shadeTree(state: GameState, canClean: CanClean): Spot | null {
  const cida = residentPose(state, 'cida') ?? state.player;
  const away = (spot: Spot) => Math.hypot(spot.x - cida.x, spot.z - cida.z);
  const trees = dataOf(state).repairs.filter(
    (rules, index) => rules.slotId?.startsWith('tree') && buildable(state, index, canClean),
  );
  return [...trees].sort((a, b) => away(a) - away(b))[0] ?? null;
}

export function slideSpot(state: GameState, canClean: CanClean): Spot | null {
  const index = dataOf(state).repairs.findIndex((rules) => rules.slotId === SLIDE_ID);
  return buildable(state, index, canClean) ? (dataOf(state).repairs[index] ?? null) : null;
}

/** O primeiro móvel marcado que ainda está sujo. */
export function dirtyPlace(state: GameState, rules: RequestRules): Spot | null {
  const place = rules.places?.find(([x, z]) => !isCleanAround(state, x, z, rules.amount));
  return place ? { x: place[0], z: place[1] } : null;
}

/** Há o que lavar, e tudo o que está sujo a pessoa consegue lavar. */
export function canWashPlaces(state: GameState, rules: RequestRules, canClean: CanClean): boolean {
  if (dirtyPlace(state, rules) === null) return false;
  return (rules.places ?? []).every(([x, z]) => canClean(x, z, rules.amount));
}

/** A árvore marcada foi plantada? */
export function treePlanted(state: GameState): boolean {
  const { spotX, spotZ } = state.revival.request;
  const index = dataOf(state).repairs.findIndex((r) => r.x === spotX && r.z === spotZ);
  return state.revival.repaired[index] === true;
}

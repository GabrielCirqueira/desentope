import { PARTY } from '#configuracao/moradores/moradores';
import { SHOP } from '#configuracao/reabertura/lojas';
import { isAreaCleared } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

export type ShopStage = 'closed' | 'freed' | 'open';

export function shopStage(state: GameState, index: number): ShopStage {
  if (state.revival.shopOpen[index]) return 'open';
  return isAreaCleared(state, index) ? 'freed' : 'closed';
}

/** O ponto em frente à porta, do lado da praça. */
export function doorPoint(data: RegionData, index: number): { x: number; z: number } {
  const shop = data.shops[index];
  if (!shop) return { x: 0, z: 0 };
  return {
    x: shop.x + Math.sin(shop.rotationY) * SHOP.doorOffsetMeters,
    z: shop.z + Math.cos(shop.rotationY) * SHOP.doorOffsetMeters,
  };
}

/** A loja fechada ao alcance da porta, ou -1. */
export function nearbyShop(state: GameState): number {
  const { player } = state;
  return dataOf(state).shops.findIndex((_, index) => {
    if (state.revival.shopOpen[index]) return false;
    const door = doorPoint(dataOf(state), index);
    return Math.hypot(player.x - door.x, player.z - door.z) <= SHOP.reachMeters;
  });
}

/** Segurar E diante da porta: paga na primeira vez, solta as tábuas e levanta a porta. */
export function holdShop(
  state: GameState,
  index: number,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const revival = state.revival;
  const shop = dataOf(state).shops[index];
  if (!shop || shopStage(state, index) !== 'freed') return;
  if (!revival.shopPaid[index]) {
    if (state.money < shop.priceDollars) return;
    state.money -= shop.priceDollars;
    revival.shopPaid[index] = true;
  }
  const planks = revival.shopPlanks[index] ?? 0;
  // O esforço do pé de cabra, no começo de cada tábua.
  if (planks < SHOP.planks && revival.holdSeconds === 0) events.push({ type: 'shopStrain', index });
  revival.holdSeconds += dtSeconds;
  if (planks < SHOP.planks && revival.holdSeconds >= SHOP.plankSeconds) {
    revival.shopPlanks[index] = planks + 1;
    revival.holdSeconds = 0;
    events.push({ type: 'shopPlank', index, plank: planks + 1 });
    return;
  }
  if (planks >= SHOP.planks && revival.holdSeconds >= SHOP.shutterSeconds) {
    revival.shopOpen[index] = true;
    revival.holdSeconds = 0;
    events.push({ type: 'shopOpened', index });
    // A festa é da última porta: cada porta abre uma vez só, e a festa também.
    if (dataOf(state).shops.every((_, i) => revival.shopOpen[i])) {
      revival.partySeconds = PARTY.gatherSeconds;
    }
  }
}

/** O aluguel junta até o limite e é pago a quem passa perto da porta. */
export function updateRent(state: GameState, dtSeconds: number, events: GameEvent[]): void {
  const revival = state.revival;
  const cap = SHOP.rentMaxMinutes * 60;
  for (const [index, shop] of dataOf(state).shops.entries()) {
    if (!revival.shopOpen[index]) continue;
    const saved = Math.min(cap, (revival.rentSeconds[index] ?? 0) + dtSeconds);
    revival.rentSeconds[index] = saved;
    const door = doorPoint(dataOf(state), index);
    if (Math.hypot(state.player.x - door.x, state.player.z - door.z) > SHOP.rentPassMeters)
      continue;
    const money = Math.floor((saved / 60) * shop.priceDollars * SHOP.rentPerMinuteShare);
    if (money <= 0) continue;
    state.money += money;
    revival.rentSeconds[index] = 0;
    events.push({ type: 'rentPaid', index, money });
  }
}

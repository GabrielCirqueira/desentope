import { AREA_LOCK, AREAS } from '#configuracao/lixo/areas-da-praca';

/** Em que ordem o robô faz as áreas. */
export type Route = 'easy' | 'expensive' | 'random';

export const ROUTES: readonly Route[] = ['easy', 'expensive', 'random'];

/** O concreto só abre com 4 áreas limpas (D8): se viria antes, vai para logo depois delas. */
function waitForLock(order: number[]): number[] {
  const at = order.indexOf(AREA_LOCK.area);
  if (at >= AREA_LOCK.areasNeeded) return order;
  order.splice(at, 1);
  order.splice(AREA_LOCK.areasNeeded, 0, AREA_LOCK.area);
  return order;
}

export function areaOrder(route: Route, seed: number): number[] {
  const order = AREAS.map((_, index) => index);
  if (route === 'expensive') return waitForLock(order.reverse());
  if (route === 'random') {
    let value = seed;
    for (let i = order.length - 1; i > 0; i--) {
      value = (value * 48_271) % 2_147_483_647;
      const j = value % (i + 1);
      [order[i], order[j]] = [order[j] as number, order[i] as number];
    }
  }
  return waitForLock(order);
}

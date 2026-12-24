import { AREAS } from '../../src/config/areas';

/** Em que ordem o robô faz as áreas. */
export type Route = 'easy' | 'expensive' | 'random';

export const ROUTES: readonly Route[] = ['easy', 'expensive', 'random'];

export function areaOrder(route: Route, seed: number): number[] {
  const order = AREAS.map((_, index) => index);
  if (route === 'expensive') return order.reverse();
  if (route === 'random') {
    let value = seed;
    for (let i = order.length - 1; i > 0; i--) {
      value = (value * 48_271) % 2_147_483_647;
      const j = value % (i + 1);
      [order[i], order[j]] = [order[j] as number, order[i] as number];
    }
  }
  return order;
}

import type { GameState } from '../../src/sim/state';
import type { Target } from '../../src/sim/targets';
import { usableTargets } from '../helpers/stand';

/** Em que ordem o robô escolhe as áreas. */
export type Route = 'easy' | 'expensive' | 'random';

/** Segundos gastos em cada tipo de alvo na janela de 10 minutos em curso. */
export type Recent = () => Record<string, number>;

/** Cada segundo já gasto num tipo pesa isto, em metros, contra a distância ao alvo. */
const VARIETY_METERS_PER_SECOND = 0.5;

export const ROUTES: readonly Route[] = ['easy', 'expensive', 'random'];

/**
 * Dentro da área: o tipo de alvo em que a pessoa gastou menos tempo nos últimos 10 minutos (quem
 * joga variando não fica só em um) e, dele, o mais perto.
 */
function bestIn(state: GameState, targets: readonly Target[], recent: Recent): Target | null {
  let best: Target | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const target of targets) {
    const distance = Math.hypot(target.x - state.player.x, target.z - state.player.z);
    const score = (recent()[target.kind] ?? 0) * VARIETY_METERS_PER_SECOND + distance;
    if (score < bestScore) [best, bestScore] = [target, score];
  }
  return best;
}

/** Sorteio simples e repetível: a mesma semente dá a mesma rota. */
function createRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 48_271) % 2_147_483_647;
    return value / 2_147_483_647;
  };
}

/**
 * Escolhe a área pela rota e fica nela enquanto houver o que usar (a pessoa não troca de área a
 * cada alvo). Só vê o que o robô consegue usar agora.
 */
export function createRouter(route: Route, seed = 1, recent: Recent = () => ({})) {
  const random = createRandom(seed);
  let current = -1;
  return (state: GameState, skip: ReadonlySet<number>): Target | null => {
    const usable = usableTargets(state, skip);
    const areas = [...new Set(usable.map((target) => target.area))].sort((a, b) => a - b);
    if (areas.length === 0) return null;
    if (!areas.includes(current)) {
      current = areas[0] ?? 0;
      if (route === 'expensive') current = areas.at(-1) ?? current;
      if (route === 'random') current = areas[Math.floor(random() * areas.length)] ?? current;
    }
    return bestIn(
      state,
      usable.filter((target) => target.area === current),
      recent,
    );
  };
}

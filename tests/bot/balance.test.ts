import { describe, expect, it } from 'vitest';
import { BALANCE_GOALS } from '../../src/config/balance-goals';
import { UPGRADES } from '../../src/config/upgrades';
import { getLongestWait, playGame, type Run } from './bot';
import { formatReport } from './report';
import { ROUTES } from './routes';
import { buyAtRandom, buyNothing, buyWell } from './strategies';
import { tune } from './tune';

const byRoute = Object.fromEntries(
  ROUTES.map((route) => [route, playGame(buyWell, undefined, 1, route)]),
) as Record<(typeof ROUTES)[number], Run>;
const well = byRoute.easy;
const random = playGame(buyAtRandom(1));

// `npm run balance` roda só este arquivo e mostra as tabelas.
if (import.meta.env.MODE === 'balance') {
  for (const route of ROUTES)
    console.log(formatReport(`compra bem, rota ${route}`, byRoute[route]));
  console.log(formatReport('compra ao acaso', random));
  console.log(formatReport('não compra', playGame(buyNothing)));
}

if (import.meta.env.MODE === 'tune') console.log(tune());

/** Parte da maior atividade, entre as janelas de 10 minutos completas. */
function worstActivityShare(run: Run): number {
  let worst = 0;
  for (const window of run.windows.slice(0, -1)) {
    const total = Object.values(window).reduce((sum, seconds) => sum + seconds, 0);
    for (const [name, seconds] of Object.entries(window)) {
      if (name !== 'walk' && name !== 'trip') worst = Math.max(worst, seconds / total);
    }
  }
  return worst;
}

describe('ritmo da partida inteira', () => {
  it.each([
    ...ROUTES.map((route) => [`compra bem, rota ${route}`, byRoute[route]] as const),
    ['compra ao acaso', random] as const,
  ])('%s termina entre 1h40 e 2h30', (_name, run) => {
    expect(run.layerEndSeconds).toHaveLength(8);
    expect(run.totalSeconds).toBeGreaterThanOrEqual(BALANCE_GOALS.minTotalSeconds);
    expect(run.totalSeconds).toBeLessThanOrEqual(BALANCE_GOALS.maxTotalSeconds);
  });

  it('as rotas diferem pouco no tempo total', () => {
    const times = ROUTES.map((route) => byRoute[route].totalSeconds);
    const gap = (Math.max(...times) - Math.min(...times)) / Math.min(...times);
    expect(gap).toBeLessThanOrEqual(BALANCE_GOALS.maxRouteGapShare);
  });

  it('a primeira compra sai em até 2 minutos', () => {
    for (const run of [...ROUTES.map((route) => byRoute[route]), random]) {
      expect(run.purchaseSeconds[0]).toBeLessThanOrEqual(BALANCE_GOALS.maxFirstPurchaseSeconds);
    }
  });

  it('quem compra bem nunca espera mais de 9 minutos', () => {
    for (const route of ROUTES) {
      expect(getLongestWait(byRoute[route])).toBeLessThanOrEqual(BALANCE_GOALS.maxWaitSeconds);
    }
  });

  it('Alcance e Botas são comprados ao menos até a metade', () => {
    for (const id of ['reach', 'boots'] as const) {
      const needed = UPGRADES[id].maxLevel * BALANCE_GOALS.minReachAndBootsShare;
      expect(well.state.levels[id]).toBeGreaterThanOrEqual(needed);
    }
  });

  it('nenhuma atividade passa de 60% de um trecho de 10 minutos', () => {
    expect(worstActivityShare(well)).toBeLessThanOrEqual(BALANCE_GOALS.maxActivityShare);
  });

  it('a mesma semente dá a mesma partida', () => {
    expect(playGame(buyAtRandom(1))).toEqual(random);
  });

  it('sem comprar nada a partida não termina: a trava de Força segura', () => {
    expect(playGame(buyNothing).state.finished).toBe(false);
  });
});

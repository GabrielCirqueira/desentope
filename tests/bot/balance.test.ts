import { describe, expect, it } from 'vitest';
import { AREAS } from '../../src/config/areas';
import { BALANCE_GOALS } from '../../src/config/balance-goals';
import { getLongestWait, playGame, type Run } from './bot';
import { formatReport } from './report';
import { ROUTES } from './routes';
import { buyAtRandom, buyWell } from './strategies';

const runs: [string, Run][] = [
  ...ROUTES.map((route): [string, Run] => [`rota ${route}`, playGame(buyWell, 1, route)]),
  ['compra ao acaso', playGame(buyAtRandom(1))],
];

// `npm run balance` roda só este arquivo e mostra as tabelas.
if (import.meta.env.MODE === 'balance') {
  for (const [name, run] of runs) console.log(formatReport(name, run));
}

const share = (run: Run, activity: string): number =>
  (run.activitySeconds[activity] ?? 0) / run.totalSeconds;

describe.each(runs)('ritmo: %s', (_name, run) => {
  it('termina, com as 8 áreas, dentro da duração', () => {
    expect(run.state.finale.stage).toBe('done');
    expect(run.areaEndSeconds).toHaveLength(AREAS.length);
    expect(run.totalSeconds).toBeGreaterThanOrEqual(BALANCE_GOALS.minTotalSeconds);
    expect(run.totalSeconds).toBeLessThanOrEqual(BALANCE_GOALS.maxTotalSeconds);
  });

  it('a primeira compra sai cedo', () => {
    expect(run.purchaseSeconds[0]).toBeLessThanOrEqual(BALANCE_GOALS.maxFirstPurchaseSeconds);
  });

  it('nunca fica tempo demais sem comprar', () => {
    expect(getLongestWait(run)).toBeLessThanOrEqual(BALANCE_GOALS.maxWaitSeconds);
  });

  it('limpar é metade do jogo e vender é pouco', () => {
    expect(share(run, 'clean')).toBeGreaterThanOrEqual(BALANCE_GOALS.minCleanShare);
    expect(share(run, 'clean')).toBeLessThanOrEqual(BALANCE_GOALS.maxCleanShare);
    expect(share(run, 'sell')).toBeLessThanOrEqual(BALANCE_GOALS.maxSellShare);
  });

  it('nenhuma ação dura tempo demais seguido', () => {
    expect(run.longestStreakSeconds).toBeLessThanOrEqual(BALANCE_GOALS.maxStreakSeconds);
  });
});

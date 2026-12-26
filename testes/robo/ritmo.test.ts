import { describe, expect, it } from 'vitest';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { BALANCE_GOALS, BOT_TOOL_ORDER } from '#configuracao/partida/metas-de-ritmo';
import { buyAtRandom, buyWell, type Strategy } from './estrategias';
import { formatReport } from './relatorio';
import { getLongestDull, getLongestWait, playCity, playGame, type Run } from './robo';
import { ROUTES, type Route } from './rotas';

const goals = BALANCE_GOALS;
const play = (choose: Strategy, route: Route): Run =>
  playGame(choose, 1, route, false, undefined, BOT_TOOL_ORDER);

const runs: [string, Route, Run][] = [
  ...ROUTES.map((route): [string, Route, Run] => [`rota ${route}`, route, play(buyWell, route)]),
  ['compra ao acaso', 'easy', play(buyAtRandom(1), 'easy')],
];

// `npm run balance` roda só este arquivo e mostra as tabelas.
if (import.meta.env.MODE === 'balance') {
  for (const [name, , run] of runs) console.log(formatReport(name, run));
}

const share = (run: Run, ...activities: string[]): number =>
  activities.reduce((sum, activity) => sum + (run.activitySeconds[activity] ?? 0), 0) /
  run.totalSeconds;

describe.each(runs)('ritmo: %s', (_name, route, run) => {
  it('termina, com as 8 áreas, dentro da duração', () => {
    const min = route === 'easy' ? goals.plazaMinSeconds : goals.expensiveMinSeconds;
    expect(run.state.finale.stage).toBe('done');
    expect(run.areaEndSeconds).toHaveLength(AREAS.length);
    expect(run.totalSeconds).toBeGreaterThanOrEqual(min);
    expect(run.totalSeconds).toBeLessThanOrEqual(goals.plazaMaxSeconds);
  });

  it('a primeira compra sai cedo', () => {
    expect(run.purchaseSeconds[0]).toBeLessThanOrEqual(goals.maxFirstPurchaseSeconds);
  });

  it('nunca fica tempo demais sem comprar nem sem novidade', () => {
    expect(getLongestWait(run)).toBeLessThanOrEqual(goals.maxWaitSeconds);
    expect(getLongestDull(run)).toBeLessThanOrEqual(goals.maxDullSeconds);
  });

  // Era "limpar é metade do jogo": hoje limpar lodo é uma ferramenta entre nove (lote 8).
  it('o jogo é mexer na sujeira, e vender é pouco', () => {
    const work = share(run, 'clean', 'pass', 'pile', 'big', 'drain');
    expect(work).toBeGreaterThanOrEqual(goals.minWorkShare);
    expect(share(run, 'sell')).toBeLessThanOrEqual(goals.maxSellShare);
  });

  // Era de 3 minutos por ação; o lote 8 pede até 4 com a mesma ferramenta.
  it('nada dura tempo demais seguido', () => {
    expect(run.longestStreakSeconds).toBeLessThanOrEqual(goals.maxStreakSeconds);
  });
});

describe.each([
  ['só limpando', false, goals.cityMinSeconds, goals.cityMaxSeconds],
  ['fazendo tudo', true, goals.cityAllMinSeconds, goals.cityAllMaxSeconds],
] as const)('ritmo: cidade %s', (_name, revive, min, max) => {
  const run = playCity(buyWell, 1, revive, BOT_TOOL_ORDER);
  const plaza = Number(run.marks[0]?.split(' ').at(-1));

  it('as três regiões terminam dentro da duração', () => {
    expect(run.marks.at(-1)).toBe('encerrou true');
    expect(run.totalSeconds).toBeGreaterThanOrEqual(min);
    expect(run.totalSeconds).toBeLessThanOrEqual(max);
  });

  it('a praça desta partida também', () => {
    expect(plaza).toBeGreaterThanOrEqual(revive ? goals.plazaAllMinSeconds : goals.plazaMinSeconds);
    expect(plaza).toBeLessThanOrEqual(revive ? goals.plazaAllMaxSeconds : goals.plazaMaxSeconds);
  });
});

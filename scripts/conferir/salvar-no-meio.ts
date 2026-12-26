// Salva e abre no meio de dez coisas (F47): nada some e nada duplica.
// Cada caso compara a partida que seguiu sem fechar com a que foi salva e aberta.

import { LIMITS } from '#aplicacao/partida/armazenamento';
import { GARI_TOOL_IDS } from '#configuracao/ferramentas/comum/ferramentas';
import { parseSave, serializeSave } from '#plataforma/partida-salva/conferir';
import { jumpTo } from '#regras/desenvolvimento/pular-para';
import { cartCapacity, parkCartAtPlayer } from '#regras/feira/carrinho';
import { neededTool } from '#regras/ferramentas/comum/posse-e-troca';
import { settleAreas } from '#regras/lixo/areas/area-pronta';
import type { Action } from '#regras/partida/acoes';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { restoreState, takeSnapshot } from '#regras/partida/partida-salva';
import { step } from '#regras/partida/passo';
import { getVisibleRares } from '#regras/raros/raros';
import { doorPoint } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { collectAllVisibleRegionCoins } from '#regras/regioes/moedas-antigas';
import { enterRegion } from '#regras/regioes/regioes';
import { placeAt, standAtTarget } from '../../testes/apoio/parar-diante.ts';
import { acceptRequest } from '../../testes/robo/reabertura.ts';

const TICK = 1 / 60;
const HOLD_E: Action[] = [{ type: 'sellHold' }];
const USE: Action[] = [{ type: 'use' }];

const total = (list: readonly (number | undefined)[]): number =>
  list.reduce<number>((all, value) => all + (value ?? 0), 0);

/** Tudo que é da pessoa e da cidade, para comparar de uma vez. */
function facts(state: GameState): Record<string, unknown> {
  const { revival } = state;
  const { request } = revival;
  return {
    regiao: state.region,
    dinheiro: state.money,
    noChao: total(state.targets.map((target) => target.piecesLeft)),
    mochila: total(state.backpack),
    rastelo: total(state.rakeLoad.pieces),
    carrinho: total(state.cart.load),
    lodo: total(Array.from(state.sludge.cells, (cell) => (cell > 0 ? 1 : 0))),
    areas: state.areas.map((area) => Number(area.done)).join(''),
    tabuas: total(revival.shopPlanks),
    lojas: revival.shopOpen.filter(Boolean).length,
    consertos: revival.repaired.filter(Boolean).length,
    aluguel: Math.round(total(revival.rentSeconds)),
    pedido: `${request.stage} ${request.rule} ${request.progress}`,
    cachorro: revival.dogFound,
    adubo: revival.compost ?? 0,
    abertas: state.regionsOpen.join('+'),
    raros: state.raresFound.length,
  };
}

function run(state: GameState, actions: Action[], done: () => boolean, seconds = 20): void {
  for (let at = 0; at < seconds && !done(); at += TICK) step(state, actions, TICK);
}

function start(region: GameState['region'] = 'plaza', cleanPercent = 0): GameState {
  const state = createInitialState(3);
  for (const id of GARI_TOOL_IDS) state.tools.levels[id] = 3;
  state.money = 50_000;
  state.playSeconds = 600;
  if (region !== 'plaza') {
    jumpTo(state, { cleanPercent: 100 });
    state.money = 50_000;
    state.regionsOpen.push('market', 'park');
    state.regionProgress.market = 6;
    enterRegion(state, region);
  }
  if (cleanPercent) jumpTo(state, { cleanPercent, money: 50_000 });
  // Quem limpou também catou os raros e as moedas; sem isso a área não fica pronta.
  state.raresFound.push(...getVisibleRares(state));
  collectAllVisibleRegionCoins(state);
  settleAreas(state, []);
  if (state.areas.every((area) => area.done)) state.finale = { stage: 'done', seconds: 0 };
  return state;
}

/** Diante do primeiro alvo que pede esta ferramenta, com ela na mão. */
function facing(tool: 'rake' | 'shovel' | 'hook'): GameState {
  const state = start('plaza');
  const target = state.targets.find(
    (item) => item.piecesLeft > 5 && item.kind === 'pile' && neededTool(item, state.tools) === tool,
  );
  state.tools.held = tool;
  if (target) standAtTarget(state, target);
  return state;
}

interface Case {
  name: string;
  make(): GameState;
  /** O que prova que a partida estava mesmo no meio daquilo. */
  middle(state: GameState): boolean;
  /** O que tem de aparecer igual ao abrir. */
  shows(state: GameState): string;
}

const CASES: Case[] = [
  {
    name: 'rastelo carregado',
    make() {
      const state = facing('rake');
      run(state, USE, () => total(state.rakeLoad.pieces) >= 5);
      return state;
    },
    middle: (state) => total(state.rakeLoad.pieces) >= 5,
    shows: (state) => `${total(state.rakeLoad.pieces)} folhas`,
  },
  {
    name: 'pá cheia',
    make() {
      const state = facing('shovel');
      run(state, USE, () => state.gesture.shovelCharge > 0.6);
      return state;
    },
    middle: (state) => state.gesture.shovelCharge > 0.6,
    shows: (state) => `${facts(state).noChao} peças no chão`,
  },
  {
    name: 'gancho preso',
    make() {
      const state = facing('hook');
      run(state, USE, () => state.hook.stage === 'stuck');
      return state;
    },
    middle: (state) => state.hook.stage === 'stuck',
    shows: (state) => `${facts(state).noChao} peças no chão`,
  },
  {
    name: 'tábuas pela metade',
    make() {
      const state = start('plaza', 100);
      const door = doorPoint(dataOf(state), 0);
      placeAt(state, door.x, door.z, 1);
      step(state, [], TICK);
      run(state, HOLD_E, () => (state.revival.shopPlanks[0] ?? 0) >= 2);
      return state;
    },
    middle: (state) => state.revival.shopPlanks[0] === 2,
    shows: (state) =>
      `${state.revival.shopPlanks[0]} tábuas soltas, paga: ${state.revival.shopPaid[0]}`,
  },
  {
    name: 'pedido aceito',
    make() {
      const state = start('plaza', 60);
      const spender = { state, spend: () => undefined, revivalSpent: { value: 0 } };
      state.playSeconds = 3600;
      for (let i = 0; i < 600 && state.revival.request.stage !== 'accepted'; i++) {
        step(state, [], 1);
        acceptRequest(spender);
      }
      return state;
    },
    middle: (state) => state.revival.request.stage === 'accepted',
    shows: ({ revival: { request } }) =>
      `${request.stage}, regra ${request.rule}, de ${request.giver}`,
  },
  {
    name: 'Caramelo seguindo',
    make() {
      const state = start('plaza', 60);
      state.revival.dogFound = true;
      run(state, [], () => false, 2);
      return state;
    },
    middle: (state) => state.pets.dog.shown,
    shows: (state) =>
      `achado: ${state.revival.dogFound}, a ${Math.hypot(state.pets.dog.x - state.player.x, state.pets.dog.z - state.player.z) < 4 ? 'menos' : 'MAIS'} de 4 m`,
  },
  {
    name: 'aluguel guardado',
    make() {
      const state = start('plaza', 100);
      state.revival.shopPaid[0] = state.revival.shopOpen[0] = true;
      state.revival.shopPlanks[0] = 3;
      for (let i = 0; i < 90; i++) step(state, [], 1);
      return state;
    },
    middle: (state) => (state.revival.rentSeconds[0] ?? 0) > 30,
    shows: (state) => `${Math.round(state.revival.rentSeconds[0] ?? 0)} s de aluguel`,
  },
  {
    name: 'carrinho cheio',
    make() {
      const state = start('market');
      parkCartAtPlayer(state);
      state.cart.load[0] = cartCapacity(state);
      return state;
    },
    middle: (state) => total(state.cart.load) === cartCapacity(state),
    shows: (state) => `${total(state.cart.load)} peças no carrinho`,
  },
  {
    name: 'plantando',
    make() {
      const state = start('park', 99);
      state.revival.compost = 50;
      const plant = dataOf(state).repairs.findIndex((rule) => rule.plant);
      const spot = dataOf(state).repairs[plant];
      if (spot) placeAt(state, spot.x, spot.z - 0.8, 1);
      step(state, [], TICK);
      run(state, HOLD_E, () => state.revival.holdSeconds > 0.5, 5);
      return state;
    },
    middle: (state) => state.revival.holdKind === 'repair' && state.revival.holdSeconds > 0.5,
    shows: (state) =>
      `${state.revival.compost} de adubo, ${state.revival.repaired.filter(Boolean).length} plantadas`,
  },
  {
    name: 'na feira',
    make: () => start('market', 60),
    middle: (state) => state.region === 'market' && state.areas.some((area) => area.done),
    shows: (state) =>
      `${state.region}, áreas ${state.areas.map((area) => Number(area.done)).join('')}`,
  },
];

/** Os nomes do que ficou diferente entre as duas partidas. */
function differences(one: GameState, other: GameState): string[] {
  const a = facts(one);
  const b = facts(other);
  return Object.keys(a)
    .filter((key) => a[key] !== b[key])
    .map((key) => `${key} ${a[key]} → ${b[key]}`);
}

let bad = 0;
console.log('caso | antes | depois de abrir | diferenças ao abrir | diferenças 3 s depois');
for (const { name, make, middle, shows } of CASES) {
  const live = make();
  const ready = middle(live);
  const before = shows(live);
  const saved = parseSave(serializeSave(takeSnapshot(live)), LIMITS);
  if (!ready || !saved) {
    bad++;
    console.log(`${name} | ${ready ? 'NÃO ABRIU' : 'A CENA NÃO CHEGOU NO MEIO'} (${before})`);
    continue;
  }
  const opened = restoreState(saved);
  // Um passo nas duas: o cachorro reaparece ao lado da pessoa.
  for (const state of [live, opened]) step(state, [], TICK);
  const after = shows(opened);
  const atOnce = differences(live, opened);
  // Solta tudo nas duas e deixa andar: o que estava na mão cai uma vez só.
  for (const state of [live, opened]) run(state, [], () => false, 3);
  const later = differences(live, opened);
  if (atOnce.length || later.length) bad++;
  console.log(
    `${name} | ${before} | ${after} | ${atOnce.join(', ') || 'nenhuma'} | ${later.join(', ') || 'nenhuma'}`,
  );
}
console.log(bad ? `${bad} com problema` : 'os 10 certos');
process.exit(bad ? 1 : 0);

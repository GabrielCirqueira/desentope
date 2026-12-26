// F23: o minuto de cada novidade dos primeiros 15 minutos (tópico 177), em 10 sementes.
// Uso: npx vite-node scripts/robo/primeiros-minutos.ts

import { GARI_TOOL_COST } from '#configuracao/ferramentas/comum/ferramentas';
import { NOVELTIES, type NoveltyId } from '#configuracao/pedidos/novidades';
import { REPAIR, REPAIRS } from '#configuracao/reabertura/consertos';
import { SHOPS } from '#configuracao/reabertura/lojas';
import type { Target } from '#regras/lixo/alvos/alvos';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { step } from '#regras/partida/passo';
import { canPay, repairStage } from '#regras/reabertura/consertos';
import { doorPoint } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { placeAt } from '../../testes/apoio/parar-diante';
import { buyWell } from '../../testes/robo/estrategias';
import { cleanCircle } from '../../testes/robo/pedidos';
import { playGame } from '../../testes/robo/robo';

const SEEDS = 10;
const STOP_SECONDS = 19 * 60;

/** O minuto previsto de cada novidade, na ordem da tabela. */
const PLAN: Record<NoveltyId, [string, number]> = {
  wipe: ['faixa limpa', 0],
  sell: ['primeira venda', 1],
  rake: ['rastelo', 3],
  cida: ['Dona Cida', 4],
  request: ['primeiro pedido', 5],
  repair: ['primeiro conserto', 7],
  hook: ['gancho', 9],
  area: ['área 1 limpa', 12],
  shop: ['padaria reaberta', 14],
};

class Done extends Error {}

/** O que o robô faz de fato, seguindo as dicas. */
const DEEDS = ['rastelo comprado', 'banco consertado', 'gancho comprado', 'padaria reaberta'];

interface Seed {
  times: (number | undefined)[];
  deeds: (number | undefined)[];
  askMeters: number;
}

const announced = (state: GameState, id: NoveltyId): boolean =>
  state.novelty.count > NOVELTIES.findIndex((item) => item.id === id);

/** Segura o E num ponto até acontecer, e volta para onde estava. */
function holdAt(state: GameState, x: number, z: number, done: () => boolean): void {
  const from = { x: state.player.x, z: state.player.z };
  placeAt(state, x, z, 1);
  step(state, [], 0.1);
  for (let t = 0; t < 8 && !done(); t += 0.1) step(state, [{ type: 'sellHold' }], 0.1);
  step(state, [], 0.1);
  Object.assign(state.player, from);
}

/** Paga a ferramenta anunciada quando o dinheiro dá; até lá, junta. */
function buyTool(state: GameState, seed: Seed, tool: 'rake' | 'hook', slot: number): boolean {
  if (seed.deeds[slot] !== undefined || !announced(state, tool)) return true;
  const price = GARI_TOOL_COST[tool]?.baseCost ?? 0;
  if (state.money < price) return false;
  state.money -= price;
  seed.deeds[slot] = state.playSeconds;
  return true;
}

function fixBench(state: GameState, seed: Seed): void {
  const bench = REPAIRS[0];
  if (!bench || seed.deeds[1] !== undefined || !announced(state, 'repair')) return;
  const from = { x: state.player.x, z: state.player.z };
  if (repairStage(state, 0) === 'dirty') {
    // O banco conta só o que é da área dele, sem as manchas.
    const counts = (t: Target) => t.area === 0 && t.kind !== 'dirt';
    cleanCircle(state, bench.x, bench.z, REPAIR.cleanRadiusMeters, () => true, counts);
  }
  Object.assign(state.player, from);
  if (repairStage(state, 0) !== 'ready' || !canPay(state, 0)) return;
  holdAt(state, bench.x, bench.z - 1, () => state.revival.repaired[0] === true);
  if (state.revival.repaired[0]) seed.deeds[1] = state.playSeconds;
}

function openBakery(state: GameState, seed: Seed): void {
  if (seed.deeds[3] !== undefined || !announced(state, 'shop')) return;
  // Só vai até a porta com o dinheiro na mão.
  if (state.money < (SHOPS[0]?.priceDollars ?? 0)) return;
  const door = doorPoint(dataOf(state), 0);
  holdAt(state, door.x, door.z, () => state.revival.shopOpen[0] === true);
  if (state.revival.shopOpen[0]) seed.deeds[3] = state.playSeconds;
}

function note(state: GameState, seed: Seed): void {
  const { count, atSeconds } = state.novelty;
  if (count === 0 || seed.times[count - 1] !== undefined) return;
  seed.times[count - 1] = atSeconds;
  const giver = state.revival.request.giver;
  if (NOVELTIES[count - 1]?.id !== 'request' || !giver) return;
  const at = residentPose(state, giver);
  if (at) seed.askMeters = Math.hypot(at.x - state.player.x, at.z - state.player.z);
}

function play(number: number): Seed {
  const seed: Seed = {
    times: NOVELTIES.map(() => undefined),
    deeds: DEEDS.map(() => undefined),
    askMeters: Number.NaN,
  };
  const follow = (state: GameState) => {
    note(state, seed);
    // Depois de agir, volta para a ferramenta que estava na mão, no meio da faixa.
    const { held } = state.tools;
    fixBench(state, seed);
    openBakery(state, seed);
    state.tools.held = held;
    const rake = buyTool(state, seed, 'rake', 0);
    const hook = buyTool(state, seed, 'hook', 2);
    const over = seed.deeds.every((t) => t !== undefined);
    if (state.playSeconds > STOP_SECONDS || over) throw new Done();
    // E junta para o conserto e a loja anunciados, em vez de gastar tudo em melhoria.
    const bench = announced(state, 'repair') && seed.deeds[1] === undefined;
    const bakery = announced(state, 'shop') && seed.deeds[3] === undefined;
    return rake && hook && !bench && !bakery ? buyWell(state) : null;
  };
  try {
    playGame(follow, number);
  } catch (error) {
    if (!(error instanceof Done)) throw error;
  }
  return seed;
}

const clock = (seconds: number | undefined): string =>
  seconds === undefined
    ? '  —  '
    : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const runs = Array.from({ length: SEEDS }, (_, i) => play(i + 1));
console.log(
  `novidade            previsto  ${runs.map((_, i) => `s${i + 1}`.padStart(6)).join('')}`,
);
for (const [i, { id }] of NOVELTIES.entries()) {
  const [name, minute] = PLAN[id];
  const cells = runs.map((run) => clock(run.times[i]).padStart(6)).join('');
  console.log(`${name.padEnd(20)}${`${minute}:00`.padStart(8)}  ${cells}`);
}
let worst = 0;
let closest = Number.POSITIVE_INFINITY;
let missing = 0;
for (const run of runs) {
  for (const [i, { id }] of NOVELTIES.entries()) {
    const t = run.times[i];
    if (t === undefined) missing += 1;
    else worst = Math.max(worst, Math.abs(t / 60 - PLAN[id][1]));
    const before = run.times[i - 1];
    if (t !== undefined && before !== undefined) closest = Math.min(closest, t - before);
  }
}
console.log('\no que o robô fez:');
for (const [i, name] of DEEDS.entries()) {
  console.log(`${name.padEnd(28)}  ${runs.map((run) => clock(run.deeds[i]).padStart(6)).join('')}`);
}
console.log(`\nnovidades que faltaram: ${missing}`);
console.log(`maior diferença do previsto: ${worst.toFixed(1)} min`);
console.log(`menor intervalo entre duas novidades: ${Math.floor(closest)} s`);
console.log(
  `distância de quem faz o primeiro pedido: ${runs.map((r) => r.askMeters.toFixed(0)).join(', ')} m`,
);

// F20: o robô cumpre os 10 pedidos da praça, e 200 sorteios para ver que nenhum pede o impossível.
// Uso: npx vite-node scripts/robo/pedidos-da-praca.ts

import { GARI_TOOL_IDS } from '#configuracao/ferramentas/comum/ferramentas';
import { REQUESTS } from '#configuracao/pedidos/pedidos';
import { residentPose } from '#regras/moradores/moradores';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { offerRequest } from '#regras/pedidos/pedidos';
import { fulfill } from '../../testes/robo/pedidos';
import { acceptRequest } from '../../testes/robo/reabertura';

const PLAZA_RULES = 10;
const DRAWS = 200;

/** Sorteio repetível a partir de um número. */
function dice(seed: number): () => number {
  let value = seed * 2654435761 + 1;
  return () => {
    value = (value * 48271) % 2147483647;
    return value / 2147483647;
  };
}

function cleanArea(state: GameState, area: number): void {
  const record = state.areas[area];
  if (record) record.done = true;
  for (const target of state.targets) if (target.area === area) target.piecesLeft = 0;
  for (const [k, zone] of state.sludge.zones.entries()) {
    if (zone === area) state.sludge.cells[k] = 0;
  }
  state.sludge.left[area] = 0;
}

/** Uma praça adiantada: áreas limpas, moradores presentes e algumas ferramentas. */
function stage(seed: number, areas: number, tools: readonly string[]): GameState {
  const state = createInitialState(seed);
  // Como quem já fez um pedido: o primeiro de todos só vem de quem está perto (F23).
  state.revival.requestsDone = 1;
  for (let area = 0; area < areas; area++) cleanArea(state, area);
  state.revival.repaired[3] = true;
  state.revival.shopOpen[0] = true;
  state.money = 100_000;
  // Quem chegou até aqui já comprou Força: sem ela as áreas do fim levariam dezenas de minutos.
  state.levels.strength = areas * 3;
  for (const tool of GARI_TOOL_IDS) if (tools.includes(tool)) state.tools.levels[tool] = 1;
  return state;
}

/** Pede um sorteio agora, a partir deste instante da partida. */
function draw(state: GameState, seconds: number): boolean {
  Object.assign(state.revival.request, { stage: 'none', lastRule: -1, nextOfferSeconds: 0 });
  state.playSeconds = seconds;
  offerRequest(state, []);
  return state.revival.request.stage === 'offered';
}

/** O robô vai até quem pede, aperta E e cumpre. */
function play(state: GameState): boolean {
  const { request } = state.revival;
  const pose = request.giver ? residentPose(state, request.giver) : null;
  if (!pose) return false;
  acceptRequest({ state, spend: () => {}, revivalSpent: { value: 0 } });
  return fulfill(state);
}

/** A praça menos adiantada em que o jogo oferece este pedido. */
function offerFirst(rule: number): { state: GameState; areas: number } | null {
  for (const areas of [2, 4, 6, 8]) {
    const state = stage(1, areas, GARI_TOOL_IDS);
    for (let seconds = 400; seconds < 1000; seconds++) {
      if (draw(state, seconds) && state.revival.request.rule === rule) return { state, areas };
    }
  }
  return null;
}

let done = 0;
for (let rule = 0; rule < PLAZA_RULES; rule++) {
  const id = REQUESTS[rule]?.id;
  const found = offerFirst(rule);
  if (!found) {
    console.log(`${rule + 1}. ${id}: o jogo não ofereceu`);
    continue;
  }
  const { giver, prizeDollars } = found.state.revival.request;
  const ok = play(found.state);
  if (ok) done += 1;
  console.log(
    `${rule + 1}. ${id} (${giver}, $${prizeDollars}, ${found.areas} áreas limpas): ${ok ? 'cumprido' : 'NÃO cumprido'}`,
  );
}
console.log(`cumpridos: ${done} de ${PLAZA_RULES}`);

const seen = new Map<string, number>();
const failed: string[] = [];
let offered = 0;
for (let n = 1; n <= DRAWS; n++) {
  const roll = dice(n);
  const tools = GARI_TOOL_IDS.filter(() => roll() < 0.4);
  const state = stage(1 + (n % 10), Math.floor(roll() * 8), tools);
  if (!draw(state, 400 + Math.floor(roll() * 6000))) continue;
  offered += 1;
  const id = REQUESTS[state.revival.request.rule]?.id ?? '?';
  seen.set(id, (seen.get(id) ?? 0) + 1);
  if (!play(state)) failed.push(`sorteio ${n}: ${id} com [${tools.join(', ')}]`);
}
console.log(`\nsorteios: ${DRAWS}, com pedido: ${offered}, impossíveis: ${failed.length}`);
console.log([...seen].map(([id, count]) => `${id} ${count}`).join(', '));
for (const line of failed) console.log(line);

// F35: o robô cumpre os 5 pedidos do parque (tópico 194), cada um oferecido pelo próprio jogo.
// Uso: npx vite-node scripts/robo/pedidos-do-parque.ts

import { GARI_TOOL_IDS } from '#configuracao/ferramentas/comum/ferramentas';
import { REQUESTS } from '#configuracao/pedidos/pedidos';
import { residentPose } from '#regras/moradores/moradores';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { offerRequest } from '#regras/pedidos/pedidos';
import { getVisibleRares } from '#regras/raros/raros';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { enterRegion } from '#regras/regioes/regioes';
import { fulfill } from '../../testes/robo/pedidos';
import { acceptRequest } from '../../testes/robo/reabertura';

const SEEDS = 10;
const PARK_RULES = REQUESTS.map((rules, index) => ({ rules, index })).filter(
  (item) => item.rules.region === 'park',
);

function cleanArea(state: GameState, area: number): void {
  const record = state.areas[area];
  if (record) record.done = true;
  for (const target of state.targets) if (target.area === area) target.piecesLeft = 0;
  for (const [k, zone] of state.sludge.zones.entries()) {
    if (zone === area) state.sludge.cells[k] = 0;
  }
  state.sludge.left[area] = 0;
}

/** O parque adiantado: só a área `dirty` para limpar, 3 árvores plantadas e ferramentas na mão. */
function stage(seed: number, dirty: number): GameState {
  const state = createInitialState(seed);
  state.regionsOpen.push('market', 'park');
  enterRegion(state, 'park');
  state.revival.requestsDone = 1;
  for (let area = 0; area < state.areas.length; area++) {
    if (area !== dirty) cleanArea(state, area);
  }
  state.raresFound.push(...getVisibleRares(state));
  for (let i = 0; i < 3 && i < dataOf(state).repairs.length; i++) state.revival.repaired[i] = true;
  state.money = 100_000;
  state.revival.compost = 100;
  state.levels.strength = 18;
  for (const tool of GARI_TOOL_IDS) state.tools.levels[tool] = 1;
  return state;
}

/** Sorteia até o jogo oferecer este pedido. */
function offer(seed: number, rule: number): GameState | null {
  for (const dirty of [-1, 0, 1, 2, 3, 4, 5]) {
    const state = stage(seed, dirty);
    for (let seconds = 1300; seconds < 1400; seconds++) {
      Object.assign(state.revival.request, { stage: 'none', lastRule: -1, nextOfferSeconds: 0 });
      state.playSeconds = seconds;
      offerRequest(state, []);
      const { request } = state.revival;
      if (request.stage === 'offered' && request.rule === rule) return state;
    }
  }
  return null;
}

function play(state: GameState): boolean {
  const { giver } = state.revival.request;
  if (!giver || !residentPose(state, giver)) return false;
  acceptRequest({ state, spend: () => {}, revivalSpent: { value: 0 } });
  return fulfill(state);
}

for (const { rules, index } of PARK_RULES) {
  const marks: string[] = [];
  for (let seed = 1; seed <= SEEDS; seed++) {
    const state = offer(seed, index);
    if (!state) marks.push('não oferecido');
    else marks.push(play(state) ? 'cumprido' : 'NÃO cumprido');
  }
  const done = marks.filter((mark) => mark === 'cumprido').length;
  const failed = marks
    .map((mark, i) => `s${i + 1} ${mark}`)
    .filter((m) => !m.endsWith(' cumprido'));
  console.log(`${rules.id} (${rules.giver}): cumprido em ${done} de ${SEEDS} ${failed.join(', ')}`);
}

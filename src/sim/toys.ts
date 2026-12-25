import { BENCH, SEATS, STALL_RENT, TOY_IDS, TOYS } from '../config/toys';
import type { GameEvent } from './events';
import { dataOf } from './region-data';
import { areasDone } from './regions';
import type { GameState } from './state';

export interface ToysState {
  /** Quais já foram usados nesta sessão (a conquista dos 4 conta daqui). */
  used: string[];
  wasHeld: boolean;
  /** Regiões cuja faixa de "limpa" já saiu nesta sessão. */
  announced: string[];
  /** Segundos de aluguel guardados em cada barraca montada, pelo índice do conserto. */
  stallRentSeconds: Record<number, number>;
}

export const createToys = (): ToysState => ({
  used: [],
  wasHeld: false,
  announced: [],
  stallRentSeconds: {},
});

/** Um banco consertado ao alcance: E senta. */
function nearbyBench(state: GameState): string | null {
  const { player } = state;
  const { repairs } = dataOf(state);
  for (const [index, rule] of repairs.entries()) {
    const seat = SEATS.find((item) => item.model === rule.whole);
    if (!seat || !state.revival.repaired[index]) continue;
    // Os brinquedos do parque têm o seu próprio uso (e contam para a conquista).
    if (rule.slotId && (TOYS.slotIds as readonly string[]).includes(rule.slotId)) continue;
    if (Math.hypot(player.x - rule.x, player.z - rule.z) <= BENCH.reachMeters) return seat.id;
  }
  return null;
}

/** Onde a câmera se senta: o assento consertado mais perto com este `id`. */
export function seatOf(state: GameState, id: string): { x: number; z: number } | null {
  const model = SEATS.find((item) => item.id === id)?.model;
  if (!model) return null;
  const { player } = state;
  const mine = dataOf(state).repairs.filter(
    (rule, index) => rule.whole === model && state.revival.repaired[index],
  );
  const far = (rule: { x: number; z: number }) => Math.hypot(player.x - rule.x, player.z - rule.z);
  const nearest = [...mine].sort((a, b) => far(a) - far(b))[0];
  return nearest ? { x: nearest.x, z: nearest.z } : null;
}

/** O brinquedo ao alcance: um dos montados ou o coreto. Só no parque. */
export function nearbyToy(state: GameState): string | null {
  const { player } = state;
  const bench = nearbyBench(state);
  if (bench) return bench;
  if (state.region !== 'park') return null;
  const gazebo = TOYS.gazebo;
  if (Math.hypot(player.x - gazebo.x, player.z - gazebo.z) <= gazebo.reachMeters) return gazebo.id;
  const { repairs } = dataOf(state);
  for (const [index, rule] of repairs.entries()) {
    if (!rule.slotId || !(TOYS.slotIds as readonly string[]).includes(rule.slotId)) continue;
    if (!state.revival.repaired[index]) continue;
    if (Math.hypot(player.x - rule.x, player.z - rule.z) <= TOYS.reachMeters) return rule.slotId;
  }
  return null;
}

/** Aperta E perto de um brinquedo: usa, uma vez por aperto. */
export function updateToys(state: GameState, holdE: boolean, events: GameEvent[]): void {
  const press = holdE && !state.toys.wasHeld;
  state.toys.wasHeld = holdE;
  if (!press) return;
  const id = nearbyToy(state);
  if (!id) return;
  const toy = (TOY_IDS as readonly string[]).includes(id);
  if (toy && !state.toys.used.includes(id)) state.toys.used.push(id);
  events.push({ type: 'toyUsed', id });
}

/** A faixa de região limpa: sai uma vez, na feira e no parque, quando a última área termina. */
export function announceRegionClean(state: GameState, events: GameEvent[]): void {
  const { region } = state;
  if (region === 'plaza' || state.toys.announced.includes(region)) return;
  if (areasDone(state, region) < dataOf(state).areas.length) return;
  state.toys.announced.push(region);
  events.push({ type: 'regionCleaned', region });
}

/** O aluguel das barracas montadas: junta com o tempo e cai na mão de quem passa perto. */
export function updateStallRent(state: GameState, dtSeconds: number, events: GameEvent[]): void {
  if (state.region === 'plaza') return;
  const cap = STALL_RENT.maxMinutes * 60;
  const { stallRentSeconds } = state.toys;
  for (const [index, rule] of dataOf(state).repairs.entries()) {
    if (!rule.assemble || rule.plant || rule.slotId?.startsWith('stall') !== true) continue;
    if (!state.revival.repaired[index]) continue;
    const saved = Math.min(cap, (stallRentSeconds[index] ?? 0) + dtSeconds);
    stallRentSeconds[index] = saved;
    if (Math.hypot(state.player.x - rule.x, state.player.z - rule.z) > STALL_RENT.passMeters)
      continue;
    const money = Math.floor((saved / 60) * rule.priceDollars * STALL_RENT.rentPerMinuteShare);
    if (money <= 0) continue;
    state.money += money;
    stallRentSeconds[index] = 0;
    events.push({ type: 'stallRent', money });
  }
}

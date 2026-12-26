import { BENCH, SEATING, SEATS, STALL_RENT, TOY_IDS, TOYS } from '#configuracao/parque/brinquedos';
import { TOY_MOTION } from '#configuracao/parque/movimento-dos-brinquedos';
import { toyRule, toyWorld, toyYaw } from '#regras/parque/movimento-dos-brinquedos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { areasDone } from '#regras/regioes/regioes';

export interface ToysState {
  /** O brinquedo em que a pessoa está agora. */
  ride?: ToyRiding | undefined;
  /** Quais já foram usados nesta sessão (a conquista dos 4 conta daqui). */
  used: string[];
  wasHeld: boolean;
  /** Regiões cuja faixa de "limpa" já saiu nesta sessão. */
  announced: string[];
  /** Segundos de aluguel guardados em cada barraca montada, pelo índice do conserto. */
  stallRentSeconds: Record<number, number>;
}

export interface ToyRiding {
  id: string;
  seconds: number;
  /** Onde a pessoa estava ao subir: andar sai do brinquedo. */
  fromX: number;
  fromZ: number;
  /** Na gangorra: o Léo vem para a outra ponta. */
  partner: boolean;
}

/** Começa o passeio: vira a pessoa para o lado do brinquedo. */
function mount(state: GameState, id: string): void {
  const { player } = state;
  if (id !== TOYS.gazebo.id) {
    player.yaw = toyYaw(id);
    state.previousPlayer.yaw = player.yaw;
    player.pitch = 0;
  }
  const rule = toyRule(id);
  const partner =
    id === TOY_MOTION.seesaw.id &&
    rule !== null &&
    Math.hypot(rule.x - TOYS.gazebo.x, rule.z - TOYS.gazebo.z) <= TOY_MOTION.seesaw.partnerMeters;
  state.toys.ride = { id, seconds: 0, fromX: player.x, fromZ: player.z, partner };
}

/** Sai quem andou; do coreto, quem se afastou; o escorregador acaba sozinho, lá embaixo. */
function rideOn(state: GameState, dtSeconds: number): void {
  const { ride } = state.toys;
  if (!ride) return;
  ride.seconds += dtSeconds;
  const { player } = state;
  const { gazebo } = TOYS;
  const left =
    ride.id === gazebo.id
      ? Math.hypot(player.x - gazebo.x, player.z - gazebo.z) > gazebo.reachMeters
      : Math.hypot(player.x - ride.fromX, player.z - ride.fromZ) > SEATING.standMeters;
  const { climbSeconds, downSeconds } = TOY_MOTION.slide;
  if (left) state.toys.ride = undefined;
  else if (ride.id === TOY_MOTION.slide.id && ride.seconds >= climbSeconds + downSeconds) {
    slideOut(state);
  }
}

/** Sai pela ponta da rampa, ainda com embalo. */
function slideOut(state: GameState): void {
  const { id, exitMeters, exitMetersPerSecond } = TOY_MOTION.slide;
  const exit = toyWorld(id, { x: 0, y: 0, z: exitMeters });
  const ahead = toyWorld(id, { x: 0, y: 0, z: exitMeters + 1 });
  Object.assign(state.player, { x: exit.x, z: exit.z });
  Object.assign(state.previousPlayer, { x: exit.x, z: exit.z });
  state.motion.vx = (ahead.x - exit.x) * exitMetersPerSecond;
  state.motion.vz = (ahead.z - exit.z) * exitMetersPerSecond;
  state.toys.ride = undefined;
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
  // No brinquedo não há outro para oferecer (o coreto conta: já se está nele).
  if (state.toys.ride) return null;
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
export function updateToys(
  state: GameState,
  holdE: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  rideOn(state, dtSeconds);
  const press = holdE && !state.toys.wasHeld;
  state.toys.wasHeld = holdE;
  if (!press || state.toys.ride) return;
  const id = nearbyToy(state);
  if (!id) return;
  const toy = (TOY_IDS as readonly string[]).includes(id);
  if (toy && !state.toys.used.includes(id)) state.toys.used.push(id);
  if (toy) mount(state, id);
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

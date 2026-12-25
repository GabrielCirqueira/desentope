import {
  GATHER_OFFSETS,
  PARTY,
  PASSERS,
  RESIDENT,
  RESIDENTS,
  type ResidentId,
  type ResidentRules,
  STOPS_BY_REGION,
} from '../config/residents';
import { REVIVAL } from '../config/revival';
import { SHOPPING } from '../config/shoppers';
import { dataOf } from './region-data';
import { fishSellerPose, runnerPose, shoppingPose } from './shoppers';
import type { GameState } from './state';
import { circlingPose, seatedResident, seesawPartner } from './visitors';

export interface ResidentPose {
  /** Na roda da festa: vai direto para o lugar, sem vir andando. */
  party?: boolean;
  /** Passos mais ligeiros (o Léo na feira). */
  running?: boolean;
  sitting?: boolean;
  /** Assento mais alto que um banco comum, em metros. */
  seatLift?: number;
  x: number;
  z: number;
  moving: boolean;
  /** Para onde olha, em radianos (0 = para +z). */
  facing: number;
}

/** Quem já chegou à praça, pela regra de cada um (tópico 170). */
export function residentArrived(state: GameState, id: ResidentId): boolean {
  const { revival } = state;
  // Na feira todos vêm quando a primeira barraca é montada.
  if (state.region !== 'plaza') return revival.repaired.some(Boolean);
  switch (id) {
    case 'cida':
      return state.playSeconds >= RESIDENT.cidaArrivalSeconds;
    case 'jorge':
      return revival.repaired.some(Boolean);
    case 'manoel':
      return revival.shopOpen[0] === true;
    case 'leo':
      return state.areas[1]?.done === true;
  }
}

/** O final: parado em volta da fonte, olhando para ela. */
function gathered(id: ResidentId): ResidentPose {
  const [dx, dz] = GATHER_OFFSETS[id];
  const { x, z } = REVIVAL.fountain;
  return { x: x + dx, z: z + dz, moving: false, facing: Math.atan2(-dx, -dz), party: true };
}

const partying = (state: GameState): boolean =>
  state.region === 'plaza' && (state.revival.partySeconds ?? 0) > 0;

/** Na festa, os quatro moradores e quem passeia fazem uma roda em volta da fonte. */
function inParty(state: GameState, seat: number): ResidentPose {
  const fountain = dataOf(state).repairs[PARTY.fountainRepair];
  const { x, z } = fountain ?? REVIVAL.fountain;
  const angle = (seat / (RESIDENTS.length + PASSERS.length)) * Math.PI * 2;
  const dx = Math.sin(angle) * PARTY.radiusMeters;
  const dz = Math.cos(angle) * PARTY.radiusMeters;
  return { x: x + dx, z: z + dz, moving: false, facing: Math.atan2(-dx, -dz), party: true };
}

/** O vaivém entre duas paradas, esperando em cada uma. `t` é o tempo dentro do ciclo. */
function pace(stops: ResidentRules['stops'], t: number): ResidentPose {
  const [[ax, az], [bx, bz]] = stops;
  const walk = Math.max(0.1, Math.hypot(bx - ax, bz - az)) / RESIDENT.walkMetersPerSecond;
  const moment = t % (2 * (RESIDENT.pauseSeconds + walk));
  const back = moment >= RESIDENT.pauseSeconds + walk;
  const stretch = moment - (back ? RESIDENT.pauseSeconds + walk : 0);
  const moving = stretch >= RESIDENT.pauseSeconds;
  const share = moving ? (stretch - RESIDENT.pauseSeconds) / walk : 0;
  const along = back ? 1 - share : share;
  const dir = Math.atan2(bx - ax, bz - az);
  return {
    x: ax + (bx - ax) * along,
    z: az + (bz - az) * along,
    moving,
    facing: back ? dir + Math.PI : dir,
  };
}

/** Na feira quem compra, atende ou corre não fica no vaivém. `null` = segue o vaivém. */
function atMarket(state: GameState, id: ResidentId, frozen: boolean): ResidentPose | null {
  if (state.region !== 'market') return null;
  const seconds = frozen ? 0 : state.playSeconds;
  if (id === 'cida') return shoppingPose(state, SHOPPING.cida, seconds);
  if (id === 'jorge') return fishSellerPose(state);
  if (id === 'leo') return frozen ? { ...runnerPose(0), moving: false } : runnerPose(seconds);
  return null;
}

/** No parque o Seu Jorge e a Dona Cida sentam, e o Léo corre. */
function atPark(state: GameState, id: ResidentId, frozen: boolean): ResidentPose | null {
  if (state.region !== 'park') return null;
  if (id !== 'leo') return seatedResident(state, id);
  if (frozen) return { ...circlingPose(0), moving: false };
  return seesawPartner(state) ?? circlingPose(state.playSeconds);
}

/** Os dois fregueses da feira. */
export function customerPose(state: GameState, index: number): ResidentPose | null {
  const who = SHOPPING.customers[index];
  return who && state.region === 'market' ? shoppingPose(state, who) : null;
}

/** Onde o morador está agora: anda entre as duas paradas e espera em cada uma. */
export function residentPose(state: GameState, id: ResidentId): ResidentPose | null {
  if (state.finished && state.region === 'plaza') return gathered(id);
  if (partying(state))
    return inParty(
      state,
      RESIDENTS.findIndex((rules) => rules.id === id),
    );
  if (!residentArrived(state, id)) return null;
  const index = RESIDENTS.findIndex((rules) => rules.id === id);
  const rules = RESIDENTS[index];
  if (!rules) return null;
  const stops = state.region === 'plaza' ? rules.stops : STOPS_BY_REGION[state.region][rules.id];
  const { request } = state.revival;
  const frozen = request.stage !== 'none' && request.giver === id;
  const special = atMarket(state, id, frozen) ?? atPark(state, id, frozen);
  return special ?? pace(stops, frozen ? 0 : state.playSeconds + index * 17);
}

/** Quem veio passear na praça, se já há lojas abertas para isso. */
export function passerPose(state: GameState, index: number): ResidentPose | null {
  const rules = PASSERS[index];
  if (!rules || state.region !== 'plaza') return null;
  if (partying(state)) return inParty(state, RESIDENTS.length + index);
  if (state.revival.shopOpen.filter(Boolean).length < rules.shops) return null;
  return pace(rules.stops, state.playSeconds + index * 29 + 11);
}

/** Quem está pedindo ou já pediu o chamado de agora. */
export const requestGiver = (state: GameState): ResidentId | null => state.revival.request.giver;

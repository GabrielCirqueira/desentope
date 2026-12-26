// Onde estão o cachorro e o gato e o que fazem (F18). Não são salvos: voltam sozinhos.

import { PLAYER } from '#configuracao/jogador/corpo';
import { CAT, DOG, PETS } from '#configuracao/moradores/bichos';
import { PARK_LIFE } from '#configuracao/parque/visitantes';
import { REQUEST, REQUESTS } from '#configuracao/pedidos/pedidos';
import { hasSludgeAt } from '#regras/lodo/lodo';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { getHiddenRareNear } from '#regras/raros/pista-de-raro';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface Pet {
  shown: boolean;
  x: number;
  z: number;
  facing: number;
  moving: boolean;
  /** Segundos que faltam do carinho. */
  petted: number;
}

export interface PetsState {
  dog: Pet & {
    sitting: boolean;
    /** Segundos que faltam apontando; acima de zero, ele está parado olhando o raro. */
    pointing: number;
    pointWait: number;
  };
  cat: Pet & { spot: number; sleeping: boolean; fleeing: boolean; moveWait: number };
  /** A opção "Cachorro acompanha". */
  companion: boolean;
  wasHeld: boolean;
}

const pet = (): Pet => ({ shown: false, x: 0, z: 0, facing: 0, moving: false, petted: 0 });

export const createPets = (): PetsState => ({
  dog: { ...pet(), sitting: false, pointing: 0, pointWait: 0 },
  cat: { ...pet(), spot: 0, sleeping: true, fleeing: false, moveWait: CAT.moveEverySeconds },
  companion: true,
  wasHeld: false,
});

/** Anda até o ponto sem atravessar o que tem corpo; devolve quanto ainda falta. */
function walkTo(state: GameState, body: Pet, x: number, z: number, step: number): number {
  const dx = x - body.x;
  const dz = z - body.z;
  const left = Math.hypot(dx, dz);
  body.moving = left > 0.05 && step > 0;
  if (!body.moving) return left;
  const share = Math.min(1, step / left);
  const nextX = body.x + dx * share;
  const nextZ = body.z + dz * share;
  const { obstacles } = dataOf(state);
  body.facing = Math.atan2(dx, dz);
  if (!obstacles.hits(nextX, nextZ)) {
    body.x = nextX;
    body.z = nextZ;
  } else if (!obstacles.hits(nextX, body.z)) body.x = nextX;
  else if (!obstacles.hits(body.x, nextZ)) body.z = nextZ;
  else body.moving = false;
  return left * (1 - share);
}

/** Depois de achado ele segue a pessoa; antes, fica com o Léo ou onde foi perdido. */
function followsPlayer(state: GameState): boolean {
  const found = state.revival.dogFound || state.region !== 'plaza';
  return found && state.pets.companion;
}

function waitWithLeo(state: GameState): void {
  const { dog } = state.pets;
  const leo = residentPose(state, 'leo');
  dog.shown = leo !== null;
  if (!leo) return;
  const found = state.revival.dogFound || state.region !== 'plaza';
  const [spotX, spotZ] = REQUEST.spotXz[1] ?? [0, 0];
  dog.x = found ? leo.x - Math.sin(leo.facing) : spotX;
  dog.z = found ? leo.z - Math.cos(leo.facing) : spotZ;
  dog.facing = found ? leo.facing : 0.8;
  dog.moving = found && leo.moving;
  dog.sitting = !dog.moving;
}

/** Para, late duas vezes e olha para o raro que ainda falta. */
function point(state: GameState, dt: number, events: GameEvent[]): boolean {
  const { dog } = state.pets;
  dog.pointWait -= dt;
  if (dog.pointing > 0) {
    const before = DOG.pointSeconds - dog.pointing;
    dog.pointing -= dt;
    const second = DOG.secondBarkSeconds;
    if (before < second && before + dt >= second) events.push({ type: 'dogBarked' });
    return true;
  }
  if (dog.pointWait > 0) return false;
  const rare = getHiddenRareNear(state, DOG.pointMeters, dog);
  if (!rare) return false;
  dog.pointing = DOG.pointSeconds;
  dog.pointWait = DOG.pointEverySeconds;
  dog.facing = Math.atan2(rare.x - dog.x, rare.z - dog.z);
  dog.moving = false;
  dog.sitting = false;
  events.push({ type: 'dogBarked' });
  return true;
}

/** No pedido do osso ele vai até o monte, para e late olhando para ele. */
function seekBone(state: GameState, dt: number, events: GameEvent[]): boolean {
  const { dog } = state.pets;
  const { request } = state.revival;
  const pile = state.targets[request.targetIndex];
  if (request.stage !== 'accepted' || !REQUESTS[request.rule]?.bone || !pile) return false;
  const { standMeters, barkEverySeconds } = PARK_LIFE.bone;
  const away = Math.hypot(pile.x - dog.x, pile.z - dog.z);
  dog.sitting = false;
  if (away > standMeters) {
    const speed = DOG.trotMetersPerSecond * dt;
    walkTo(state, dog, pile.x, pile.z, Math.min(speed, away - standMeters));
    if (dog.moving) return true;
  }
  dog.moving = false;
  dog.facing = Math.atan2(pile.x - dog.x, pile.z - dog.z);
  dog.pointWait -= dt;
  if (dog.pointWait <= 0) {
    dog.pointWait = barkEverySeconds;
    events.push({ type: 'dogBarked' });
  }
  return true;
}

function follow(state: GameState, dt: number, events: GameEvent[]): void {
  const { dog } = state.pets;
  const { player, motion } = state;
  const away = Math.hypot(player.x - dog.x, player.z - dog.z);
  if (!dog.shown || away > DOG.jumpAfterMeters) {
    dog.shown = true;
    // Atrás da pessoa; se ali há um canteiro ou uma parede, no lugar dela.
    const x = player.x + Math.sin(player.yaw) * 1.5;
    const z = player.z + Math.cos(player.yaw) * 1.5;
    const blocked = dataOf(state).obstacles.hits(x, z);
    dog.x = blocked ? player.x : x;
    dog.z = blocked ? player.z : z;
    return;
  }
  if (seekBone(state, dt, events) || point(state, dt, events)) return;
  const still = Math.hypot(motion.vx, motion.vz) < DOG.stillMetersPerSecond;
  // A folga evita que um resto de conta o deixe andando parado, sem nunca sentar.
  if (away <= DOG.followMeters + 0.1) {
    dog.moving = false;
    // Vira para a pessoa uma vez, ao sentar; depois fica quieto.
    if (still && !dog.sitting) dog.facing = Math.atan2(player.x - dog.x, player.z - dog.z);
    dog.sitting = still;
    return;
  }
  dog.sitting = false;
  const speed = away > DOG.runAfterMeters ? DOG.runMetersPerSecond : DOG.trotMetersPerSecond;
  walkTo(state, dog, player.x, player.z, Math.min(speed * dt, away - DOG.followMeters));
}

/** O primeiro lugar limpo a partir de `from`; fugindo, o mais longe da pessoa. */
function nextSpot(state: GameState, from: number, fleeing: boolean): number {
  const spots = CAT.spots[state.region];
  const clean = spots
    .map((spot, index) => ({ spot, index }))
    .filter(({ spot }) => state.region !== 'plaza' || !hasSludgeAt(state.sludge, spot[0], spot[1]));
  if (clean.length === 0) return from;
  if (!fleeing) return (clean.find(({ index }) => index > from) ?? clean[0])?.index ?? from;
  const { player } = state;
  const far = ([x, z]: readonly [number, number]) => Math.hypot(x - player.x, z - player.z);
  return [...clean].sort((a, b) => far(b.spot) - far(a.spot))[0]?.index ?? from;
}

function scared(state: GameState): boolean {
  const { player, motion, pets } = state;
  const running = Math.hypot(motion.vx, motion.vz) > PLAYER.walkMetersPerSecond * 1.15;
  return running && Math.hypot(player.x - pets.cat.x, player.z - pets.cat.z) < CAT.scareMeters;
}

function moveCat(state: GameState, dt: number): void {
  const { cat } = state.pets;
  const spots = CAT.spots[state.region];
  // O gato aparece depois do primeiro conserto.
  const was = cat.shown;
  cat.shown = state.revival.repaired.some(Boolean);
  if (!cat.shown) return;
  if (!was) {
    cat.spot = nextSpot(state, -1, false);
    [cat.x, cat.z] = spots[cat.spot] ?? [0, 0];
  }
  cat.moveWait -= dt;
  const flee = !cat.fleeing && scared(state);
  if (flee || cat.moveWait <= 0) {
    cat.spot = nextSpot(state, cat.spot, flee);
    cat.fleeing = flee;
    cat.moveWait = CAT.moveEverySeconds;
  }
  const [x, z] = spots[cat.spot] ?? [cat.x, cat.z];
  const speed = cat.fleeing ? CAT.fleeMetersPerSecond : CAT.walkMetersPerSecond;
  const left = walkTo(state, cat, x, z, speed * dt);
  // Encostou em alguma coisa: dorme ali mesmo.
  cat.sleeping = left < 0.2 || !cat.moving;
  if (cat.sleeping) cat.fleeing = cat.moving = false;
}

/** E perto de um deles faz carinho. */
function stroke(state: GameState, holdE: boolean, events: GameEvent[]): void {
  const { pets, player } = state;
  const press = holdE && !pets.wasHeld;
  pets.wasHeld = holdE;
  if (!press) return;
  for (const who of ['dog', 'cat'] as const) {
    const body = pets[who];
    if (!body.shown || Math.hypot(player.x - body.x, player.z - body.z) > PETS.petMeters) continue;
    body.petted = PETS.petSeconds;
    events.push({ type: 'petted', pet: who });
    return;
  }
}

export function updatePets(
  state: GameState,
  holdE: boolean,
  dt: number,
  events: GameEvent[],
): void {
  const { pets } = state;
  if (followsPlayer(state)) follow(state, dt, events);
  else waitWithLeo(state);
  moveCat(state, dt);
  stroke(state, holdE, events);
  pets.dog.petted -= dt;
  pets.cat.petted -= dt;
}

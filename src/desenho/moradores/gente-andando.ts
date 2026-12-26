// Quem anda pela cidade: chega pelo canto da rua, olha, acena, comemora e senta.
import type { ModelName } from '#configuracao/cena/modelos';
import { type COMPANY, RESIDENTS_VIEW as VIEW } from '#configuracao/moradores/moradores-na-tela';
import { lookAtPlayer, type Mood, move } from '#desenho/moradores/movimentos';
import { type Body, type createCrowd, restingBody } from '#desenho/moradores/multidao';
import { hasSludgeAt } from '#regras/lodo/lodo';
import type { ResidentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

type Crowd = ReturnType<typeof createCrowd>;

/** Onde a regra quer a pessoa, e se ela chama. */
export type Wanted = ResidentPose & { calling?: boolean };

interface Person {
  body: Body;
  mood: Mood;
  shown: boolean;
  /** Ainda vem andando do canto da rua. */
  arriving: boolean;
}

const person = (model: ModelName, seat: number): Person => ({
  body: restingBody(model, seat),
  mood: { moving: false, sitting: false, waving: 0, cheering: 0 },
  shown: false,
  arriving: false,
});

const ground = (state: GameState, x: number, z: number): number =>
  dataOf(state).ground.heightAt(x, z) ?? 0;

/** Um passo desde o canto até o lugar dele. */
function arrive(item: Person, pose: ResidentPose, state: GameState, seconds: number): void {
  const { body, mood } = item;
  const dx = pose.x - body.x;
  const dz = pose.z - body.z;
  const left = Math.hypot(dx, dz);
  const speed = pose.running ? VIEW.arrival.runMetersPerSecond : VIEW.arrival.metersPerSecond;
  const step = speed * seconds;
  if (left <= step) {
    item.arriving = false;
    return;
  }
  const x = body.x + (dx / left) * step;
  const z = body.z + (dz / left) * step;
  // Morador não pisa em lodo: espera antes de entrar nele. O canto de onde ele vem pode estar sujo,
  // e então ele sai de lá mesmo assim, senão nunca chegaria.
  const dirty = (atX: number, atZ: number) => hasSludgeAt(state.sludge, atX, atZ);
  if (state.region === 'plaza' && !dirty(body.x, body.z) && dirty(x, z)) {
    mood.moving = false;
    return;
  }
  body.x = x;
  body.z = z;
  body.facing = Math.atan2(dx, dz);
}

/** Leva a pessoa até onde a regra a quer; sem lugar (lodo no caminho), ela fica parada. */
function follow(item: Person, pose: Wanted, state: GameState, seconds: number): void {
  const { body, mood } = item;
  const jump = Math.hypot(pose.x - body.x, pose.z - body.z);
  if (pose.party) item.arriving = false;
  else if (jump > VIEW.arrival.jumpMeters) item.arriving = true;
  mood.moving = pose.moving || item.arriving;
  if (item.arriving) arrive(item, pose, state, seconds);
  else {
    body.x = pose.x;
    body.z = pose.z;
    body.facing = pose.facing;
  }
}

/** Quem aparece no meio da partida vem do canto; quem já estava na partida aberta, não. */
function enter(item: Person, pose: ResidentPose, late: boolean): void {
  item.shown = true;
  item.arriving = late;
  item.body.x = late ? Math.sign(pose.x || 1) * VIEW.arrival.cornerX : pose.x;
  item.body.z = late ? Math.sign(pose.z || 1) * VIEW.arrival.cornerZ : pose.z;
  item.body.facing = pose.facing;
}

export function createPeople(models: readonly ModelName[]) {
  const people = models.map(person);
  const guests = new Map<number, Person>();
  let clock = 0;
  let waveIn = 0;
  // Cada partida aberta traz uma lista de alvos nova; o objeto do estado é sempre o mesmo.
  let loaded: GameState['targets'] | null = null;

  function greet(item: Person, state: GameState): void {
    const { body, mood } = item;
    if (waveIn > 0 || mood.moving || mood.cheering > 0) return;
    if (Math.hypot(state.player.x - body.x, state.player.z - body.z) > VIEW.wave.meters) return;
    mood.waving = VIEW.wave.seconds;
    waveIn = VIEW.wave.everySeconds;
  }

  /** Um quadro de quem já apareceu: anda, gasta o aceno e a festa, e acena de novo. */
  function step(item: Person, pose: Wanted | null, state: GameState, seconds: number): void {
    const { body, mood } = item;
    if (pose) follow(item, pose, state, seconds);
    else mood.moving = false;
    mood.sitting = pose?.sitting === true && !mood.moving;
    mood.waving -= seconds;
    mood.cheering -= seconds;
    body.y = ground(state, body.x, body.z) + (mood.sitting ? (pose?.seatLift ?? 0) : 0);
    if (pose?.calling) mood.waving = 1;
    else greet(item, state);
  }

  /** Partida aberta agora: ninguém está no meio de um aceno nem de uma festa. */
  function reset(): void {
    waveIn = 0;
    for (const item of people) {
      item.shown = false;
      item.mood.waving = item.mood.cheering = 0;
    }
  }

  return {
    walk(
      crowd: Crowd,
      state: GameState,
      poseOf: (index: number) => Wanted | null,
      seconds: number,
    ): void {
      clock += seconds;
      waveIn -= seconds;
      const late = loaded === state.targets;
      if (!late) reset();
      loaded = state.targets;
      for (const [index, item] of people.entries()) {
        const pose = poseOf(index);
        if (pose && !item.shown) enter(item, pose, late);
        if (!item.shown) continue;
        step(item, pose, state, seconds);
        const pace = pose?.running ? VIEW.runSwingFaster : 1;
        move(item.body, item.mood, clock * pace + index);
        lookAtPlayer(item.body, state.player);
        crowd.add(item.body);
      }
    },
    company(crowd: Crowd, state: GameState, list: typeof COMPANY, seconds: number): void {
      for (const [index, who] of list.entries()) {
        const spot = dataOf(state).repairs[who.repair];
        if (!spot || state.revival.repaired[who.repair] !== true) continue;
        const item = guests.get(index) ?? person(who.model, index + people.length);
        guests.set(index, item);
        const { body } = item;
        body.x = spot.x + who.dx;
        body.z = spot.z + who.dz;
        body.y = ground(state, body.x, body.z);
        body.facing = who.facing;
        item.mood.sitting = who.sit;
        item.mood.cheering -= seconds;
        move(body, item.mood, clock + index);
        lookAtPlayer(body, state.player);
        crowd.add(body);
      }
    },
    /** O corpo de quem está na tela, para o que ele leva junto. */
    bodyOf: (index: number): Body | null => (people[index]?.shown ? people[index].body : null),
    celebrate(): void {
      for (const item of [...people, ...guests.values()]) item.mood.cheering = VIEW.cheer.seconds;
    },
  };
}

export type Townsfolk = ReturnType<typeof createPeople>;

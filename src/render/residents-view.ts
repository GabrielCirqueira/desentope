import { Mesh, MeshBasicMaterial, type Object3D, OctahedronGeometry } from 'three';
import type { ModelName } from '../config/models';
import { REQUEST } from '../config/requests';
import { PASSERS, RESIDENTS } from '../config/residents';
import { COMPANY, RESIDENTS_VIEW as VIEW } from '../config/residents-view';
import type { GameEvent } from '../sim/events';
import type { Ground } from '../sim/ground';
import { dataOf } from '../sim/region-data';
import { passerPose, residentPose } from '../sim/residents';
import { hasSludgeAt } from '../sim/sludge';
import type { GameState } from '../sim/state';
import { createCrowd } from './crowd';
import type { ModelStore } from './model-loader';
import { createPeople, type Townsfolk, type Wanted } from './townsfolk';

/** Os modelos de gente e de bicho, para a carga da abertura. */
export function getResidentModels(): ModelName[] {
  return [...RESIDENTS.map((rules) => rules.model), 'dog', 'cat'];
}

interface Pet {
  model: Object3D;
}

function pet(scene: Object3D, models: ModelStore, name: ModelName): Pet {
  const model = models.getLightModel(name).clone();
  model.visible = false;
  scene.add(model);
  return { model };
}

function place(item: Pet, x: number, z: number, facing: number, ground: Ground): void {
  item.model.position.set(x, ground.heightAt(x, z) ?? 0, z);
  item.model.rotation.y = facing;
}

function placePets(
  state: GameState,
  pets: { dog: Pet; cat: Pet },
  spot: readonly [number, number],
): void {
  const { dog, cat } = pets;
  const ground = dataOf(state).ground;
  const leo = residentPose(state, 'leo');
  dog.model.visible = leo !== null;
  // Fora da praça não há ponto marcado para o cachorro: ele fica sempre ao lado do Léo.
  if (leo && (state.revival.dogFound || state.region !== 'plaza')) {
    const x = leo.x - Math.sin(leo.facing) * VIEW.dogFollowMeters;
    const z = leo.z - Math.cos(leo.facing) * VIEW.dogFollowMeters;
    place(dog, x, z, leo.facing, ground);
  } else if (leo) place(dog, spot[0], spot[1], 0.8, ground);
  cat.model.visible = state.revival.repaired.some(Boolean);
  place(cat, VIEW.catSpot.x, VIEW.catSpot.z, VIEW.catSpot.rotationY, ground);
}

function placeMarker(state: GameState, marker: Mesh, clock: number): void {
  const { request } = state.revival;
  const pose =
    request.stage === 'offered' && request.giver ? residentPose(state, request.giver) : null;
  marker.visible = pose !== null;
  if (!pose) return;
  const bob = Math.sin(clock * VIEW.marker.bobHertz * Math.PI * 2) * VIEW.marker.bobMeters;
  const y = (dataOf(state).ground.heightAt(pose.x, pose.z) ?? 0) + VIEW.marker.heightMeters + bob;
  marker.position.set(pose.x, y, pose.z);
  marker.rotation.y = clock * VIEW.marker.spinRadiansPerSecond;
}

/** Onde cada um quer estar: os quatro moradores, quem passeia e quem usa os consertos. */
function wanted(state: GameState, index: number): Wanted | null {
  const rules = RESIDENTS[index];
  if (rules) {
    const pose = residentPose(state, rules.id);
    // Morador não pisa em lodo: se o caminho sujou, ele para e espera.
    if (pose?.moving && state.region === 'plaza' && hasSludgeAt(state.sludge, pose.x, pose.z))
      return null;
    // Fora da praça, quem espera parado senta (tópico 194).
    const sitting = state.region !== 'plaza' && VIEW.sitters.includes(rules.id);
    return pose && { ...pose, sitting };
  }
  const pose = passerPose(state, index - RESIDENTS.length);
  return pose?.moving && hasSludgeAt(state.sludge, pose.x, pose.z) ? null : pose;
}

export interface ResidentsView {
  update(state: GameState, seconds: number): void;
  react(event: GameEvent): void;
}

/** A gente da praça, o cachorro e o gato: só aparecem quando a regra do jogo os traz. */
export function createResidents(scene: Object3D, models: ModelStore): ResidentsView {
  const crowd = createCrowd(scene, models, ['grandma', 'man', 'baker', 'kid']);
  const walkers: Townsfolk = createPeople([
    ...RESIDENTS.map((rules) => rules.model),
    ...PASSERS.map((rules) => rules.model),
  ]);
  const pets = { dog: pet(scene, models, 'dog'), cat: pet(scene, models, 'cat') };
  const spot = REQUEST.spotXz[1] ?? [0, 0];
  const marker = new Mesh(
    new OctahedronGeometry(VIEW.marker.sizeMeters),
    new MeshBasicMaterial({ color: VIEW.marker.color }),
  );
  marker.visible = false;
  scene.add(marker);
  let clock = 0;
  return {
    update(state, seconds) {
      clock += seconds;
      crowd.clear();
      walkers.walk(crowd, state, (index) => wanted(state, index), seconds);
      if (state.region === 'plaza') walkers.company(crowd, state, COMPANY, seconds);
      crowd.commit();
      placePets(state, pets, spot);
      placeMarker(state, marker, clock);
    },
    react(event) {
      if (
        event.type === 'areaCleared' ||
        event.type === 'shopOpened' ||
        event.type === 'repairDone'
      )
        walkers.celebrate();
    },
  };
}

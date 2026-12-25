import { Group, Mesh, MeshBasicMaterial, type Object3D, OctahedronGeometry } from 'three';
import type { ModelName } from '../config/models';
import { REQUEST } from '../config/requests';
import { RESIDENTS } from '../config/residents';
import { RESIDENTS_VIEW as VIEW } from '../config/residents-view';
import type { Ground } from '../sim/ground';
import { dataOf } from '../sim/region-data';
import { residentPose } from '../sim/residents';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

/** Os modelos de gente e de bicho, para a carga da abertura. */
export function getResidentModels(): ModelName[] {
  return [...RESIDENTS.map((rules) => rules.model), 'dog', 'cat'];
}

interface Person {
  group: Group;
  limbs: { name: string; sign: number }[];
  model: Object3D;
}

const LIMBS = [
  { name: 'arm-l', sign: 1 },
  { name: 'arm-r', sign: -1 },
  { name: 'leg-l', sign: -1 },
  { name: 'leg-r', sign: 1 },
] as const;

function person(scene: Object3D, models: ModelStore, name: ModelName): Person {
  const group = new Group();
  const model = models.getLightModel(name).clone();
  group.add(model);
  group.visible = false;
  scene.add(group);
  return { group, limbs: [...LIMBS], model };
}

function place(
  item: Person,
  at: { x: number; z: number; facing: number; bob: number },
  ground: Ground,
): void {
  const { x, z, facing, bob } = at;
  item.group.position.set(x, (ground.heightAt(x, z) ?? 0) + bob, z);
  item.group.rotation.y = facing;
}

/** A altura do morador: anda reto, espera respirando e, fora da praça, alguns sentam. */
function bobOf(state: GameState, id: string, moving: boolean, clock: number): number {
  if (moving) return 0;
  const breathe = Math.sin(clock * VIEW.idleBobHertz * Math.PI * 2) * VIEW.idleBobMeters;
  const sitting = state.region !== 'plaza' && VIEW.sitters.includes(id);
  return breathe - (sitting ? VIEW.sitDropMeters : 0);
}

function swing(item: Person, phase: number, amount: number): void {
  for (const limb of item.limbs) {
    const part = item.model.getObjectByName(limb.name);
    if (part) part.rotation.x = Math.sin(phase) * VIEW.swingRadians * limb.sign * amount;
  }
}

function placePets(
  state: GameState,
  pets: { dog: Person; cat: Person },
  spot: readonly [number, number],
): void {
  const { dog, cat } = pets;
  const [spotX, spotZ] = spot;
  const ground = dataOf(state).ground;
  const leo = residentPose(state, 'leo');
  dog.group.visible = leo !== null;
  // Fora da praça não há ponto marcado para o cachorro: ele fica sempre ao lado do Léo.
  if (leo && (state.revival.dogFound || state.region !== 'plaza')) {
    const x = leo.x - Math.sin(leo.facing) * VIEW.dogFollowMeters;
    const z = leo.z - Math.cos(leo.facing) * VIEW.dogFollowMeters;
    place(dog, { x, z, facing: leo.facing, bob: 0 }, ground);
  } else if (leo) place(dog, { x: spotX, z: spotZ, facing: 0.8, bob: 0 }, ground);
  cat.group.visible = state.revival.repaired.some(Boolean);
  place(
    cat,
    { x: VIEW.catSpot.x, z: VIEW.catSpot.z, facing: VIEW.catSpot.rotationY, bob: 0 },
    ground,
  );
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

export interface ResidentsView {
  update(state: GameState, seconds: number): void;
}

/** Quatro moradores, o cachorro e o gato: só aparecem quando a regra do jogo os traz. */
export function createResidents(scene: Object3D, models: ModelStore): ResidentsView {
  const people = RESIDENTS.map((rules) => person(scene, models, rules.model));
  const dog = person(scene, models, 'dog');
  const cat = person(scene, models, 'cat');
  const [spotX, spotZ] = REQUEST.spotXz[1] ?? [0, 0];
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
      for (const [index, rules] of RESIDENTS.entries()) {
        const item = people[index];
        const pose = residentPose(state, rules.id);
        if (!item) continue;
        item.group.visible = pose !== null;
        if (!pose) continue;
        const bob = bobOf(state, rules.id, pose.moving, clock);
        place(item, { x: pose.x, z: pose.z, facing: pose.facing, bob }, dataOf(state).ground);
        swing(item, clock * VIEW.swingHertz * Math.PI * 2, pose.moving ? 1 : 0);
      }
      placePets(state, { dog, cat }, [spotX, spotZ]);
      placeMarker(state, marker, clock);
    },
  };
}

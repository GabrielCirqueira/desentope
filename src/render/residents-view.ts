import {
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  OctahedronGeometry,
  type Scene,
} from 'three';
import type { ModelName } from '../config/models';
import { REQUEST } from '../config/requests';
import { RESIDENTS } from '../config/residents';
import { RESIDENTS_VIEW as VIEW } from '../config/residents-view';
import { regionData } from '../sim/region-data';
import { residentPose } from '../sim/residents';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

/** Estas peças só existem na praça. */
const GROUND = regionData('plaza').ground;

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

function person(scene: Scene, models: ModelStore, name: ModelName): Person {
  const group = new Group();
  const model = models.getLightModel(name).clone();
  group.add(model);
  group.visible = false;
  scene.add(group);
  return { group, limbs: [...LIMBS], model };
}

function place(item: Person, x: number, z: number, facing: number, bob: number): void {
  item.group.position.set(x, (GROUND.heightAt(x, z) ?? 0) + bob, z);
  item.group.rotation.y = facing;
}

function swing(item: Person, phase: number, amount: number): void {
  for (const limb of item.limbs) {
    const part = item.model.getObjectByName(limb.name);
    if (part) part.rotation.x = Math.sin(phase) * VIEW.swingRadians * limb.sign * amount;
  }
}

function placePets(state: GameState, dog: Person, cat: Person, spotX: number, spotZ: number): void {
  const leo = residentPose(state, 'leo');
  dog.group.visible = leo !== null;
  if (leo && state.revival.dogFound) {
    const x = leo.x - Math.sin(leo.facing) * VIEW.dogFollowMeters;
    const z = leo.z - Math.cos(leo.facing) * VIEW.dogFollowMeters;
    place(dog, x, z, leo.facing, 0);
  } else if (leo) place(dog, spotX, spotZ, 0.8, 0);
  cat.group.visible = state.revival.repaired.some(Boolean);
  place(cat, VIEW.catSpot.x, VIEW.catSpot.z, VIEW.catSpot.rotationY, 0);
}

function placeMarker(state: GameState, marker: Mesh, clock: number): void {
  const { request } = state.revival;
  const pose =
    request.stage === 'offered' && request.giver ? residentPose(state, request.giver) : null;
  marker.visible = pose !== null;
  if (!pose) return;
  const bob = Math.sin(clock * VIEW.marker.bobHertz * Math.PI * 2) * VIEW.marker.bobMeters;
  const y = (GROUND.heightAt(pose.x, pose.z) ?? 0) + VIEW.marker.heightMeters + bob;
  marker.position.set(pose.x, y, pose.z);
  marker.rotation.y = clock * VIEW.marker.spinRadiansPerSecond;
}

export interface ResidentsView {
  update(state: GameState, seconds: number): void;
}

/** Quatro moradores, o cachorro e o gato: só aparecem quando a regra do jogo os traz. */
export function createResidents(scene: Scene, models: ModelStore): ResidentsView {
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
        const bob = pose.moving
          ? 0
          : Math.sin(clock * VIEW.idleBobHertz * Math.PI * 2) * VIEW.idleBobMeters;
        place(item, pose.x, pose.z, pose.facing, bob);
        swing(item, clock * VIEW.swingHertz * Math.PI * 2, pose.moving ? 1 : 0);
      }
      placePets(state, dog, cat, spotX, spotZ);
      placeMarker(state, marker, clock);
    },
  };
}

import { Mesh, MeshBasicMaterial, type Object3D, OctahedronGeometry } from 'three';
import type { ModelName } from '../config/models';
import { PASSERS, RESIDENTS } from '../config/residents';
import { COMPANY, RESIDENTS_VIEW as VIEW } from '../config/residents-view';
import type { GameEvent } from '../sim/events';
import { dataOf } from '../sim/region-data';
import { passerPose, residentPose } from '../sim/residents';
import { hasSludgeAt } from '../sim/sludge';
import type { GameState } from '../sim/state';
import { createCrowd } from './crowd';
import type { ModelStore } from './model-loader';
import { createPetsView } from './pets-view';
import { createPeople, type Townsfolk, type Wanted } from './townsfolk';

/** Os modelos de gente e de bicho, para a carga da abertura. */
export function getResidentModels(): ModelName[] {
  return [...RESIDENTS.map((rules) => rules.model), 'dog', 'cat'];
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
  const pets = createPetsView(scene, models);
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
      pets.update(state, seconds);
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

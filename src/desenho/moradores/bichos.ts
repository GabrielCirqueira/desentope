// O cachorro e o gato na tela (F18): andar, sentar, dormir, apontar e o carinho.
import { ConeGeometry, Group, Mesh, MeshBasicMaterial, type Object3D, SphereGeometry } from 'three';
import { PETS_VIEW as VIEW } from '#configuracao/moradores/moradores-na-tela';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { Pet } from '#regras/moradores/bichos';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** Um coração feito por código: duas bolas e uma ponta. */
function createHeart(scene: Object3D): Group {
  const paint = new MeshBasicMaterial({ color: VIEW.heart.color });
  const size = VIEW.heart.sizeMeters;
  const lobe = new SphereGeometry(size, 8, 6);
  const left = new Mesh(lobe, paint);
  const right = new Mesh(lobe, paint);
  left.position.x = -size * 0.7;
  right.position.x = size * 0.7;
  const tip = new Mesh(new ConeGeometry(size * 1.6, size * 2, 8), paint);
  tip.rotation.x = Math.PI;
  tip.position.y = -size * 1.2;
  const heart = new Group();
  heart.add(left, right, tip);
  heart.visible = false;
  scene.add(heart);
  return heart;
}

interface Animal {
  root: Group;
  body: Object3D;
  legs: (Object3D | undefined)[];
  head: Object3D | undefined;
  tail: Object3D | undefined;
  heart: Group;
}

const LEGS = ['leg-fl', 'leg-fr', 'leg-bl', 'leg-br'] as const;

function createAnimal(scene: Object3D, models: ModelStore, name: 'dog' | 'cat'): Animal {
  const body = models.getLightModel(name).clone();
  const root = new Group();
  root.add(body);
  root.visible = false;
  scene.add(root);
  return {
    root,
    body,
    legs: LEGS.map((leg) => body.getObjectByName(leg)),
    head: body.getObjectByName('head'),
    tail: body.getObjectByName('tail'),
    heart: createHeart(scene),
  };
}

/** Pernas em diagonal quando anda; as da frente e as de trás dobram para sentar e deitar. */
function poseLegs(animal: Animal, swing: number, front: number, back: number): void {
  for (const [index, leg] of animal.legs.entries()) {
    if (!leg) continue;
    const diagonal = index === 0 || index === 3 ? 1 : -1;
    leg.rotation.x = (index < 2 ? front : back) + swing * diagonal;
  }
}

function place(animal: Animal, state: GameState, pet: Pet, clock: number): number {
  animal.root.visible = pet.shown;
  animal.heart.visible = pet.shown && pet.petted > 0;
  const y = dataOf(state).ground.heightAt(pet.x, pet.z) ?? 0;
  animal.root.position.set(pet.x, y, pet.z);
  animal.root.rotation.y = pet.facing;
  animal.body.position.y = 0;
  animal.body.rotation.x = 0;
  const rise = Math.sin(clock * VIEW.heart.beatHertz * Math.PI * 2) * VIEW.heart.bobMeters;
  animal.heart.position.set(pet.x, y + VIEW.heart.heightMeters + rise, pet.z);
  animal.heart.rotation.y = pet.facing;
  if (animal.tail) {
    const fast = pet.petted > 0;
    const hertz = fast ? VIEW.wagFastHertz : VIEW.wagHertz;
    animal.tail.rotation.y = Math.sin(clock * hertz * Math.PI * 2) * VIEW.wagRadians;
  }
  return pet.moving ? Math.sin(clock * VIEW.stepHertz * Math.PI * 2) * VIEW.stepRadians : 0;
}

/** O osso preso à cabeça: acompanha o focinho quando ele levanta. */
function createBone(dog: Animal, models: ModelStore): Object3D {
  const bone = models.getLightModel('bone').clone();
  const [x, y, z] = VIEW.boneAt;
  bone.position.set(x, y, z);
  if (dog.head) bone.position.sub(dog.head.position);
  bone.visible = false;
  (dog.head ?? dog.body).add(bone);
  return bone;
}

export function createPetsView(scene: Object3D, models: ModelStore) {
  const dog = createAnimal(scene, models, 'dog');
  const cat = createAnimal(scene, models, 'cat');
  const bone = createBone(dog, models);
  let clock = 0;
  return {
    update(state: GameState, seconds: number): void {
      clock += seconds;
      const { pets } = state;
      const dogSwing = place(dog, state, pets.dog, clock);
      bone.visible = state.revival.boneFound === true;
      if (pets.dog.sitting) {
        // Sentado: o corpo empina e as patas de trás vão para a frente.
        dog.body.rotation.x = -VIEW.sit.tiltRadians;
        dog.body.position.y = VIEW.sit.liftMeters;
        poseLegs(dog, 0, VIEW.sit.tiltRadians, VIEW.sit.backRadians);
      } else poseLegs(dog, dogSwing, 0, 0);
      if (dog.head) dog.head.rotation.x = pets.dog.pointing > 0 ? VIEW.pointHeadRadians : 0;

      const catSwing = place(cat, state, pets.cat, clock);
      if (pets.cat.sleeping) {
        cat.body.position.y = -VIEW.sleep.dropMeters;
        poseLegs(cat, 0, -VIEW.sleep.legRadians, VIEW.sleep.legRadians);
      } else poseLegs(cat, catSwing, 0, 0);
      if (cat.head) cat.head.rotation.x = pets.cat.sleeping ? VIEW.sleep.headRadians : 0;
    },
  };
}

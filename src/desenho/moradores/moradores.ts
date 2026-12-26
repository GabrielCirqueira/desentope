import type { Object3D } from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { SHOPPING } from '#configuracao/feira/fregueses';
import { PASSERS, RESIDENTS } from '#configuracao/moradores/moradores';
import { COMPANY } from '#configuracao/moradores/moradores-na-tela';
import { VISITORS } from '#configuracao/parque/visitantes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createPetsView } from '#desenho/moradores/bichos';
import { createPeople, type Townsfolk, type Wanted } from '#desenho/moradores/gente-andando';
import { type Body, createCrowd } from '#desenho/moradores/multidao';
import { createRequestMarks } from '#desenho/pedidos/marcas-no-mundo';
import { createRequestTomatoes } from '#desenho/pedidos/tomates';
import { hasSludgeAt } from '#regras/lodo/lodo';
import { customerPose, passerPose, residentPose } from '#regras/moradores/moradores';
import { visitorPose } from '#regras/parque/visitantes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

/** Os modelos de gente e de bicho, para a carga da abertura. */
export function getResidentModels(): ModelName[] {
  return [...RESIDENTS.map((rules) => rules.model), 'dog', 'cat', 'shopping-trolley', 'bone'];
}

/** Onde cada um quer estar: os quatro moradores, quem passeia e quem usa os consertos. */
function wanted(state: GameState, index: number): Wanted | null {
  const rules = RESIDENTS[index];
  if (rules) {
    const pose = residentPose(state, rules.id);
    // Morador não pisa em lodo: se o caminho sujou, ele para e espera.
    if (pose?.moving && state.region === 'plaza' && hasSludgeAt(state.sludge, pose.x, pose.z))
      return null;
    const { request } = state.revival;
    const calling = request.stage === 'offered' && request.giver === rules.id;
    return pose && { ...pose, calling };
  }
  const extra = index - RESIDENTS.length;
  const guest = extra - PASSERS.length - SHOPPING.customers.length;
  if (guest >= 0) return visitorPose(state, guest);
  if (extra >= PASSERS.length) return customerPose(state, extra - PASSERS.length);
  const pose = passerPose(state, extra);
  return pose?.moving && hasSludgeAt(state.sludge, pose.x, pose.z) ? null : pose;
}

const CIDA = RESIDENTS.findIndex((rules) => rules.id === 'cida');

/** O carrinho de compras vai na frente da Dona Cida. */
function createTrolley(scene: Object3D, models: ModelStore) {
  const trolley = models.getLightModel('shopping-trolley').clone();
  trolley.visible = false;
  scene.add(trolley);
  return (body: Body | null): void => {
    trolley.visible = body !== null;
    if (!body) return;
    const ahead = SHOPPING.trolleyAheadMeters;
    const x = body.x + Math.sin(body.facing) * ahead;
    const z = body.z + Math.cos(body.facing) * ahead;
    trolley.position.set(x, body.y, z);
    trolley.rotation.y = body.facing;
  };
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
    ...SHOPPING.customers.map((who) => who.model),
    ...VISITORS.map((who) => who.model),
  ]);
  const trolley = createTrolley(scene, models);
  const pets = createPetsView(scene, models);
  const marks = createRequestMarks(scene);
  const tomatoes = createRequestTomatoes(scene);
  return {
    update(state, seconds) {
      crowd.clear();
      walkers.walk(crowd, state, (index) => wanted(state, index), seconds);
      if (state.region === 'plaza') walkers.company(crowd, state, COMPANY, seconds);
      crowd.commit();
      trolley(state.region === 'market' ? walkers.bodyOf(CIDA) : null);
      pets.update(state, seconds);
      marks.update(state, seconds);
      tomatoes(state);
    },
    react(event) {
      if (
        event.type === 'areaCleared' ||
        event.type === 'shopOpened' ||
        event.type === 'repairDone' ||
        event.type === 'requestDone'
      )
        walkers.celebrate();
    },
  };
}

import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { FINALE_VIEW } from '#configuracao/final/cena-final';
import { REVIVAL } from '#configuracao/lixo/area-quase-limpa';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { SLUDGE_TINT } from '#configuracao/regioes/regioes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { createLocator, createWave } from './area-revival';
import { createBigExtras } from './big-extras';
import { createBigObjectView } from './big-object-view';
import { createCoinBurst } from './coin-burst';
import { createConfetti } from './effects/confetti';
import { createFireworks } from './effects/fireworks';
import { createFinaleView } from './finale-view';
import type { createImpacts } from './impacts';
import type { ModelStore } from './model-loader';
import type { createPullEffects } from './pull-effects';
import { createRareView } from './rare-view';
import { createRentView } from './rent-view';
import { createSalesView } from './sales-view';
import { createScoreboard } from './scoreboard';
import { createShelfView } from './shelf-view';
import { createSludgeView, SLUDGE_UNIFORMS } from './sludge-view';
import { createFloorToolView } from './tools/floor-tool';

/** Tudo dos raros: os da pilha e os da prateleira. */
export function createRares(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const inPile = createRareView(scene, camera, models);
  const shelfModel = scene.getObjectByName('shelf');
  if (!shelfModel) throw new Error('A praça não tem a prateleira');
  const shelf = createShelfView(shelfModel, models);
  return {
    react: inPile.react,
    update(state: GameState, dtSeconds: number): void {
      inPile.update(state, dtSeconds);
      shelf.update(state);
    },
  };
}

/**
 * Onde os objetos grandes pousam: o caminhão do mapa. Peça estática vai fundida na malha da praça,
 * então a posição vem do mapa, não da cena.
 */
function findTruck(): Vector3 {
  const item = PLAZA_BASE.items.find((candidate) => candidate.model.endsWith('vacuum-truck'));
  if (!item) throw new Error('O mapa da praça não tem o caminhão');
  const [x, y, z] = item.position;
  return new Vector3(x, y, z);
}

/** O tampão no cano e o confete de quando tudo acaba. */
export function createEnding(scene: Scene, everywhere: Scene, models: ModelStore) {
  const plug = createFinaleView(scene, models);
  const confetti = createConfetti(scene);
  const fireworks = createFireworks(everywhere);
  // O troféu do Cidade 100% (tópico 196).
  const trophy = models.getModel('trophy').clone();
  trophy.position.set(
    REVIVAL.fountain.x + FINALE_VIEW.trophy.dx,
    REVIVAL.fountain.y,
    REVIVAL.fountain.z + FINALE_VIEW.trophy.dz,
  );
  trophy.scale.setScalar(FINALE_VIEW.trophy.scale);
  trophy.visible = false;
  scene.add(trophy);
  return {
    update(state: GameState, dtSeconds: number): void {
      plug.update(state, dtSeconds);
      confetti.update(dtSeconds);
      trophy.visible = state.cityPerfect && state.region === 'plaza';
      fireworks.update(dtSeconds);
    },
    react(event: GameEvent): void {
      if (event.type === 'finaleEnded' || event.type === 'cityParty') confetti.burst();
      if (event.type === 'cityParty' && event.perfect) {
        fireworks.start(FINALE_VIEW.fireworksSeconds);
      }
    },
  };
}

/** A praça voltando à vida: o feixe no que falta e a onda da área limpa. */
export function createRevival(scene: Scene) {
  const locator = createLocator(scene);
  const wave = createWave(scene);
  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'areaCleared') return;
      const drain = state.targets.find((t) => t.kind === 'drain' && t.area === event.area);
      if (drain) wave.start(drain.x, drain.y, drain.z);
    },
    update(state: GameState, dtSeconds: number): void {
      locator.update(state, dtSeconds);
      wave.update(dtSeconds);
    },
  };
}

/** O que o lodo pede: a imagem dele, a ferramenta de chão e o placar. */
export function createCleaning(
  scene: Scene,
  everywhere: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
) {
  const sludge = createSludgeView();
  const tool = createFloorToolView(everywhere, camera, models);
  const board = createScoreboard(scene, models);
  return {
    setToolVisible: tool.setVisible,
    setScoreboard: board.set,
    update(state: GameState, dtSeconds: number): void {
      const [r, g, b] = SLUDGE_TINT[state.region];
      SLUDGE_UNIFORMS.uSludgeTint.value.set(r, g, b);
      SLUDGE_UNIFORMS.uGrass.value = state.region === 'park' ? 1 : 0;
      sludge.update(state.sludge, dtSeconds);
      tool.update(state, dtSeconds);
    },
  };
}

/** O objeto grande voa até o caminhão, que balança quando ele pousa. */
export function createBigObjects(
  scene: Scene,
  models: ModelStore,
  impacts: ReturnType<typeof createImpacts>,
  effects: ReturnType<typeof createPullEffects>,
) {
  const flights = createBigObjectView(scene, models, findTruck(), (at, area) => {
    impacts.truckHit();
    effects.land(at, area);
  });
  const extras = createBigExtras(scene);
  return {
    react(event: GameEvent, state: GameState): void {
      flights.react(event, state);
      extras.react(event, state);
    },
    update(dtSeconds: number): void {
      flights.update(dtSeconds);
      extras.update(dtSeconds);
    },
    dispose(): void {
      flights.dispose();
      extras.dispose();
    },
  };
}

/** O dinheiro que se vê: as moedas do objeto grande e a venda na caçamba. */
export function createMoneyView(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const coins = createCoinBurst(scene);
  const rent = createRentView(scene, camera);
  const sales = createSalesView(scene, camera, models);
  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type === 'bigBonus') coins.burst(event.x, 0, event.z);
      sales.react(event, state);
      rent.react(event, state);
    },
    update(state: GameState, dtSeconds: number): void {
      coins.update(dtSeconds);
      rent.update(dtSeconds);
      sales.update(state, dtSeconds);
    },
  };
}

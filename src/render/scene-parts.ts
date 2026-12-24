import { type PerspectiveCamera, type Scene, Vector3, type WebGLRenderer } from 'three';
import { PLAZA_BASE } from '../config/layout';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { createLocator, createWave } from './area-revival';
import { createBigObjectView } from './big-object-view';
import { createConfetti } from './effects/confetti';
import { createFinaleView } from './finale-view';
import type { createImpacts } from './impacts';
import type { ModelStore } from './model-loader';
import { renderRareSheet } from './model-thumbnails';
import type { createPullEffects } from './pull-effects';
import { createRareView } from './rare-view';
import { createScoreboard } from './scoreboard';
import { createShelfView } from './shelf-view';
import { createSludgeView } from './sludge-view';
import { createFloorToolView } from './tools/floor-tool';

/** Tudo dos raros: os da pilha, os da prateleira e as miniaturas. */
export function createRares(
  scene: Scene,
  camera: PerspectiveCamera,
  renderer: WebGLRenderer,
  models: ModelStore,
) {
  const inPile = createRareView(scene, camera, models);
  const shelfModel = scene.getObjectByName('shelf');
  if (!shelfModel) throw new Error('A praça não tem a prateleira');
  const shelf = createShelfView(shelfModel, models);
  let sheet = '';
  return {
    react: inPile.react,
    update(state: GameState, dtSeconds: number): void {
      inPile.update(state, dtSeconds);
      shelf.update(state);
    },
    getSheet(): string {
      sheet ||= renderRareSheet(renderer, models);
      return sheet;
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
export function createEnding(scene: Scene, models: ModelStore) {
  const plug = createFinaleView(scene, models);
  const confetti = createConfetti(scene);
  return {
    update(state: GameState, dtSeconds: number): void {
      plug.update(state, dtSeconds);
      confetti.update(dtSeconds);
    },
    react(event: GameEvent): void {
      if (event.type === 'finaleEnded') confetti.burst();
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
export function createCleaning(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const sludge = createSludgeView();
  const tool = createFloorToolView(scene, camera, models);
  const board = createScoreboard(scene, models);
  return {
    isHeld: tool.isHeld,
    setToolVisible: tool.setVisible,
    setScoreboard: board.set,
    update(state: GameState, dtSeconds: number): void {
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
  return createBigObjectView(scene, models, findTruck(), (at, area) => {
    impacts.truckHit();
    effects.land(at, area);
  });
}

// O que a praça faz em resposta: as duas coletas, o caminhão, o tranco e a marca dos montes.
import type { Scene, Vector3 } from 'three';
import { FEEL } from '../config/feel';
import { LAYERS } from '../config/layers';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { createAmbientLife } from './ambient-life';
import { createDrainView } from './drain-view';
import { createDumpsterView } from './dumpster-view';
import type { ModelStore } from './model-loader';
import { createPileMarks } from './pile-marks';

/** A praça tem duas coletas: a venda anima na que está mais perto de quem vendeu. */
function createDumpsters(scene: Scene, models: ModelStore) {
  const found = scene.children.filter((child) => child.name === 'dumpster');
  if (found.length === 0) throw new Error('A praça não tem a coleta');
  const views = found.map((model) => ({
    at: model.position,
    view: createDumpsterView(scene, models, model, LAYERS.length),
  }));
  const distance = (at: Vector3, { player }: GameState) =>
    Math.hypot(at.x - player.x, at.z - player.z);
  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'sold') return;
      const near = views.reduce((best, next) =>
        distance(next.at, state) < distance(best.at, state) ? next : best,
      );
      near.view.react(event, state);
    },
    update(dtSeconds: number): void {
      for (const { view } of views) view.update(dtSeconds);
    },
  };
}

/** O caminhão balança quando um objeto grande cai nele. */
function createTruckRock(scene: Scene) {
  const truck = scene.getObjectByName('vacuum-truck');
  let left = 0;
  const { truckRockRadians, truckRockSeconds, truckRockWavesPerSecond } = FEEL.big;
  return {
    hit(): void {
      left = truckRockSeconds;
    },
    update(dtSeconds: number): void {
      if (!truck || left <= 0) return;
      left = Math.max(0, left - dtSeconds);
      const wave = Math.sin(left * truckRockWavesPerSecond * Math.PI * 2);
      truck.rotation.z = wave * truckRockRadians * (left / truckRockSeconds);
      truck.updateMatrix();
      truck.updateMatrixWorld(true);
    },
  };
}

/** O tranco do desabamento: por um instante o desenho não anda. */
function createFreeze() {
  let left = 0;
  let strength = 1;
  return {
    setScale(value: number): void {
      strength = value;
    },
    react(event: GameEvent): void {
      if (event.type === 'pileFell' && event.collapsed && strength > 0)
        left = FEEL.collapseFreezeSeconds;
    },
    /** Verdadeiro enquanto o desenho deve ficar parado. */
    holds(dtSeconds: number): boolean {
      if (left <= 0) return false;
      left -= dtSeconds;
      return true;
    },
  };
}

export function createImpacts(scene: Scene, models: ModelStore) {
  const dumpsters = createDumpsters(scene, models);
  const truck = createTruckRock(scene);
  const freeze = createFreeze();
  const marks = createPileMarks(scene);
  const drains = createDrainView(scene, models);
  const life = createAmbientLife(scene, models);
  return {
    waterMeters: drains.water,
    /** O objeto grande pousou no caminhão. */
    truckHit: truck.hit,
    /** Verdadeiro enquanto o desenho deve ficar parado. */
    holds: freeze.holds,
    setShakeScale: freeze.setScale,
    react(event: GameEvent, state: GameState): void {
      freeze.react(event);
      dumpsters.react(event, state);
      drains.react(event, state);
    },
    update(state: GameState, waterMeters: number, dtSeconds: number): void {
      dumpsters.update(dtSeconds);
      truck.update(dtSeconds);
      marks.update(state.targets, waterMeters);
      drains.update(state, dtSeconds);
      life(state, dtSeconds);
    },
  };
}

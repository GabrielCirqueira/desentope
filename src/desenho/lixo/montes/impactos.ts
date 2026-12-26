// O que a praça faz em resposta: o caminhão, o tranco e a marca dos montes.
import type { Scene } from 'three';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { createDrainView } from '#desenho/agua/ralo';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createPileMarks } from '#desenho/lixo/montes/marca-do-monte';
import { createAmbientLife } from '#desenho/praca/vida-que-volta';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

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
      drains.react(event, state);
    },
    update(state: GameState, waterMeters: number, dtSeconds: number): void {
      truck.update(dtSeconds);
      marks.update(state.targets, waterMeters);
      drains.update(state, dtSeconds);
      life(state, dtSeconds);
    },
  };
}

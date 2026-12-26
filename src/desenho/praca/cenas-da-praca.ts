// Mais vida da praça (lote 9, tópico 165): o café, o cheiro da pipoca, a árvore e o carro.
import { InstancedMesh, MeshBasicMaterial, Object3D, type Scene, SphereGeometry } from 'three';
import { PLAZA_LIFE as LIFE } from '#configuracao/praca/praca-viva';
import { REPAIRS } from '#configuracao/reabertura/consertos';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

const GROUND = regionData('plaza').ground;
const CAFE = 1;
const POPCORN = 2;
const PLANTER = 3;
const BUS_STOP = 5;
const dummy = new Object3D();

const flat = (hex: number, opacity = 1): MeshBasicMaterial =>
  new MeshBasicMaterial({ color: hex, transparent: opacity < 1, opacity, depthWrite: false });
const groundY = (x: number, z: number): number => GROUND.heightAt(x, z) ?? 0;
const spot = (index: number): { x: number; z: number } => ({
  x: REPAIRS[index]?.x ?? 0,
  z: REPAIRS[index]?.z ?? 0,
});

export interface Scenery {
  update(state: GameState, seconds: number): void;
}

type Puff = typeof LIFE.coffee | typeof LIFE.smell;

/** Fumacinha que sobe: o vapor do café e o cheiro da pipoca. */
function steam(scene: Scene, repair: number, P: Puff): Scenery {
  const { x, z } = spot(repair);
  const puffs = new InstancedMesh(
    new SphereGeometry(P.sizeMeters, 6, 4),
    flat(P.color, P.opacity),
    P.puffs,
  );
  puffs.frustumCulled = false;
  puffs.visible = false;
  scene.add(puffs);
  let clock = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[repair] === true;
      puffs.visible = on;
      if (!on) return;
      clock += seconds;
      const base = groundY(x, z) + P.heightMeters;
      for (let i = 0; i < P.puffs; i++) {
        const t = (clock / P.riseSeconds + i / P.puffs) % 1;
        dummy.position.set(
          x + Math.sin(i * 2.3 + clock) * P.wanderMeters,
          base + P.riseMeters * t,
          z + Math.cos(i * 1.9) * P.wanderMeters,
        );
        dummy.scale.setScalar(1 + t);
        dummy.updateMatrix();
        puffs.setMatrixAt(i, dummy.matrix);
      }
      puffs.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A árvore do canteiro cresce logo depois do plantio, na frente da pessoa. */
function growingTree(scene: Scene, models: ModelStore): Scenery {
  const { x, z } = spot(PLANTER);
  const S = LIFE.sapling;
  const tree = models.getLightModel('tree').clone();
  tree.position.set(x, groundY(x, z) + S.baseMeters, z);
  tree.visible = false;
  scene.add(tree);
  let grown: number | null = null;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[PLANTER] === true;
      tree.visible = on;
      // Numa partida carregada ela já está grande.
      if (grown === null) grown = on ? S.growSeconds : 0;
      else grown = on ? Math.min(S.growSeconds, grown + seconds) : 0;
      const t = grown / S.growSeconds;
      tree.scale.setScalar(S.fullScale * (S.fromShare + (1 - S.fromShare) * t * (2 - t)));
    },
  };
}

/** Um carro passa pelo ponto consertado logo depois do conserto e a cada poucos minutos. */
function passingCar(scene: Scene, models: ModelStore): Scenery {
  const { z } = spot(BUS_STOP);
  const C = LIFE.car;
  const car = models.getLightModel('car').clone();
  // Passa na frente do ponto, andando para -x.
  car.rotation.y = -Math.PI / 2;
  car.visible = false;
  scene.add(car);
  let clock = 0;
  return {
    update(state, seconds) {
      if (state.revival.repaired[BUS_STOP] !== true) {
        car.visible = false;
        clock = 0;
        return;
      }
      clock += seconds;
      const t = (clock % C.everySeconds) / C.driveSeconds;
      car.visible = t < 1;
      const at = C.fromX + (C.toX - C.fromX) * t;
      car.position.set(at, groundY(at, z + C.laneMeters), z + C.laneMeters);
    },
  };
}

export function createPlazaScenery(scene: Scene, models: ModelStore): Scenery[] {
  return [
    steam(scene, CAFE, LIFE.coffee),
    steam(scene, POPCORN, LIFE.smell),
    growingTree(scene, models),
    passingCar(scene, models),
  ];
}

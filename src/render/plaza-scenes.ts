// Mais vida da praça (lote 9, tópico 165): o vapor do café, a muda que vira árvore e o ônibus no ponto.
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  type Scene,
  SphereGeometry,
} from 'three';
import { PLAZA_LIFE as LIFE } from '../config/plaza-life';
import { REPAIRS } from '../config/repairs';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';

const GROUND = regionData('plaza').ground;
const CAFE = 1;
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

function coffeeSteam(scene: Scene): Scenery {
  const { x, z } = spot(CAFE);
  const C = LIFE.coffee;
  const puffs = new InstancedMesh(
    new SphereGeometry(C.sizeMeters, 6, 4),
    flat(C.color, 0.5),
    C.puffs,
  );
  puffs.frustumCulled = false;
  puffs.visible = false;
  scene.add(puffs);
  let clock = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[CAFE] === true;
      puffs.visible = on;
      if (!on) return;
      clock += seconds;
      const base = groundY(x, z) + C.heightMeters;
      for (let i = 0; i < C.puffs; i++) {
        const t = (clock / C.riseSeconds + i / C.puffs) % 1;
        dummy.position.set(
          x + Math.sin(i * 2.3 + clock) * 0.06,
          base + C.riseMeters * t,
          z + Math.cos(i * 1.9) * 0.06,
        );
        dummy.scale.setScalar(1 + t);
        dummy.updateMatrix();
        puffs.setMatrixAt(i, dummy.matrix);
      }
      puffs.instanceMatrix.needsUpdate = true;
    },
  };
}

function growingSapling(scene: Scene): Scenery {
  const { x, z } = spot(PLANTER);
  const S = LIFE.sapling;
  const tree = new Group();
  const trunk = new Mesh(new CylinderGeometry(0.08, 0.12, S.trunkMeters, 6), flat(S.trunkColor));
  trunk.position.y = S.trunkMeters / 2;
  const crown = new Mesh(new ConeGeometry(S.crownMeters, S.crownMeters * 2, 8), flat(S.crownColor));
  crown.position.y = S.trunkMeters + S.crownMeters * 0.8;
  tree.add(trunk, crown);
  tree.position.set(x, groundY(x, z) + 0.4, z);
  tree.visible = false;
  scene.add(tree);
  let grown = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[PLANTER] === true;
      tree.visible = on;
      if (!on) {
        grown = 0;
        return;
      }
      grown = Math.min(S.growSeconds, grown + seconds);
      tree.scale.setScalar(S.fromScale + (1 - S.fromScale) * (grown / S.growSeconds));
    },
  };
}

function arrivingBus(scene: Scene): Scenery {
  const { x, z } = spot(BUS_STOP);
  const B = LIFE.bus;
  const bus = new Group();
  const body = new Mesh(
    new BoxGeometry(B.widthMeters, B.heightMeters, B.lengthMeters),
    flat(B.color),
  );
  body.position.y = B.heightMeters / 2 + 0.3;
  const stripe = new Mesh(
    new BoxGeometry(B.widthMeters + 0.02, 0.3, B.lengthMeters + 0.02),
    flat(B.stripeColor),
  );
  stripe.position.y = B.heightMeters * 0.55;
  bus.add(body, stripe);
  bus.visible = false;
  scene.add(bus);
  let clock = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[BUS_STOP] === true;
      bus.visible = on;
      if (!on) {
        clock = 0;
        return;
      }
      clock = Math.min(B.arriveSeconds, clock + seconds);
      const left = 1 - clock / B.arriveSeconds;
      // Chega pela rua ao lado do ponto e para devagar.
      bus.position.set(x + 4.5, groundY(x, z), z + B.startOffsetMeters * left * left);
    },
  };
}

export function createPlazaScenery(scene: Scene): Scenery[] {
  return [coffeeSteam(scene), growingSapling(scene), arrivingBus(scene)];
}

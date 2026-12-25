import {
  Color,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import { PARK_LIFE } from '../config/park-life';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';

const dummy = new Object3D();
const tint = new Color();

/** Borboletas e passarinhos que aparecem à medida que as plantas do parque crescem. */
export function createParkLife(group: Group) {
  const plants = regionData('park').repairs.filter((repair) => repair.plant);
  const material = new MeshBasicMaterial({ color: 0xffffff });
  const mesh = new InstancedMesh(
    new SphereGeometry(PARK_LIFE.radiusMeters, 6, 4),
    material,
    PARK_LIFE.maxCritters,
  );
  mesh.frustumCulled = false;
  for (let i = 0; i < PARK_LIFE.maxCritters; i++) {
    mesh.setColorAt(i, tint.setHex(PARK_LIFE.colors[i % PARK_LIFE.colors.length] ?? 0xffffff));
  }
  mesh.count = 0;
  group.add(mesh);
  let clock = 0;
  return {
    update(state: GameState, seconds: number): void {
      const placed = plants.filter((_, i) => state.revival.repaired[plantIndex(i)]).length;
      const count = Math.min(
        PARK_LIFE.maxCritters,
        Math.round((placed / PARK_LIFE.plantsForAll) * PARK_LIFE.maxCritters),
      );
      mesh.count = count;
      if (count === 0) return;
      clock += seconds;
      for (let i = 0; i < count; i++) {
        const plant = plants[(i * 3) % Math.max(1, plants.length)];
        if (!plant) continue;
        const angle =
          clock * PARK_LIFE.turnsPerSecond * (1 + (i % 4) * 0.35) * Math.PI * 2 + i * 1.7;
        dummy.position.set(
          plant.x + Math.cos(angle) * PARK_LIFE.orbitMeters,
          PARK_LIFE.heightMeters + Math.sin(angle * 3.1 + i) * PARK_LIFE.bobMeters,
          plant.z + Math.sin(angle) * PARK_LIFE.orbitMeters,
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose(): void {
      mesh.geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}

/** O índice do conserto da i-ésima planta, na lista de consertos do parque. */
function plantIndex(i: number): number {
  const { repairs } = regionData('park');
  let seen = -1;
  for (const [index, repair] of repairs.entries()) {
    if (repair.plant) seen++;
    if (seen === i) return index;
  }
  return -1;
}

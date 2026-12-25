import {
  Color,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import { GAZEBO_LIGHTS, KIDS_AT_PLAY, PARK_LIFE } from '../config/park-life';
import { TOYS } from '../config/toys';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

const dummy = new Object3D();
const tint = new Color();

/** Uma criança em cada brinquedo montado: some até o brinquedo ficar pronto. */
function playgroundKids(group: Group, models: ModelStore) {
  const out: { index: number; model: Object3D }[] = [];
  for (const [index, rule] of regionData('park').repairs.entries()) {
    const spot = rule.slotId ? KIDS_AT_PLAY.spots[rule.slotId] : undefined;
    if (!spot) continue;
    const model = models.getLightModel(KIDS_AT_PLAY.model).clone();
    const x = rule.x + spot.offset[0];
    const z = rule.z + spot.offset[1];
    model.position.set(x, (regionData('park').ground.heightAt(x, z) ?? 0) - spot.dropMeters, z);
    model.rotation.y = spot.facing;
    model.visible = false;
    group.add(model);
    out.push({ index, model });
  }
  return out;
}

/** Borboletas e passarinhos que aparecem à medida que as plantas do parque crescem. */
export function createParkLife(group: Group, models: ModelStore) {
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
  const bulbs = new InstancedMesh(
    new SphereGeometry(GAZEBO_LIGHTS.bulbMeters, 6, 4),
    new MeshBasicMaterial({ color: 0xffffff }),
    GAZEBO_LIGHTS.count,
  );
  bulbs.frustumCulled = false;
  bulbs.visible = false;
  for (let i = 0; i < GAZEBO_LIGHTS.count; i++) {
    const angle = (i / GAZEBO_LIGHTS.count) * Math.PI * 2;
    dummy.position.set(
      TOYS.gazebo.x + Math.cos(angle) * GAZEBO_LIGHTS.radiusMeters,
      GAZEBO_LIGHTS.heightMeters,
      TOYS.gazebo.z + Math.sin(angle) * GAZEBO_LIGHTS.radiusMeters,
    );
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    bulbs.setColorAt(
      i,
      tint.setHex(GAZEBO_LIGHTS.colors[i % GAZEBO_LIGHTS.colors.length] ?? 0xffffff),
    );
  }
  group.add(bulbs);
  const kids = playgroundKids(group, models);
  let clock = 0;
  return {
    update(state: GameState, seconds: number): void {
      clock += seconds;
      for (const kid of kids) kid.model.visible = state.revival.repaired[kid.index] === true;
      // Acesas desde a primeira subida; piscam em ondas, uma depois da outra.
      bulbs.visible = state.toys.used.includes(TOYS.gazebo.id);
      if (bulbs.visible) {
        const phase = (clock / GAZEBO_LIGHTS.blinkSeconds) * Math.PI * 2;
        bulbs.scale.setScalar(1 + Math.sin(phase) * 0.12);
      }
      const placed = plants.filter((_, i) => state.revival.repaired[plantIndex(i)]).length;
      const count = Math.min(
        PARK_LIFE.maxCritters,
        Math.round((placed / PARK_LIFE.plantsForAll) * PARK_LIFE.maxCritters),
      );
      mesh.count = count;
      if (count === 0) return;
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
      bulbs.geometry.dispose();
      (bulbs.material as MeshBasicMaterial).dispose();
      bulbs.dispose();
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

/** Quanto das plantas do parque já foi feito (0 a 1), para a luz e a vida em volta. */
export function parkPlantShare(state: GameState): number {
  const { repairs } = regionData('park');
  const total = repairs.filter((repair) => repair.plant).length;
  if (total === 0 || state.region !== 'park') return 0;
  const done = repairs.filter((repair, i) => repair.plant && state.revival.repaired[i]).length;
  return Math.min(1, done / total);
}
